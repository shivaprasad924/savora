import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Clock,
  Compass,
  ExternalLink,
  HeartHandshake,
  Hourglass,
  Leaf,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { TRANSLATIONS } from '../../data/translations';
import {
  CustomerTab,
  DiscoverMode,
  FoodListing,
  Language,
  ListingCategory,
} from '../../types';
import {
  buildGoogleMapsSearchUrl,
  computeCustomerStats,
  computeGroupSplit,
  filterListings,
  formatCountdownLabel,
} from '../../utils/savoraLogic';
import { FoodImage } from '../FoodImage';
import { ListingMapView } from './ListingMapView';
import { ListingDetailModal } from './ListingDetailModal';

const FILTER_ORDER: ListingCategory[] = [
  'all',
  'restaurants',
  'bakeries_cafes',
  'meals_combos',
  'biryani_curries',
  'surprise',
  'under50',
  'closing',
];

export function CustomerApp() {
  const {
    session,
    language,
    setLanguage,
    activeLocation,
    openLocationModal,
    openAuthModal,
    listings,
    orders,
    savedIds,
    suspendedShopIds,
    getShopById,
    getFreshnessForShop,
    toggleSaved,
    createOrder,
    showToast,
  } = useSavora();

  const t = TRANSLATIONS[language];
  const [tab, setTab] = useState<CustomerTab>('discover');
  const [mode, setMode] = useState<DiscoverMode>('list');
  const [category, setCategory] = useState<ListingCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<FoodListing | null>(null);
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  // Subtle live tick so countdown feels genuinely alive
  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedMinutes((prev) => prev + 1);
    }, 60000);
    return () => window.clearInterval(interval);
  }, []);

  const filtered = useMemo(
    () => filterListings(listings, category, searchQuery, suspendedShopIds),
    [listings, category, searchQuery, suspendedShopIds]
  );

  const savedListings = useMemo(
    () => listings.filter((l) => savedIds.includes(l.id) && !suspendedShopIds.has(l.shopId)),
    [listings, savedIds, suspendedShopIds]
  );

  const customerStats = useMemo(() => computeCustomerStats(orders), [orders]);

  const activeOrderCount = orders.filter(
    (o) => o.status === 'Confirmed' || o.status === 'Ready'
  ).length;

  const renderListingCard = (item: FoodListing) => {
    const isSaved = savedIds.includes(item.id);
    const isSoldOut = item.qtyLeft <= 0;
    const shop = getShopById(item.shopId);
    const freshnessScore = getFreshnessForShop(item.shopId);
    const isPendingShop = shop?.verificationStatus === 'Pending';
    const remainingMins = item.autoDrop?.enabled
      ? Math.max(2, item.autoDrop.minutesRemaining - elapsedMinutes)
      : null;

    return (
      <article
        key={item.id}
        className="group bg-white border border-[#E5E7EB] rounded-lg overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
      >
        <button
          type="button"
          onClick={() => setSelectedListing(item)}
          className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4332]"
        >
          <div className="relative aspect-[4/3] bg-[#EFECE5] w-full overflow-hidden">
            {item.id !== 'lst-combo-1' && (
              <FoodImage
                src={item.imageUrl}
                alt={item.title}
                className={`w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03] ${
                  isSoldOut ? 'grayscale opacity-70' : ''
                }`}
              />
            )}
            {item.qtyLeft > 0 ? (
              <span
                className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold rounded tabular-nums ${
                  item.closingSoon || item.qtyLeft <= 3
                    ? 'bg-[#D96B27] text-white'
                    : 'bg-white text-[#1C1917] border border-[#E5E7EB]'
                }`}
              >
                {item.qtyLeft} {t.leftLabel}
              </span>
            ) : (
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold rounded bg-[#1C1917] text-white">
                {t.soldOut}
              </span>
            )}

            {/* Top right Freshness Score */}
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[11px] font-semibold rounded bg-white/95 border border-[#E5E7EB] text-[#1B4332] tabular-nums">
              {freshnessScore}/10
            </span>

            {/* Bottom image label: Cooked Meal OR Surprise Bag */}
            {item.safety.isCookedMeal ? (
              <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold rounded bg-[#B45309] text-white">
                {t.cookedMealBadge}
              </span>
            ) : item.isSurpriseBag ? (
              <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold rounded bg-[#1B4332] text-white">
                {t.surpriseBag}
              </span>
            ) : null}
          </div>

          <div className="p-4 flex flex-col flex-1">
            {/* Shop & distance */}
            <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
              <span className="font-medium text-[#1B4332] truncate">{item.shopName}</span>
              <span className="shrink-0 tabular-nums">{item.distanceKm} km</span>
            </div>

            <h3 className="text-[15px] font-semibold text-[#1C1917] leading-snug mt-1 line-clamp-1">
              {item.title}
            </h3>

            {/* Pickup window + live price drop countdown */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-[#57534E] mt-1.5">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[#78716C]" />
                {item.pickupWindow}
              </span>
              {remainingMins !== null && !isSoldOut && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D96B27] tabular-nums">
                  <Hourglass className="w-3 h-3 shrink-0" />
                  Price drops in {formatCountdownLabel(remainingMins)}
                </span>
              )}
            </div>

            {/* Optional Group Rescue teaser on large boxes */}
            {item.isGroupRescueEligible && !isSoldOut && (
              <p className="text-[11px] font-medium text-[#1B4332] mt-2 inline-flex items-center gap-1">
                <Users className="w-3 h-3" />
                Group Rescue: ₹{computeGroupSplit(item.discountedPriceInr, item.groupSize || 4)}/person split
              </p>
            )}

            <div className="mt-auto pt-3 flex items-end justify-between border-t border-[#E5E7EB]/70">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-base font-bold text-[#1C1917]">
                  ₹{item.discountedPriceInr}
                </span>
                <span className="text-xs text-[#78716C] line-through">
                  ₹{item.originalPriceInr}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                  isPendingShop ? 'text-[#B45309]' : 'text-[#1B4332]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isPendingShop ? 'Pending Verification' : t.fssaiVerified}
              </span>
            </div>
          </div>
        </button>

        {/* Quiet footer strip */}
        <div className="px-4 py-2 border-t border-[#E5E7EB] bg-[#FAF9F6]/60 flex items-center justify-between gap-2 text-xs">
          <a
            href={buildGoogleMapsSearchUrl(shop?.address || `${item.shopName}, Secunderabad, Telangana`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 font-medium text-[#1B4332] hover:underline truncate"
          >
            <ExternalLink className="w-3 h-3 shrink-0" />
            <span className="truncate">Open in Google Maps</span>
          </a>
          <button
            type="button"
            onClick={() => toggleSaved(item.id)}
            aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
            className={`inline-flex items-center gap-1 font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ml-2 ${
              isSaved ? 'text-[#D96B27]' : 'text-[#57534E] hover:text-[#1B4332]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? t.savedItem : t.saveItem}</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24">
      {/* Sub-header controls */}
      <div className="flex flex-col gap-4 pb-5 border-b border-[#E5E7EB]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-[#1C1917]">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#D96B27] shrink-0" />
                <span className="truncate max-w-[260px] sm:max-w-[360px]">{activeLocation}</span>
              </span>
              <button
                type="button"
                onClick={openLocationModal}
                className="text-xs font-semibold text-[#1B4332] hover:underline cursor-pointer whitespace-nowrap"
              >
                Edit Location
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#57534E] mt-0.5">{t.tagline}</p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Language Switch */}
            <div
              className="inline-flex items-center bg-white border border-[#E5E7EB] rounded-md p-0.5"
              role="group"
              aria-label="Language selector"
            >
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'te', label: 'తెలుగు' },
                  { code: 'hi', label: 'हिंदी' },
                ] as { code: Language; label: string }[]
              ).map((langOption) => (
                <button
                  key={langOption.code}
                  type="button"
                  onClick={() => setLanguage(langOption.code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    language === langOption.code
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {langOption.label}
                </button>
              ))}
            </div>

            {/* Desktop tab nav */}
            <div className="hidden md:inline-flex items-center gap-1 border border-[#E5E7EB] bg-white rounded-md p-0.5">
              {(
                [
                  { id: 'discover', label: t.navDiscover },
                  { id: 'saved', label: `${t.navSaved} (${savedListings.length})` },
                  { id: 'orders', label: activeOrderCount > 0 ? `${t.navOrders} (${activeOrderCount})` : t.navOrders },
                  { id: 'impact', label: t.navImpact },
                ] as { id: CustomerTab; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-[#ECF3EF] text-[#1B4332] font-semibold'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search + List / Map Toggle */}
        {tab === 'discover' && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="marketplace-search"
                name="search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full h-10 pl-9 pr-3 bg-white border border-[#E5E7EB] rounded-md text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center bg-white border border-[#E5E7EB] rounded-md p-0.5 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'list'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                {t.listView}
              </button>
              <button
                type="button"
                onClick={() => setMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'map'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                {t.mapView}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TAB: DISCOVER */}
      {tab === 'discover' && (
        <section className="mt-4 space-y-5">
          {/* Interactive Horizontal Filter Strip */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="group"
            aria-label="Filter surplus food"
          >
            {FILTER_ORDER.map((key) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-[#44403C] border-[#E5E7EB] hover:border-[#1B4332]/50'
                  }`}
                >
                  {t.filters[key]}
                </button>
              );
            })}
            <span className="ml-auto hidden lg:inline text-xs text-[#57534E] whitespace-nowrap tabular-nums">
              {filtered.length} nearby
            </span>
          </div>

          {mode === 'map' ? (
            <ListingMapView
              listings={filtered}
              onSelectListing={setSelectedListing}
              leftLabel={t.leftLabel}
            />
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(renderListingCard)}
            </div>
          ) : (
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center">
              <p className="text-base font-semibold text-[#1C1917]">{t.noResultsTitle}</p>
              <p className="text-sm text-[#57534E] mt-1">{t.noResultsSub}</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#1B4332] rounded-md hover:bg-[#143326] cursor-pointer"
              >
                {t.clearFilters}
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB: SAVED */}
      {tab === 'saved' && (
        <section className="mt-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">{t.navSaved}</h2>
            <p className="text-sm text-[#57534E]">
              Keep track of favorite evening meals and bakery bags before closing time.
            </p>
          </div>
          {savedListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedListings.map(renderListingCard)}
            </div>
          ) : (
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center">
              <Bookmark className="w-7 h-7 mx-auto text-[#78716C] mb-2" strokeWidth={1.6} />
              <p className="text-base font-semibold text-[#1C1917]">{t.savedEmptyTitle}</p>
              <p className="text-sm text-[#57534E] mt-1">{t.savedEmptySub}</p>
              <button
                type="button"
                onClick={() => setTab('discover')}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#1B4332] rounded-md hover:bg-[#143326] cursor-pointer"
              >
                Browse Nearby
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <section className="mt-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#1C1917]">{t.navOrders}</h2>
            <p className="text-sm text-[#57534E]">
              Show your 4-digit pickup code at the counter to collect.
            </p>
          </div>
          {orders.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center">
              <ShoppingBag className="w-7 h-7 mx-auto text-[#78716C] mb-2" strokeWidth={1.6} />
              <p className="text-base font-semibold text-[#1C1917]">{t.ordersEmptyTitle}</p>
              <p className="text-sm text-[#57534E] mt-1">{t.ordersEmptySub}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const stepIdx =
                  order.status === 'Collected' ? 2 : order.status === 'Ready' ? 1 : 0;
                const isCancelled = order.status === 'Cancelled';

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E5E7EB] rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-16 h-16 rounded-md overflow-hidden border border-[#E5E7EB] shrink-0">
                        <FoodImage src={order.imageUrl} alt={order.itemTitle} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#57534E]">
                          <span className="font-semibold text-[#1B4332]">{order.shopName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.createdAt}</span>
                          {order.isGroupRescue && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#1B4332] font-medium inline-flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                Group Rescue
                              </span>
                            </>
                          )}
                          {order.ngoDonationInr > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#D96B27] font-medium inline-flex items-center gap-1">
                                <HeartHandshake className="w-3 h-3" />
                                +₹{order.ngoDonationInr} NGO Meal
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-[#1C1917] mt-0.5 truncate">
                          {order.itemTitle} × {order.qty}
                        </h3>
                        <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                          Pickup: {order.pickupWindow} · Paid ₹{order.totalInr}
                        </p>

                        {!isCancelled ? (
                          <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                            {[t.statusConfirmed, t.statusReady, t.statusCollected].map((label, i) => (
                              <span
                                key={label}
                                className={
                                  i <= stepIdx ? 'font-semibold text-[#1B4332]' : 'text-[#A8A29E]'
                                }
                              >
                                {i > 0 && <span className="mr-2 text-[#D6D3D1]">→</span>}
                                {label}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs font-medium text-[#B91C1C] mt-2">Cancelled & refunded</p>
                        )}
                      </div>
                    </div>

                    {!isCancelled && (
                      <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E5E7EB] shrink-0">
                        <p className="text-[11px] text-[#57534E]">{t.pickupCodeLabel}</p>
                        <p className="font-mono text-2xl font-semibold tracking-[0.16em] text-[#1B4332] tabular-nums mt-0.5">
                          {order.pickupCode}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB: IMPACT */}
      {tab === 'impact' && (
        <section className="mt-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#1C1917]">{t.navImpact}</h2>
            <p className="text-sm text-[#57534E]">
              Your personal contribution to reducing food waste across Secunderabad.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
              <p className="text-xs font-medium text-[#57534E]">{t.mealsSaved}</p>
              <p className="text-3xl font-bold text-[#1B4332] mt-2 tabular-nums">
                {customerStats.mealsSaved}
              </p>
              <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                ~{customerStats.foodSavedKg} kg food rescued
              </p>
            </div>
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
              <p className="text-xs font-medium text-[#57534E]">{t.moneySaved}</p>
              <p className="text-3xl font-bold text-[#1C1917] mt-2 tabular-nums">
                ₹{customerStats.moneySavedInr}
              </p>
              <p className="text-xs text-[#57534E] mt-1">
                Average 50%+ savings vs. retail menu price
              </p>
            </div>
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
              <p className="text-xs font-medium text-[#57534E]">{t.co2Avoided}</p>
              <p className="text-3xl font-bold text-[#D96B27] mt-2 tabular-nums">
                {customerStats.co2AvoidedKg} kg
              </p>
              <p className="text-xs text-[#57534E] mt-1">
                Cleanly tracked across every pickup
              </p>
            </div>
          </div>

          <div className="bg-[#ECF3EF] border border-[#1B4332]/15 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#1B4332]">
                  {customerStats.ngoMealsDonated} community meals funded
                </h3>
                <p className="text-xs sm:text-sm text-[#1B4332]/85 mt-0.5">
                  Every optional ₹30 add-on at checkout sponsors a fresh meal through local NGO partners.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab('discover')}
              className="px-4 py-2 bg-[#1B4332] text-white text-xs font-semibold rounded-md hover:bg-[#143326] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rescue Another Bag
            </button>
          </div>
        </section>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Customer navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E5E7EB] grid grid-cols-4 h-16"
      >
        {(
          [
            { id: 'discover', label: t.navDiscover, icon: Compass },
            { id: 'saved', label: t.navSaved, icon: Bookmark },
            { id: 'orders', label: t.navOrders, icon: ShoppingBag },
            { id: 'impact', label: t.navImpact, icon: Leaf },
          ] as { id: CustomerTab; label: string; icon: typeof Compass }[]
        ).map((navItem) => {
          const Icon = navItem.icon;
          const active = tab === navItem.id;
          return (
            <button
              key={navItem.id}
              type="button"
              onClick={() => setTab(navItem.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] cursor-pointer ${
                active ? 'text-[#1B4332] font-semibold' : 'text-[#57534E]'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={active ? 2.2 : 1.7} />
              <span className="truncate max-w-full px-1">{navItem.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Listing Detail, Shop Gallery, Group Rescue & Checkout Modal */}
      <ListingDetailModal
        listing={selectedListing}
        shop={selectedListing ? getShopById(selectedListing.shopId) : undefined}
        freshnessScore={selectedListing ? getFreshnessForShop(selectedListing.shopId) : 9.0}
        customerLocation={activeLocation}
        isCustomerSignedIn={session?.role === 'customer'}
        t={t}
        onClose={() => setSelectedListing(null)}
        onEditLocation={openLocationModal}
        onRequireSignIn={() => {
          setSelectedListing(null);
          showToast('Sign in once to place your order');
          openAuthModal('customer');
        }}
        onConfirmOrder={createOrder}
        onGoToOrders={() => setTab('orders')}
        onShareGroupRescue={(msg) => showToast(msg)}
      />
    </div>
  );
}
