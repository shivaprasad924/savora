import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, ShieldCheck, Upload, X } from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { STOREFRONT_SAMPLE_PHOTOS } from '../../data/seedData';
import { FoodImage } from '../FoodImage';

export function StorefrontSetupModal() {
  const {
    storefrontSetupOpen,
    closeStorefrontSetup,
    currentMerchantShop,
    saveShopPhotos,
  } = useSavora();

  const [storefront, setStorefront] = useState(currentMerchantShop?.photos.storefront || '');
  const [kitchen, setKitchen] = useState(currentMerchantShop?.photos.kitchen || '');
  const [signatureFood, setSignatureFood] = useState(
    currentMerchantShop?.photos.signatureFood || ''
  );

  const storefrontInputRef = useRef<HTMLInputElement | null>(null);
  const kitchenInputRef = useRef<HTMLInputElement | null>(null);
  const signatureInputRef = useRef<HTMLInputElement | null>(null);

  if (!storefrontSetupOpen || !currentMerchantShop) return null;

  const handleFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const completeCount = [storefront, kitchen, signatureFood].filter(Boolean).length;

  const handleSave = () => {
    saveShopPhotos(currentMerchantShop.id, {
      storefront: storefront || STOREFRONT_SAMPLE_PHOTOS.storefront[0].url,
      kitchen: kitchen || STOREFRONT_SAMPLE_PHOTOS.kitchen[0].url,
      signatureFood: signatureFood || STOREFRONT_SAMPLE_PHOTOS.signatureFood[0].url,
    });
  };

  const slots = [
    {
      key: 'storefront',
      title: '1. Storefront / Exterior Photo',
      subtitle: 'Helps nearby customers recognize your shop during pickup.',
      value: storefront,
      setter: setStorefront,
      inputRef: storefrontInputRef,
      samples: STOREFRONT_SAMPLE_PHOTOS.storefront,
    },
    {
      key: 'kitchen',
      title: '2. Kitchen / Hygiene Display Photo',
      subtitle: 'Proves cleanliness and boosts your Freshness Score (+1.1 pts).',
      value: kitchen,
      setter: setKitchen,
      inputRef: kitchenInputRef,
      samples: STOREFRONT_SAMPLE_PHOTOS.kitchen,
    },
    {
      key: 'signatureFood',
      title: '3. Signature Food / Tray Photo',
      subtitle: 'Used as your shop banner across Customer feed cards.',
      value: signatureFood,
      setter: setSignatureFood,
      inputRef: signatureInputRef,
      samples: STOREFRONT_SAMPLE_PHOTOS.signatureFood,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/50 p-0 sm:p-4"
      onClick={closeStorefrontSetup}
      role="dialog"
      aria-modal="true"
      aria-label="Storefront Photo Setup"
    >
      <div
        className="w-full sm:max-w-[680px] max-h-[90vh] flex flex-col bg-white border border-[#E5E7EB] sm:rounded-lg rounded-t-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#1C1917]">
              Storefront Setup — {currentMerchantShop.name}
            </h2>
            <p className="text-xs text-[#57534E]">
              Upload 3 shop photos to appear verified and trusted in the Customer feed
            </p>
          </div>
          <button
            type="button"
            onClick={closeStorefrontSetup}
            aria-label="Close storefront setup"
            className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#57534E] hover:bg-[#FAF9F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {slots.map((slot) => (
            <div
              key={slot.key}
              className="border border-[#E5E7EB] rounded-lg p-4 space-y-3 bg-[#FAF9F6]/60"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1917] flex items-center gap-1.5">
                    {slot.value ? (
                      <CheckCircle2 className="w-4 h-4 text-[#1B4332]" />
                    ) : (
                      <Camera className="w-4 h-4 text-[#57534E]" />
                    )}
                    {slot.title}
                  </h3>
                  <p className="text-xs text-[#57534E]">{slot.subtitle}</p>
                </div>
                <div>
                  <input
                    id={`storefront-upload-${slot.key}`}
                    name={`storefront-${slot.key}`}
                    ref={slot.inputRef}
                    type="file"
                    accept="image/*"
                    aria-label={`Upload ${slot.title}`}
                    onChange={(e) => handleFile(e, slot.setter)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => slot.inputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#1B4332] text-[#1B4332] bg-white text-xs font-semibold rounded-md hover:bg-[#ECF3EF] cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {slot.samples.map((sample) => {
                  const selected = slot.value === sample.url;
                  return (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => slot.setter(sample.url)}
                      className={`text-left border rounded-md overflow-hidden bg-white transition-colors cursor-pointer ${
                        selected ? 'border-[#1B4332] ring-2 ring-[#1B4332]/25' : 'border-[#E5E7EB] hover:border-[#1B4332]/50'
                      }`}
                    >
                      <div className="h-20 w-full overflow-hidden">
                        <FoodImage src={sample.url} alt={sample.label} />
                      </div>
                      <p className="px-2 py-1.5 text-[11px] font-medium text-[#1C1917] truncate">
                        {sample.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-[#57534E] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
            {completeCount}/3 photos selected · Updates Customer cards live
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={closeStorefrontSetup}
              className="px-3.5 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Later
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={completeCount < 3}
              className="px-4 py-2 bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#D6D3D1] text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap"
            >
              Save Storefront Photos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
