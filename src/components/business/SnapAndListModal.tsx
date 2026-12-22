import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Info,
  Loader2,
  Package,
  PenLine,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { FOOD_IMAGES, SAMPLE_TRAYS } from '../../data/seedData';
import { FoodListing, GeminiAnalysisResult, SampleTrayPreset } from '../../types';
import {
  canPublishListing,
  computeCommissionSplit,
  computeDiscountedPrice,
  formatConsumeByLabel,
} from '../../utils/savoraLogic';
import { FoodImage } from '../FoodImage';

type ModalMode = 'ai' | 'manual';

export function SnapAndListModal() {
  const {
    addSurplusModalOpen,
    closeAddSurplusModal,
    currentMerchantShop,
    shops,
    commissionRules,
    publishListing,
    setActiveView,
  } = useSavora();

  const activeShop = currentMerchantShop || shops[0];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<ModalMode>('ai');
  const [selectedTrayId, setSelectedTrayId] = useState<string>(SAMPLE_TRAYS[0].id);
  const [previewUrl, setPreviewUrl] = useState<string>(SAMPLE_TRAYS[0].imageUrl);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [aiSource, setAiSource] = useState<'gemini' | 'demo_fallback' | null>(null);
  const [aiReason, setAiReason] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Listing form fields
  const [itemName, setItemName] = useState(SAMPLE_TRAYS[0].fallback.item_name);
  const [qty, setQty] = useState(SAMPLE_TRAYS[0].fallback.estimated_qty);
  const [originalPrice, setOriginalPrice] = useState(SAMPLE_TRAYS[0].fallback.original_price_inr);
  const [discountPct, setDiscountPct] = useState(SAMPLE_TRAYS[0].fallback.recommended_discount_pct);
  const [storageCondition, setStorageCondition] = useState(
    SAMPLE_TRAYS[0].fallback.storage_condition
  );
  const [consumeByHours, setConsumeByHours] = useState(SAMPLE_TRAYS[0].fallback.consume_by_hours);
  const [pickupWindow, setPickupWindow] = useState('8:00 PM – 9:30 PM');
  const [foodTag, setFoodTag] = useState<FoodListing['foodTag']>('snack');

  // Optional flags
  const [isSurpriseBag, setIsSurpriseBag] = useState(false);
  const [isCookedMeal, setIsCookedMeal] = useState(activeShop.category === 'Restaurant');
  const [isGroupRescue, setIsGroupRescue] = useState(false);
  const [autoDropEnabled, setAutoDropEnabled] = useState(true);
  const [autoDropFinalPct, setAutoDropFinalPct] = useState(60);

  useEffect(() => {
    if (addSurplusModalOpen) {
      setIsCookedMeal(
        activeShop.category === 'Restaurant' || activeShop.category === 'Cloud Kitchen'
      );
    }
  }, [addSurplusModalOpen, activeShop.category]);

  // Mandatory 3-point safety checklist
  const [checklist, setChecklist] = useState({
    safeTemp: false,
    freshUnserved: false,
    withinWindow: false,
  });

  const discountedPrice = useMemo(
    () => computeDiscountedPrice(originalPrice, discountPct),
    [originalPrice, discountPct]
  );

  const commissionSplit = useMemo(
    () => computeCommissionSplit(discountedPrice, 1, commissionRules),
    [discountedPrice, commissionRules]
  );

  const effectiveFinalDropPct = Math.min(80, Math.max(discountPct + 10, autoDropFinalPct));
  const publishEnabled =
    itemName.trim().length >= 3 && qty >= 1 && originalPrice >= 10 && canPublishListing(checklist);

  if (!addSurplusModalOpen) return null;

  const applyPresetToForm = (preset: SampleTrayPreset) => {
    setSelectedTrayId(preset.id);
    setPreviewUrl(preset.imageUrl);
    setUploadedBase64(null);
    setErrorMsg(null);
    setAnalysisDone(false);
    setAiSource(null);
    setAiReason('');
    setItemName(preset.fallback.item_name);
    setQty(preset.fallback.estimated_qty);
    setOriginalPrice(preset.fallback.original_price_inr);
    setDiscountPct(preset.fallback.recommended_discount_pct);
    setStorageCondition(preset.fallback.storage_condition);
    setConsumeByHours(preset.fallback.consume_by_hours);
    setIsCookedMeal(Boolean(preset.isCookedMeal));
    setIsGroupRescue(preset.id === 'tray-biryani');
    setFoodTag(preset.id === 'tray-biryani' ? 'biryani' : preset.id === 'tray-pastries' ? 'dessert' : 'snack');
    setAutoDropFinalPct(Math.min(75, preset.fallback.recommended_discount_pct + 10));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSelectedTrayId('custom');
    setUploadedMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        setUploadedBase64(dataUrl.slice(commaIdx + 1));
      }
      setAnalysisDone(false);
      setAiSource(null);
    };
    reader.readAsDataURL(file);
  };

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    const activePreset = SAMPLE_TRAYS.find((t) => t.id === selectedTrayId);

    try {
      let base64ToSend = uploadedBase64;
      let mimeToSend = uploadedMime;

      if (!base64ToSend && previewUrl.startsWith('/')) {
        try {
          const imgRes = await fetch(previewUrl);
          const blob = await imgRes.blob();
          mimeToSend = blob.type || 'image/jpeg';
          base64ToSend = await new Promise<string>((resolve) => {
            const r = new FileReader();
            r.onloadend = () => {
              const str = String(r.result || '');
              const idx = str.indexOf(',');
              resolve(idx !== -1 ? str.slice(idx + 1) : '');
            };
            r.readAsDataURL(blob);
          });
        } catch {
          base64ToSend = null;
        }
      }

      const res = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64ToSend || undefined,
          mimeType: mimeToSend,
          sampleId: activePreset?.id || 'tray-puffs',
        }),
      });

      if (!res.ok) {
        throw new Error('Could not reach vision analyzer.');
      }

      const data = (await res.json()) as GeminiAnalysisResult;
      setItemName(data.item_name || itemName);
      setQty(Math.max(1, Number(data.estimated_qty) || 1));
      setOriginalPrice(Math.max(15, Number(data.original_price_inr) || 40));
      setDiscountPct(Math.min(75, Math.max(20, Number(data.recommended_discount_pct) || 50)));
      setStorageCondition(data.storage_condition || 'Room Temp (Sealed)');
      setConsumeByHours(Math.max(1, Number(data.consume_by_hours) || 3));
      setAiReason(data.reason || '');
      setAiSource(data.source === 'gemini' ? 'gemini' : 'demo_fallback');
      setAnalysisDone(true);
    } catch {
      if (activePreset) {
        const f = activePreset.fallback;
        setItemName(f.item_name);
        setQty(f.estimated_qty);
        setOriginalPrice(f.original_price_inr);
        setDiscountPct(f.recommended_discount_pct);
        setStorageCondition(f.storage_condition);
        setConsumeByHours(f.consume_by_hours);
        setAiReason(f.reason);
        setAiSource('demo_fallback');
        setAnalysisDone(true);
      } else {
        setErrorMsg('Analysis unavailable. Please switch to Manual Quick Add.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePublish = () => {
    if (!publishEnabled) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const resolvedImage =
      previewUrl ||
      (isSurpriseBag ? FOOD_IMAGES.surpriseBag : activeShop.photos.signatureFood || FOOD_IMAGES.vegPuffs);

    publishListing({
      shopId: activeShop.id,
      shopName: activeShop.name,
      shopCategory: activeShop.category,
      foodTag: isSurpriseBag ? 'surprise' : foodTag,
      title: itemName.trim(),
      description:
        aiReason ||
        `Freshly packed surplus from ${activeShop.name}. Collected during the closing-hour rescue window and verified safe.`,
      imageUrl: resolvedImage,
      distanceKm: 0.6,
      pickupWindow,
      closingSoon: true,
      originalPriceInr: originalPrice,
      discountedPriceInr: discountedPrice,
      discountPct,
      qtyLeft: qty,
      qtyInitial: qty,
      weightGrams: isGroupRescue ? 1050 : isCookedMeal ? 480 : 180,
      isSurpriseBag,
      isGroupRescueEligible: isGroupRescue,
      groupSize: isGroupRescue ? 4 : undefined,
      autoDrop: autoDropEnabled
        ? {
            enabled: true,
            initialDiscountPct: discountPct,
            initialTimeLabel: '7:30 PM',
            finalDiscountPct: effectiveFinalDropPct,
            finalTimeLabel: '8:30 PM',
            minutesRemaining: 30,
          }
        : undefined,
      safety: {
        madeAt: nowTime,
        storage: storageCondition,
        consumeBy: formatConsumeByLabel(consumeByHours),
        fssaiLicense: activeShop.fssaiNumber,
        veg: true,
        isCookedMeal,
      },
      mapX: 38 + Math.round(Math.random() * 26),
      mapY: 32 + Math.round(Math.random() * 28),
      aiReason: aiReason || undefined,
      createdByOwner: true,
    });

    // Reset checklist for next publish & go to marketplace or stay
    setChecklist({ safeTemp: false, freshUnserved: false, withinWindow: false });
    closeAddSurplusModal();
    setActiveView('business');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-surplus-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-[#FAF9F6] px-5 py-3.5">
          <div>
            <h2 id="add-surplus-title" className="text-base font-bold text-[#141715]">
              Add Surplus Item
            </h2>
            <p className="text-xs text-[#6B7280]">
              Publishing for <span className="font-semibold text-[#1B4332]">{activeShop.name}</span>{' '}
              · Live to nearby Secunderabad customers
            </p>
          </div>
          <button
            type="button"
            onClick={closeAddSurplusModal}
            aria-label="Close Add Surplus Item modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F3F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="shrink-0 border-b border-[#E5E7EB] bg-white px-5 py-2.5">
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] p-1">
            <button
              type="button"
              onClick={() => setMode('ai')}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                mode === 'ai'
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#4B5563] hover:text-[#141715]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Mode A: Snap &amp; List (AI)
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                mode === 'manual'
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#4B5563] hover:text-[#141715]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Mode B: Manual Quick Add
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {mode === 'ai' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-5 space-y-2.5">
                <div className="relative overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] aspect-[4/3]">
                  <FoodImage src={previewUrl} alt="Surplus food tray preview" className="h-full w-full object-cover" />
                  {aiSource && (
                    <span className="absolute left-2 top-2 rounded-md border border-white/20 bg-[#1B4332] px-2 py-0.5 text-[10px] font-semibold text-white">
                      {aiSource === 'gemini' ? 'Live Gemini Vision' : 'Demo AI Estimate'}
                    </span>
                  )}
                </div>

                <input
                  id="snap-photo-file"
                  name="photoFile"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  aria-label="Upload surplus food tray photo"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#141715] hover:bg-[#FAF9F6]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Photo
                  </button>
                  <button
                    type="button"
                    onClick={runAiAnalysis}
                    disabled={isAnalyzing}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D96B27] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C25C1E] disabled:opacity-60"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Analyzing…
                      </>
                    ) : (
                      <>
                        <Camera className="h-3.5 w-3.5" />
                        Analyze Tray
                      </>
                    )}
                  </button>
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#B91C1C]">{errorMsg}</p>}
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  Or pick a sample kitchen tray
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:grid-cols-1">
                  {SAMPLE_TRAYS.map((tray) => {
                    const selected = selectedTrayId === tray.id;
                    return (
                      <button
                        key={tray.id}
                        type="button"
                        onClick={() => applyPresetToForm(tray)}
                        className={`flex items-center gap-3 rounded-lg border p-2 text-left transition-colors ${
                          selected
                            ? 'border-[#1B4332] bg-[#EBF2EE]'
                            : 'border-[#E5E7EB] bg-white hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <FoodImage
                          src={tray.imageUrl}
                          alt={tray.label}
                          className="h-12 w-12 shrink-0 rounded-md object-cover border border-[#E5E7EB]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-bold text-[#141715]">{tray.label}</div>
                          <div className="text-[11px] text-[#6B7280]">{tray.subtitle}</div>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#1B4332]" />}
                      </button>
                    );
                  })}
                </div>

                {analysisDone && aiReason && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#D4E2DA] bg-[#EBF2EE] px-3 py-2 text-xs text-[#1B4332]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{aiReason}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Core Editable Details */}
          <div className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] p-4 space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="snap-item-title" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Item Title
                </label>
                <input
                  id="snap-item-title"
                  name="itemName"
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g., Crispy Veg Puffs or Veg Dum Biryani Box"
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="snap-food-tag" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Category Tag
                </label>
                <select
                  id="snap-food-tag"
                  name="foodTag"
                  value={foodTag}
                  onChange={(e) => setFoodTag(e.target.value as FoodListing['foodTag'])}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                >
                  <option value="snack">Snack / Puff</option>
                  <option value="bakery">Bakery / Bread</option>
                  <option value="dessert">Pastry / Dessert</option>
                  <option value="combo">Meal / Combo</option>
                  <option value="biryani">Biryani / Curry</option>
                  <option value="surprise">Surprise Bag</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label htmlFor="snap-qty" className="mb-1 block text-xs font-semibold text-[#374151]">Quantity</label>
                <input
                  id="snap-qty"
                  name="qty"
                  type="number"
                  min={1}
                  max={200}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  className="tabular-nums w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="snap-original-price" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Original Price (₹)
                </label>
                <input
                  id="snap-original-price"
                  name="originalPrice"
                  type="number"
                  min={10}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(Math.max(10, Number(e.target.value) || 10))}
                  className="tabular-nums w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="snap-discount-pct" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Discount (%)
                </label>
                <input
                  id="snap-discount-pct"
                  name="discountPct"
                  type="number"
                  min={10}
                  max={85}
                  value={discountPct}
                  onChange={(e) =>
                    setDiscountPct(Math.min(85, Math.max(10, Number(e.target.value) || 10)))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="snap-consume-hours" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Safe For (hrs)
                </label>
                <input
                  id="snap-consume-hours"
                  name="consumeByHours"
                  type="number"
                  min={1}
                  max={24}
                  value={consumeByHours}
                  onChange={(e) =>
                    setConsumeByHours(Math.min(24, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="snap-storage-condition" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Storage Condition
                </label>
                <input
                  id="snap-storage-condition"
                  name="storageCondition"
                  type="text"
                  value={storageCondition}
                  onChange={(e) => setStorageCondition(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="snap-pickup-window" className="mb-1 block text-xs font-semibold text-[#374151]">
                  Pickup Window
                </label>
                <input
                  id="snap-pickup-window"
                  name="pickupWindow"
                  type="text"
                  value={pickupWindow}
                  onChange={(e) => setPickupWindow(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#141715] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* LIVE COMMISSION PREVIEW */}
          <div className="rounded-lg border border-[#1B4332]/25 bg-[#EBF2EE] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
                Live Commission Preview (Per Item)
              </div>
              {commissionSplit.appliedMinFee && (
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1B4332] border border-[#D4E2DA]">
                  Min flat fee ₹{commissionRules.minFlatFeeInr}/item applied
                </span>
              )}
            </div>
            <p className="mt-1 tabular-nums text-sm font-semibold text-[#141715]">
              Selling at <span className="text-[#1B4332]">₹{discountedPrice}</span> ({discountPct}% off) ·
              Savora fee:{' '}
              <span className="text-[#D96B27]">
                ₹{commissionSplit.commissionFeeInr} ({commissionSplit.effectivePct}%)
              </span>{' '}
              · You earn:{' '}
              <span className="text-[#1B4332]">₹{commissionSplit.netOwnerPayoutInr}</span>
            </p>
            <p className="mt-0.5 tabular-nums text-xs text-[#4B5563]">
              Total net payout if all {qty} sell: ₹{(commissionSplit.netOwnerPayoutInr * qty).toLocaleString('en-IN')} ·
              0% subscription fee during pilot
            </p>
          </div>

          {/* Listing Options & Closing-Hour Auto-Drop */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoDropEnabled}
                  onChange={(e) => setAutoDropEnabled(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#D1D5DB] accent-[#1B4332]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#141715]">
                    <Clock className="h-3.5 w-3.5 text-[#D96B27]" />
                    Closing-Hour Auto-Drop
                  </div>
                  <p className="text-[11px] text-[#6B7280] mt-0.5">
                    {discountPct}% off at 7:30 PM → {effectiveFinalDropPct}% off at 8:30 PM if unsold
                  </p>
                </div>
              </label>
              {autoDropEnabled && (
                <div className="pl-6 flex items-center gap-2 text-xs">
                  <label htmlFor="snap-auto-drop-range" className="text-[#6B7280]">Final drop:</label>
                  <input
                    id="snap-auto-drop-range"
                    name="autoDropFinalPct"
                    type="range"
                    min={Math.min(75, discountPct + 5)}
                    max={80}
                    value={effectiveFinalDropPct}
                    onChange={(e) => setAutoDropFinalPct(Number(e.target.value))}
                    className="flex-1 accent-[#D96B27]"
                  />
                  <span className="tabular-nums font-bold text-[#D96B27]">
                    {effectiveFinalDropPct}%
                  </span>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5 space-y-2.5">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#141715] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCookedMeal}
                  onChange={(e) => setIsCookedMeal(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#D96B27]"
                />
                <Flame className="h-3.5 w-3.5 text-[#D96B27]" />
                Cooked Meal · Short Window badge
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#141715] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGroupRescue}
                  onChange={(e) => setIsGroupRescue(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#1B4332]"
                />
                <Users className="h-3.5 w-3.5 text-[#1B4332]" />
                Enable Group Rescue split (4 people)
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#141715] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSurpriseBag}
                  onChange={(e) => setIsSurpriseBag(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#1B4332]"
                />
                <Package className="h-3.5 w-3.5 text-[#1B4332]" />
                List as a Mystery Surprise Bag
              </label>
            </div>
          </div>

          {/* Mandatory 3-Point Safety Checklist */}
          <div className="rounded-lg border border-[#F2DAC9] bg-[#FDF2EB] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A3412]">
              Mandatory Food Safety Checklist (Required to Publish)
            </p>
            <div className="mt-2.5 space-y-2">
              {[
                {
                  key: 'safeTemp' as const,
                  label: 'Stored at safe temperature (chilled <5°C or hot >60°C / sealed dry cabinet).',
                },
                {
                  key: 'freshUnserved' as const,
                  label: 'Fresh, unserved surplus prepared today — no customer plate leftovers.',
                },
                {
                  key: 'withinWindow' as const,
                  label: 'Clearly labeled consume-by time and safe for pickup within stated window.',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2.5 text-xs font-medium text-[#7C2D12] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checklist[item.key]}
                    onChange={(e) =>
                      setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 rounded accent-[#1B4332]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Pinned Bottom Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#FAF9F6] px-5 py-3">
          <div className="hidden text-xs text-[#6B7280] sm:block">
            {publishEnabled ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#1B4332]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ready to publish live
              </span>
            ) : (
              'Tick all 3 safety checks to enable publishing'
            )}
          </div>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <button
              type="button"
              onClick={closeAddSurplusModal}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F3F4F6]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={!publishEnabled}
              className="rounded-lg bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white hover:bg-[#143326] disabled:cursor-not-allowed disabled:bg-[#9CA3AF]"
            >
              Confirm &amp; Publish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
