import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  getMarketplaceSnapshot,
  getOrCreateUser,
  getOrdersForUser,
} from './src/db/users.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface AnalysisPayload {
  item_name: string;
  estimated_qty: number;
  original_price_inr: number;
  recommended_discount_pct: number;
  storage_condition: string;
  consume_by_hours: number;
  reason: string;
  source: 'gemini' | 'demo_fallback';
}

const FALLBACK_BY_TRAY: Record<string, Omit<AnalysisPayload, 'source'>> = {
  'tray-puffs': {
    item_name: 'Crispy Veg Puffs & Samosas',
    estimated_qty: 12,
    original_price_inr: 40,
    recommended_discount_pct: 50,
    storage_condition: 'Room Temp / Warm Cabinet',
    consume_by_hours: 3,
    reason: '50% off (₹20 each, down from ₹40) — best time to publish: 7:30 PM based on Tuesday footfall.',
  },
  'tray-pastries': {
    item_name: 'Assorted Cream Pastry Slices',
    estimated_qty: 4,
    original_price_inr: 90,
    recommended_discount_pct: 55,
    storage_condition: 'Refrigerated (4°C)',
    consume_by_hours: 4,
    reason: '55% off (₹41 each, down from ₹90) — chilled slices move fastest within 90 minutes of closing.',
  },
  'tray-biryani': {
    item_name: 'Veg Dum Biryani Family Box',
    estimated_qty: 4,
    original_price_inr: 480,
    recommended_discount_pct: 50,
    storage_condition: 'Keep Hot / Reheat Before Eating',
    consume_by_hours: 2,
    reason: '50% off (₹240 box · ₹60/person split) — strong late-evening group rescue demand.',
  },
};

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

function buildFallbackAnalysis(sampleId?: string, fileName?: string): AnalysisPayload {
  if (sampleId && FALLBACK_BY_TRAY[sampleId]) {
    return {
      ...FALLBACK_BY_TRAY[sampleId],
      source: 'demo_fallback',
    };
  }
  const cleanName = (fileName || '')
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return {
    item_name: cleanName ? `${cleanName.slice(0, 36)} (Surplus Batch)` : 'Fresh Bakery Assortment',
    estimated_qty: 6,
    original_price_inr: 60,
    recommended_discount_pct: 50,
    storage_condition: 'Room Temp / Sealed Container',
    consume_by_hours: 3,
    reason: '50% off (₹30 each, down from ₹60) — priced to sell out cleanly before 9:30 PM closing.',
    source: 'demo_fallback',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/favicon.ico', (_req, res) => {
    res.status(204).end();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== ''),
    });
  });

  app.post('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName = typeof req.user!.name === 'string' ? req.user!.name : '';
      const user = await getOrCreateUser(uid, email, displayName);
      res.json({ user });
    } catch (error: unknown) {
      console.error('Failed to sync authenticated user:', error);
      const message = error instanceof Error ? error.message : 'Unable to sync account';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/marketplace', async (_req, res) => {
    try {
      const snapshot = await getMarketplaceSnapshot();
      res.json(snapshot);
    } catch (error: unknown) {
      console.error('Failed to fetch marketplace snapshot:', error);
      const message = error instanceof Error ? error.message : 'Unable to load marketplace data';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const rows = await getOrdersForUser(uid);
      res.json({ orders: rows });
    } catch (error: unknown) {
      console.error('Failed to fetch user orders:', error);
      const message = error instanceof Error ? error.message : 'Unable to load orders';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/analyze-food', async (req, res) => {
    const { imageBase64, mimeType, sampleId, presetId, fileName } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      sampleId?: string;
      presetId?: string;
      fileName?: string;
    };

    const resolvedSampleId = sampleId || presetId;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      // Explicit fallback demo mode requested when no API key is configured
      await new Promise((resolve) => setTimeout(resolve, 700));
      res.json(buildFallbackAnalysis(resolvedSampleId, fileName));
      return;
    }

    let parsedImage: { mimeType: string; base64: string } | null = null;
    if (typeof imageBase64 === 'string' && imageBase64.trim() !== '') {
      parsedImage =
        parseDataUrl(imageBase64) ||
        (mimeType && mimeType.startsWith('image/')
          ? { mimeType, base64: imageBase64.trim() }
          : null);
    }

    if (!parsedImage) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      res.json(buildFallbackAnalysis(resolvedSampleId, fileName));
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        store: false,
        system_instruction:
          'You are Savora’s food surplus vision assistant for local Indian bakeries, cafes, and restaurants. Inspect the tray image carefully and return realistic Indian retail prices in INR, practical piece counts, food-safe storage guidance, safe consume-by hours remaining, and a crisp one-line pricing reason mentioning best publish timing or closing-hour demand.',
        input: [
          {
            type: 'image',
            mime_type: parsedImage.mimeType,
            data: parsedImage.base64,
          },
          {
            type: 'text',
            text: 'Analyze this surplus food photo for listing on Savora. Respond strictly matching the JSON schema.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              item_name: { type: 'string', description: 'Concise appetizing food name (e.g., Crispy Veg Puffs).' },
              estimated_qty: { type: 'integer', description: 'Estimated number of sellable pieces/portions visible.' },
              original_price_inr: { type: 'integer', description: 'Typical single-unit retail price in INR.' },
              recommended_discount_pct: { type: 'integer', description: 'Recommended discount percent between 30 and 70.' },
              storage_condition: { type: 'string', description: 'e.g., Room Temp / Warm Cabinet or Refrigerated (4°C).' },
              consume_by_hours: { type: 'integer', description: 'Safe hours remaining to consume (1 to 12).' },
              reason: { type: 'string', description: 'Short one-sentence rationale for discount and publish time.' },
            },
            required: [
              'item_name',
              'estimated_qty',
              'original_price_inr',
              'recommended_discount_pct',
              'storage_condition',
              'consume_by_hours',
              'reason',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Empty response returned from Gemini.');
      }

      const parsed = JSON.parse(rawText) as Omit<AnalysisPayload, 'source'>;
      res.json({
        item_name: String(parsed.item_name || 'Fresh Surplus Batch'),
        estimated_qty: Math.max(1, Math.min(100, Math.round(Number(parsed.estimated_qty) || 6))),
        original_price_inr: Math.max(10, Math.min(2000, Math.round(Number(parsed.original_price_inr) || 60))),
        recommended_discount_pct: Math.max(
          20,
          Math.min(75, Math.round(Number(parsed.recommended_discount_pct) || 50))
        ),
        storage_condition: String(parsed.storage_condition || 'Room Temp / Sealed'),
        consume_by_hours: Math.max(1, Math.min(24, Math.round(Number(parsed.consume_by_hours) || 3))),
        reason: String(parsed.reason || 'Recommended closing-hour discount to maximize sell-through.'),
        source: 'gemini',
      } satisfies AnalysisPayload);
    } catch (err) {
      console.error('Gemini Snap & List error:', err);
      const message = err instanceof Error ? err.message : 'Unable to analyze photo right now.';
      res.status(502).json({
        error: 'Gemini analysis failed. You can retry or switch to manual entry.',
        detail: message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Savora server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Savora server:', err);
  process.exit(1);
});
