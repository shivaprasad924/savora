import { useState } from 'react';
import { Clock, MapPin, ShieldCheck } from 'lucide-react';
import { FoodListing } from '../../types';
import { FoodImage } from '../FoodImage';

interface ListingMapViewProps {
  listings: FoodListing[];
  onSelectListing: (listing: FoodListing) => void;
  leftLabel: string;
}

const NEIGHBORHOODS = [
  { name: 'Marredpally', x: 56, y: 18 },
  { name: 'Sindhi Colony', x: 76, y: 38 },
  { name: 'Clock Tower', x: 30, y: 49 },
  { name: 'Tarnaka', x: 50, y: 82 },
  { name: 'Sainikpuri', x: 74, y: 63 },
];

export function ListingMapView({ listings, onSelectListing, leftLabel }: ListingMapViewProps) {
  const [focusedId, setFocusedId] = useState<string>(listings[0]?.id || '');
  const focusedListing = listings.find((l) => l.id === focusedId) || listings[0];

  if (listings.length === 0) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center">
        <p className="text-sm text-[#57534E]">No shops on the map match the current filter.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
      <div className="relative w-full h-[420px] sm:h-[460px] bg-[#F2EFE8] overflow-hidden select-none">
        {/* Clean editorial street map SVG */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1000 500"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="1000" height="500" fill="#F2EFE8" />
          {/* Parkland blocks */}
          <path d="M120 70 L280 55 L310 150 L140 165 Z" fill="#DDE6DD" />
          <path d="M640 310 L820 295 L845 405 L665 420 Z" fill="#DDE6DD" />
          <path d="M400 220 L510 215 L520 295 L410 300 Z" fill="#E3EAE1" />
          {/* Water body */}
          <path
            d="M0 365 Q140 325 220 390 T410 470 L0 500 Z"
            fill="#D4E3E8"
          />
          {/* Secondary grid streets */}
          <g stroke="#E6E1D6" strokeWidth="4">
            <line x1="0" y1="110" x2="1000" y2="110" />
            <line x1="0" y1="225" x2="1000" y2="225" />
            <line x1="0" y1="340" x2="1000" y2="340" />
            <line x1="160" y1="0" x2="160" y2="500" />
            <line x1="360" y1="0" x2="360" y2="500" />
            <line x1="560" y1="0" x2="560" y2="500" />
            <line x1="780" y1="0" x2="780" y2="500" />
          </g>
          {/* Arterial roads */}
          <g stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round">
            <path d="M0 190 Q310 175 560 225 T1000 185" fill="none" />
            <path d="M295 0 L345 225 L430 500" fill="none" />
            <path d="M690 0 L640 240 L600 500" fill="none" />
            <path d="M120 430 Q420 315 720 355 T1000 320" fill="none" />
          </g>
          <g stroke="#E0DACE" strokeWidth="1.5" fill="none">
            <path d="M0 190 Q310 175 560 225 T1000 185" />
            <path d="M295 0 L345 225 L430 500" />
            <path d="M690 0 L640 240 L600 500" />
          </g>
          {/* Roundabout circle */}
          <circle cx="345" cy="212" r="18" fill="#FAF9F6" stroke="#FFFFFF" strokeWidth="8" />
          <circle cx="642" cy="219" r="14" fill="#FAF9F6" stroke="#FFFFFF" strokeWidth="6" />
        </svg>

        {/* Quiet neighborhood labels */}
        {NEIGHBORHOODS.map((n) => (
          <span
            key={n.name}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-[11px] font-medium tracking-wide text-[#78716C] pointer-events-none select-none"
          >
            {n.name}
          </span>
        ))}

        {/* User location marker */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: '46%', top: '48%' }}
          aria-label="Your current location"
        >
          <div className="w-4 h-4 rounded-full bg-[#1B4332] border-[3px] border-white shadow-sm" />
          <span className="mt-1 px-1.5 py-0.5 bg-white/95 border border-[#E5E7EB] rounded text-[10px] font-medium text-[#1C1917] whitespace-nowrap">
            You
          </span>
        </div>

        {/* Clickable Price Pins */}
        {listings.map((item) => {
          const isSelected = focusedListing?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFocusedId(item.id)}
              style={{ left: `${item.mapX}%`, top: `${item.mapY}%` }}
              aria-label={`${item.shopName} — ${item.title} for ₹${item.discountedPriceInr}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md border font-mono text-xs font-semibold tabular-nums whitespace-nowrap transition-transform cursor-pointer ${
                isSelected
                  ? 'bg-[#1B4332] text-white border-[#1B4332] scale-110 z-20'
                  : item.qtyLeft === 0
                    ? 'bg-[#F5F5F4] text-[#78716C] border-[#D6D3D1] z-10'
                    : 'bg-white text-[#1C1917] border-[#1B4332]/40 hover:border-[#1B4332] hover:scale-105 z-10'
              }`}
            >
              ₹{item.discountedPriceInr}
            </button>
          );
        })}

        {/* Selected listing bottom card */}
        {focusedListing && (
          <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-[360px] bg-white border border-[#E5E7EB] rounded-lg p-3 flex items-center gap-3 z-30">
            <div className="w-20 h-20 rounded-md overflow-hidden shrink-0 border border-[#E5E7EB]">
              <FoodImage src={focusedListing.imageUrl} alt={focusedListing.title} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs text-[#57534E]">
                <span className="font-medium text-[#1B4332] truncate">{focusedListing.shopName}</span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0 tabular-nums">{focusedListing.distanceKm} km</span>
              </div>
              <h3 className="text-sm font-semibold text-[#1C1917] truncate mt-0.5">
                {focusedListing.title}
              </h3>
              <div className="flex items-center gap-1.5 text-[11px] text-[#57534E] mt-1">
                <Clock className="w-3 h-3 shrink-0" />
                <span className="truncate">{focusedListing.pickupWindow}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-sm font-bold text-[#1C1917]">₹{focusedListing.discountedPriceInr}</span>
                  <span className="text-xs text-[#78716C] line-through">₹{focusedListing.originalPriceInr}</span>
                  <span className="text-[11px] font-medium text-[#D96B27]">
                    {focusedListing.qtyLeft} {leftLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectListing(focusedListing)}
                  className="px-2.5 py-1 text-xs font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quiet map footer caption */}
      <div className="px-4 py-2.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#1B4332]" />
          <span>Secunderabad radius · {listings.length} active pickup points</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#1B4332] font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Click any price pin to preview safety info</span>
        </div>
      </div>
    </div>
  );
}
