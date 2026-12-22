import React, { useEffect, useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, X } from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { buildGoogleMapsSearchUrl } from '../../utils/savoraLogic';

const PRESET_AREAS = [
  'Alwal, Secunderabad, Telangana',
  'West Marredpally, Secunderabad',
  'Paradise Circle, Secunderabad',
  'Sainikpuri, Secunderabad',
  'Begumpet, Hyderabad',
  'Tarnaka, Hyderabad',
];

export function EditLocationModal() {
  const { locationModalOpen, closeLocationModal, activeLocation, updateCustomerLocation, showToast } =
    useSavora();

  const [value, setValue] = useState(activeLocation);
  const [detecting, setDetecting] = useState(false);
  const [gpsError, setGpsError] = useState('');

  useEffect(() => {
    if (!locationModalOpen) return;
    setValue(activeLocation);
    setGpsError('');
    setDetecting(false);
  }, [locationModalOpen, activeLocation]);

  useEffect(() => {
    if (!locationModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLocationModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [locationModalOpen, closeLocationModal]);

  if (!locationModalOpen) return null;

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsError('GPS detection is not supported in this browser. Enter your area manually below.');
      return;
    }
    setDetecting(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsLabel = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} (Secunderabad Area)`;
        setValue(coordsLabel);
        setDetecting(false);
        showToast('GPS location detected — click Save Location to apply');
      },
      () => {
        setDetecting(false);
        setGpsError('Location permission denied or unavailable. Enter your area manually below.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) {
      setGpsError('Please enter your area, street, or landmark.');
      return;
    }
    updateCustomerLocation(value.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/50 p-0 sm:p-4"
      onClick={closeLocationModal}
      role="dialog"
      aria-modal="true"
      aria-label="Edit saved location"
    >
      <div
        className="w-full sm:max-w-[460px] bg-white border border-[#E5E7EB] sm:rounded-lg rounded-t-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-[#FAF9F6]">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#D96B27]" />
            <h2 className="text-base font-bold text-[#1C1917]">Edit Your Location</h2>
          </div>
          <button
            type="button"
            onClick={closeLocationModal}
            aria-label="Close location editor"
            className="w-8 h-8 rounded-full border border-[#E5E7EB] bg-white flex items-center justify-center text-[#57534E] hover:bg-[#FAF9F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={detecting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#1B4332] bg-[#ECF3EF] hover:bg-[#DCE9E1] text-[#1B4332] text-xs font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-60"
          >
            <LocateFixed className="w-4 h-4" />
            {detecting ? 'Detecting GPS coordinates...' : 'Auto-Detect Current Location (GPS)'}
          </button>

          {gpsError && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
              {gpsError}
            </p>
          )}

          <div>
            <label htmlFor="edit-loc-input" className="block text-xs font-semibold text-[#1C1917] mb-1">
              Area, Street or Landmark
            </label>
            <input
              id="edit-loc-input"
              name="location"
              type="text"
              autoComplete="street-address"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g., Alwal, Secunderabad, Telangana"
              className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-[#57534E]">Popular Secunderabad Areas</p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setValue(area)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                    value === area
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E7EB] hover:border-[#1B4332]/50'
                  }`}
                >
                  {area.split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          {value.trim() && (
            <a
              href={buildGoogleMapsSearchUrl(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview this location in Google Maps
            </a>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={closeLocationModal}
              className="px-4 py-2 border border-[#E5E7EB] rounded-md text-xs font-semibold text-[#44403C] hover:bg-[#FAF9F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#1B4332] hover:bg-[#143326] text-white rounded-md text-xs font-semibold cursor-pointer"
            >
              Save Location
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
