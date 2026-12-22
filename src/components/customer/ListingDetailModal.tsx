import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  HeartHandshake,
  Leaf,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Share2,
  ShieldCheck,
  Thermometer,
  Users,
  X,
} from 'lucide-react';
import { CustomerOrder, FoodListing, PaymentMethod, ShopRecord } from '../../types';
import { TranslationPack } from '../../data/translations';
import {
  NGO_DONATION_AMOUNT_INR,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  computeFoodImpact,
  computeGroupSplit,
  computeOrderTotal,
} from '../../utils/savoraLogic';
import { FoodImage } from '../FoodImage';

interface ListingDetailModalProps {
  listing: FoodListing | null;
  shop?: ShopRecord;
  freshnessScore: number;
  customerLocation: string;
  isCustomerSignedIn: boolean;
  t: TranslationPack;
  onClose: () => void;
  onEditLocation: () => void;
  onRequireSignIn: () => void;
  onConfirmOrder: (params: {
    listingId: string;
    qty: number;
    includeNgoDonation: boolean;
    isGroupRescue?: boolean;
    paymentMethod?: PaymentMethod;
  }) => CustomerOrder | null;
  onGoToOrders: () => void;
  onShareGroupRescue: (message: string) => void;
}

export function ListingDetailModal({
  listing,
  shop,
  freshnessScore,
  customerLocation,
  isCustomerSignedIn,
  t,
  onClose,
  onEditLocation,
  onRequireSignIn,
  onConfirmOrder,
  onGoToOrders,
  onShareGroupRescue,
}: ListingDetailModalProps) {
  const [qty, setQty] = useState(1);
  const [includeNgo, setIncludeNgo] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [groupRescueActive, setGroupRescueActive] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    setQty(1);
    setIncludeNgo(false);
    setPaymentMethod('UPI');
    setGroupRescueActive(false);
    setConfirmedOrder(null);
    setIsPaying(false);
  }, [listing?.id]);

  useEffect(() => {
    if (!listing) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [listing, onClose]);

  if (!listing) return null;

  const totals = computeOrderTotal(listing.discountedPriceInr, qty, includeNgo);
  const impact = computeFoodImpact(listing.weightGrams, qty);
  const groupSize = listing.groupSize || 4;
  const perPersonPrice = computeGroupSplit(listing.discountedPriceInr, groupSize);

  const handleShareRescue = async () => {
    setGroupRescueActive(true);
    const link = `https://savora.in/rescue/${listing.id}?split=${groupSize}`;
    try {
      await navigator.clipboard?.writeText(link);
    } catch {
      // Clipboard optional in sandbox
    }
    onShareGroupRescue(
      `Group Rescue link copied — split ₹${listing.discountedPriceInr} → ₹${perPersonPrice}/person`
    );
  };

  const shopAddress = shop?.address || `${listing.shopName}, Secunderabad, Telangana`;
  const shopMapsUrl = buildGoogleMapsSearchUrl(shopAddress);
  const directionsUrl = buildGoogleMapsDirectionsUrl(customerLocation, shopAddress);

  const handleReserve = () => {
    if (listing.qtyLeft <= 0) return;
    if (!isCustomerSignedIn) {
      onRequireSignIn();
      return;
    }
    setIsPaying(true);
    window.setTimeout(() => {
      const order = onConfirmOrder({
        listingId: listing.id,
        qty,
        includeNgoDonation: includeNgo,
        isGroupRescue: groupRescueActive,
        paymentMethod,
      });
      setIsPaying(false);
      if (order) {
        setConfirmedOrder(order);
      }
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/50 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
    >
      <div
        className="w-full sm:max-w-[560px] max-h-[92vh] overflow-y-auto bg-white border border-[#E5E7EB] sm:rounded-lg rounded-t-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {!confirmedOrder ? (
          <>
            <div className="relative h-56 sm:h-60 bg-[#EFECE5]">
              <FoodImage src={listing.imageUrl} alt={listing.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-[#1C1917] border border-[#E5E7EB] flex items-center justify-center hover:bg-[#FAF9F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <p className="text-xs font-medium text-white/90">
                    {listing.shopName} · {listing.distanceKm} km · Freshness {freshnessScore}/10
                  </p>
                  <h2 className="text-xl font-bold leading-tight mt-0.5">{listing.title}</h2>
                </div>
                <span className="px-2 py-0.5 bg-[#D96B27] text-white text-xs font-semibold rounded tabular-nums shrink-0">
                  -{listing.discountPct}%
                </span>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* Metadata row */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57534E]">
                <span className="inline-flex items-center gap-1 text-[#1B4332] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t.fssaiVerified}
                </span>
                <span aria-hidden="true">·</span>
                <span>{listing.safety.veg ? '100% Veg' : 'Non-Veg'}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {listing.qtyLeft > 0 ? `${listing.qtyLeft} ${t.leftLabel}` : t.soldOut}
                </span>
                {listing.safety.isCookedMeal && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#B45309]">{t.cookedMealBadge}</span>
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#44403C]">{listing.description}</p>

              {/* Shop 3-Photo Trust Gallery (Storefront, Kitchen, Signature Food) */}
              {shop && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C1917]">
                      Shop Hygiene & Storefront Gallery
                    </span>
                    <span className="text-[#1B4332] font-medium">
                      Freshness {freshnessScore}/10
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Storefront', src: shop.photos.storefront },
                      { label: 'Kitchen Hygiene', src: shop.photos.kitchen },
                      { label: 'Signature Tray', src: shop.photos.signatureFood },
                    ].map((g) => (
                      <div key={g.label} className="space-y-1">
                        <div className="h-16 rounded-md overflow-hidden border border-[#E5E7EB]">
                          <FoodImage src={g.src} alt={`${shop.name} ${g.label}`} />
                        </div>
                        <p className="text-[10px] text-[#57534E] text-center">{g.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pickup Window + Saved Customer Location */}
              <div className="py-2.5 border-y border-[#E5E7EB] space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#57534E]">
                    <Clock className="w-4 h-4 text-[#1B4332]" />
                    <span>{t.pickupWindow}</span>
                  </div>
                  <span className="font-semibold text-[#1C1917] tabular-nums">
                    {listing.pickupWindow}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#57534E] min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
                    <span className="truncate">Your location: <strong className="text-[#1C1917]">{customerLocation}</strong></span>
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onEditLocation}
                      className="font-semibold text-[#1B4332] hover:underline cursor-pointer"
                    >
                      Edit Location
                    </button>
                    <a
                      href={shopMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#D96B27] hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              </div>

              {/* Mandatory Safety Info Block */}
              <div className="bg-[#FAF9F6] border border-[#E5E7EB] rounded-lg p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-semibold text-[#1B4332] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    {t.safetyInfoTitle}
                  </h3>
                  <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                    Lic. {listing.safety.fssaiLicense}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[#57534E]">{t.madeAt}</p>
                    <p className="font-semibold text-[#1C1917] mt-0.5 tabular-nums">
                      {listing.safety.madeAt}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#57534E] flex items-center gap-1">
                      <Thermometer className="w-3 h-3" />
                      {t.storage}
                    </p>
                    <p className="font-semibold text-[#1C1917] mt-0.5 leading-snug">
                      {listing.safety.storage}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#57534E]">{t.consumeBy}</p>
                    <p className="font-semibold text-[#D96B27] mt-0.5 tabular-nums">
                      {listing.safety.consumeBy}
                    </p>
                  </div>
                </div>
              </div>

              {/* Neighborhood Group Rescue (on large restaurant boxes) */}
              {listing.isGroupRescueEligible && (
                <div className="border border-[#1B4332]/25 bg-[#ECF3EF]/60 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1B4332] flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      Neighborhood Group Rescue
                    </p>
                    <p className="text-xs text-[#1B4332]/85 mt-0.5 tabular-nums">
                      Split this family box among {groupSize} friends or hostel mates: ₹
                      {listing.discountedPriceInr} → <strong>₹{perPersonPrice}/person</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleShareRescue}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-[#1B4332] text-[#1B4332] text-xs font-semibold rounded-md hover:bg-[#ECF3EF] whitespace-nowrap cursor-pointer shrink-0"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {groupRescueActive ? 'Link Copied ✓' : `Share Rescue Link`}
                  </button>
                </div>
              )}

              {/* Quantity stepper */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">{t.quantity}</p>
                  <p className="text-xs text-[#57534E] tabular-nums">
                    ₹{listing.discountedPriceInr} each · Retail ₹{listing.originalPriceInr}
                  </p>
                </div>
                <div className="inline-flex items-center border border-[#E5E7EB] rounded-md bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center text-[#1C1917] disabled:opacity-35 hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, listing.qtyLeft), q + 1))}
                    disabled={qty >= listing.qtyLeft}
                    aria-label="Increase quantity"
                    className="w-9 h-9 flex items-center justify-center text-[#1C1917] disabled:opacity-35 hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* NGO Donation */}
              <label className="flex items-start gap-3 p-3 border border-[#E5E7EB] rounded-lg cursor-pointer hover:bg-[#FAF9F6]">
                <input
                  type="checkbox"
                  checked={includeNgo}
                  onChange={(e) => setIncludeNgo(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#1B4332] cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-[#1C1917] flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-[#D96B27] shrink-0" />
                      {t.ngoToggleTitle}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#1B4332] tabular-nums shrink-0">
                      +₹{NGO_DONATION_AMOUNT_INR}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#57534E] mt-0.5">{t.ngoToggleSub}</p>
                </div>
              </label>

              {/* Impact preview */}
              <div className="flex items-center gap-2 text-xs text-[#1B4332] bg-[#ECF3EF] px-3 py-2 rounded-md">
                <Leaf className="w-4 h-4 shrink-0" />
                <span className="tabular-nums">
                  Saved ~{impact.foodSavedGrams}g food · ~{impact.co2AvoidedKg} kg CO₂
                </span>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#1C1917]">Payment Method</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['UPI', 'Card', 'Wallet'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-3 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#44403C] border-[#E5E7EB] hover:border-[#1B4332]/50'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleReserve}
                disabled={listing.qtyLeft <= 0 || isPaying}
                className="w-full py-3 px-4 bg-[#D96B27] hover:bg-[#BE581A] disabled:bg-[#D6D3D1] disabled:cursor-not-allowed text-white text-sm font-semibold rounded-md transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>
                  {isPaying
                    ? `Processing ${paymentMethod}...`
                    : isCustomerSignedIn
                      ? `${t.reserveAndPay} (${paymentMethod})`
                      : 'Sign In to Reserve & Pay'}
                </span>
                <span className="font-mono tabular-nums">₹{totals.total}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#ECF3EF] text-[#1B4332] flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1C1917]">{t.orderConfirmedTitle}</h2>
                  <p className="text-xs text-[#57534E]">
                    Paid ₹{confirmedOrder.totalInr} · {confirmedOrder.shopName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close confirmation"
                className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#57534E] hover:bg-[#FAF9F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#FAF9F6] border border-[#1B4332]/25 rounded-lg py-6 px-4 text-center">
              <p className="text-xs font-medium text-[#57534E]">{t.pickupCodeLabel}</p>
              <p className="font-mono text-5xl font-semibold tracking-[0.22em] text-[#1B4332] mt-2 tabular-nums pl-[0.22em]">
                {confirmedOrder.pickupCode}
              </p>
              <p className="text-xs text-[#57534E] mt-3">
                Pickup window: <strong className="text-[#1C1917]">{confirmedOrder.pickupWindow}</strong>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[t.statusConfirmed, t.statusReady, t.statusCollected].map((label, idx) => (
                <div key={label} className="space-y-1.5">
                  <div className={`h-1.5 rounded-full ${idx === 0 ? 'bg-[#1B4332]' : 'bg-[#E5E7EB]'}`} />
                  <p className={`text-xs ${idx === 0 ? 'font-semibold text-[#1B4332]' : 'text-[#78716C]'}`}>
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-[#ECF3EF] border border-[#1B4332]/15 rounded-lg p-3.5 flex items-start gap-2.5 text-sm text-[#1B4332]">
              <Leaf className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="tabular-nums">
                Saved <strong>~{confirmedOrder.foodSavedGrams}g food</strong> ·{' '}
                <strong>~{confirmedOrder.co2AvoidedKg} kg CO₂</strong>
                {confirmedOrder.isGroupRescue && ' · Group Rescue split active'}
                {confirmedOrder.ngoDonationInr > 0 && ' · +1 NGO meal donated'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-[#1B4332] bg-[#ECF3EF] hover:bg-[#DCE9E1] rounded-md text-xs font-semibold text-[#1B4332]"
              >
                <Navigation className="w-3.5 h-3.5" />
                Directions to Shop
              </a>
              <a
                href={shopMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] rounded-md text-xs font-semibold text-[#1C1917]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Google Maps
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-4 border border-[#E5E7EB] rounded-md text-sm font-semibold text-[#1C1917] hover:bg-[#FAF9F6] cursor-pointer"
              >
                Keep Browsing
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToOrders();
                }}
                className="py-2.5 px-4 bg-[#1B4332] hover:bg-[#143326] rounded-md text-sm font-semibold text-white cursor-pointer"
              >
                {t.done}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
