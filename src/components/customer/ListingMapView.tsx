import { useEffect, useMemo, useState } from 'react';
import { APIProvider, AdvancedMarker, Map as GoogleMap } from '@vis.gl/react-google-maps';
import { Clock, ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import { FoodListing } from '../../types';
import { FoodImage } from '../FoodImage';

interface ListingMapViewProps {
  listings: FoodListing[];
  onSelectListing: (listing: FoodListing) => void;
  leftLabel: string;
}

const SECUNDERABAD_CENTER = { lat: 17.4399, lng: 78.4983 };

function getListingCoords(item: FoodListing): { lat: number; lng: number } {
  // Project relative shop positions cleanly around Secunderabad center without inventing external place records
  const latOffset = ((50 - item.mapY) / 100) * 0.048;
  const lngOffset = ((item.mapX - 50) / 100) * 0.058;
  return {
    lat: Number((SECUNDERABAD_CENTER.lat + latOffset).toFixed(6)),
    lng: Number((SECUNDERABAD_CENTER.lng + lngOffset).toFixed(6)),
  };
}

export function ListingMapView({ listings, onSelectListing, leftLabel }: ListingMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [focusedId, setFocusedId] = useState<string>(listings[0]?.id || '');

  useEffect(() => {
    if (listings.length > 0 && !listings.some((l) => l.id === focusedId)) {
      setFocusedId(listings[0].id);
    }
  }, [listings, focusedId]);

  const focusedListing = listings.find((l) => l.id === focusedId) || listings[0];

  const coordsById = useMemo(() => {
    const record: Record<string, { lat: number; lng: number }> = {};
    for (const item of listings) {
      record[item.id] = getListingCoords(item);
    }
    return record;
  }, [listings]);

  if (listings.length === 0) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center">
        <p className="text-sm text-[#57534E]">No shops on the map match the current filter.</p>
      </div>
    );
  }

  const focusedCoords = focusedListing ? coordsById[focusedListing.id] || SECUNDERABAD_CENTER : SECUNDERABAD_CENTER;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${focusedCoords.lat},${focusedCoords.lng}&utm_campaign=gmp_mcp_codeassist_v1_aistudio`;

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
      <div className="relative w-full h-[420px] sm:h-[460px] bg-[#F2EFE8]">
        {apiKey ? (
          <APIProvider apiKey={apiKey} language="en" region="IN">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={SECUNDERABAD_CENTER}
              defaultZoom={13}
              gestureHandling="greedy"
              streetViewControl={false}
              mapTypeControl={false}
              fullscreenControl={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              {/* User location dot */}
              <AdvancedMarker position={SECUNDERABAD_CENTER} title="Your location (Secunderabad)" zIndex={5}>
                <div className="flex flex-col items-center pointer-events-none select-none">
                  <div className="w-4 h-4 rounded-full bg-[#1B4332] border-[3px] border-white shadow-sm" />
                  <span className="mt-1 px-1.5 py-0.5 bg-white/95 border border-[#E5E7EB] rounded text-[10px] font-medium text-[#1C1917] whitespace-nowrap">
                    You
                  </span>
                </div>
              </AdvancedMarker>

              {/* Clickable Savora price pins */}
              {listings.map((item) => {
                const isSelected = focusedListing?.id === item.id;
                const position = coordsById[item.id] || SECUNDERABAD_CENTER;
                return (
                  <AdvancedMarker
                    key={item.id}
                    position={position}
                    title={`${item.shopName} — ${item.title} for ₹${item.discountedPriceInr}`}
                    zIndex={isSelected ? 30 : 15}
                    onClick={() => setFocusedId(item.id)}
                  >
                    <button
                      type="button"
                      onClick={() => setFocusedId(item.id)}
                      aria-label={`${item.shopName} — ${item.title} for ₹${item.discountedPriceInr}`}
                      className={`px-2.5 py-1 rounded-md border font-mono text-xs font-semibold tabular-nums whitespace-nowrap transition-transform cursor-pointer shadow-sm ${
                        isSelected
                          ? 'bg-[#1B4332] text-white border-[#1B4332] scale-110'
                          : item.qtyLeft === 0
                            ? 'bg-[#F5F5F4] text-[#78716C] border-[#D6D3D1]'
                            : 'bg-white text-[#1C1917] border-[#1B4332]/40 hover:border-[#1B4332] hover:scale-105'
                      }`}
                    >
                      ₹{item.discountedPriceInr}
                    </button>
                  </AdvancedMarker>
                );
              })}
            </GoogleMap>
          </APIProvider>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <MapPin className="w-6 h-6 text-[#1B4332] mb-2" />
            <p className="text-sm font-semibold text-[#1C1917]">Google Maps view unavailable</p>
            <p className="text-xs text-[#57534E] mt-1 max-w-sm">
              Set <code className="font-mono text-[#1B4332]">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to enable the live interactive map.
            </p>
          </div>
        )}

        {/* Selected listing bottom card */}
        {focusedListing && (
          <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-[376px] bg-white border border-[#E5E7EB] rounded-lg p-3 flex items-center gap-3 z-30 shadow-sm">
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
              <div className="flex items-center justify-between gap-2 mt-2">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-sm font-bold text-[#1C1917]">₹{focusedListing.discountedPriceInr}</span>
                  <span className="text-xs text-[#78716C] line-through">₹{focusedListing.originalPriceInr}</span>
                  <span className="text-[11px] font-medium text-[#D96B27]">
                    {focusedListing.qtyLeft} {leftLabel}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Directions to ${focusedListing.shopName}`}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#1B4332] bg-[#EBF2EE] hover:bg-[#DCE9E1] rounded transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Route
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectListing(focusedListing)}
                    className="px-2.5 py-1 text-xs font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quiet map footer caption */}
      <div className="px-4 py-2.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#1B4332]" />
          <span>Secunderabad · {listings.length} active pickup points</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#1B4332] font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Click any price pin to preview safety info</span>
        </div>
      </div>
    </div>
  );
}
