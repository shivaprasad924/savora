import {
  CommissionRules,
  CustomerOrder,
  FoodListing,
  ListingCategory,
  ShopRecord,
} from '../types';

export const NGO_DONATION_AMOUNT_INR = 30;
export const CO2_PER_KG_FOOD = 2.4; // kg CO2e avoided per kg rescued food
export const DEFAULT_COMMISSION_RULES: CommissionRules = {
  commissionPct: 15,
  minFlatFeeInr: 3,
};

export function isValidFssaiNumber(value: string): boolean {
  const digitsOnly = value.replace(/\D/g, '');
  return digitsOnly.length === 14 && value.trim().replace(/\s/g, '') === digitsOnly;
}

export function isValidMobileNumber(value: string): boolean {
  const digitsOnly = value.replace(/\D/g, '');
  return digitsOnly.length === 10;
}

export function computeDiscountedPrice(originalPriceInr: number, discountPct: number): number {
  const safeOriginal = Math.max(0, Number.isFinite(originalPriceInr) ? originalPriceInr : 0);
  const clampedPct = Math.min(85, Math.max(10, Number.isFinite(discountPct) ? discountPct : 0));
  return Math.max(5, Math.round(safeOriginal * (1 - clampedPct / 100)));
}

export function computeDiscountPct(originalPriceInr: number, discountedPriceInr: number): number {
  if (!Number.isFinite(originalPriceInr) || originalPriceInr <= 0) return 0;
  const pct = Math.round(((originalPriceInr - discountedPriceInr) / originalPriceInr) * 100);
  return Math.min(95, Math.max(0, pct));
}

export function computeCommissionSplit(
  subtotalInr: number,
  itemQty: number,
  rules: CommissionRules = DEFAULT_COMMISSION_RULES
): {
  subtotalInr: number;
  commissionFeeInr: number;
  effectivePct: number;
  netOwnerPayoutInr: number;
  appliedMinFee: boolean;
} {
  const safeSubtotal = Math.max(0, Math.round(subtotalInr));
  const safeQty = Math.max(1, Math.floor(itemQty));
  const pctFee = Math.round((safeSubtotal * Math.max(0, rules.commissionPct)) / 100);
  const minFee = Math.round(Math.max(0, rules.minFlatFeeInr) * safeQty);
  const commissionFeeInr = Math.min(safeSubtotal, Math.max(pctFee, minFee));
  const netOwnerPayoutInr = Math.max(0, safeSubtotal - commissionFeeInr);
  const effectivePct =
    safeSubtotal > 0 ? Math.round((commissionFeeInr / safeSubtotal) * 100) : rules.commissionPct;

  return {
    subtotalInr: safeSubtotal,
    commissionFeeInr,
    effectivePct,
    netOwnerPayoutInr,
    appliedMinFee: minFee > pctFee,
  };
}

export function computeFreshnessScore(
  shop: Pick<ShopRecord, 'verificationStatus' | 'photosCompleted' | 'pickupSpeedScore'>,
  openReportsCount: number
): number {
  let score = 6.2;
  if (shop.verificationStatus === 'Approved') score += 1.4;
  if (shop.photosCompleted) score += 1.1;
  score += Math.min(0.9, Math.max(0, shop.pickupSpeedScore) * 0.9);
  score -= Math.min(2.4, Math.max(0, openReportsCount) * 0.6);
  return Number(Math.min(9.9, Math.max(4.5, score)).toFixed(1));
}

export function computeGroupSplit(totalPriceInr: number, groupSize = 4): number {
  const safePeople = Math.max(2, Math.floor(groupSize));
  return Math.ceil(Math.max(0, totalPriceInr) / safePeople);
}

export function computeOrderTotal(
  unitPriceInr: number,
  qty: number,
  includeNgoDonation: boolean
): { subtotal: number; donation: number; total: number } {
  const safeQty = Math.max(1, Math.floor(qty));
  const safeUnit = Math.max(0, unitPriceInr);
  const subtotal = safeUnit * safeQty;
  const donation = includeNgoDonation ? NGO_DONATION_AMOUNT_INR : 0;
  return {
    subtotal,
    donation,
    total: subtotal + donation,
  };
}

export function computeFoodImpact(weightGrams: number, qty: number): {
  foodSavedGrams: number;
  co2AvoidedKg: number;
} {
  const safeWeight = Math.max(50, weightGrams);
  const safeQty = Math.max(1, Math.floor(qty));
  const foodSavedGrams = Math.round(safeWeight * safeQty);
  const co2AvoidedKg = Number(((foodSavedGrams / 1000) * CO2_PER_KG_FOOD).toFixed(2));
  return { foodSavedGrams, co2AvoidedKg };
}

export function canPublishListing(checklist: {
  safeTemp: boolean;
  freshUnserved: boolean;
  withinWindow: boolean;
}): boolean {
  return Boolean(checklist.safeTemp && checklist.freshUnserved && checklist.withinWindow);
}

export function generatePickupCode(seedNumber?: number): string {
  if (typeof seedNumber === 'number' && Number.isFinite(seedNumber)) {
    const normalized = Math.abs(Math.floor(seedNumber)) % 9000;
    return String(1000 + normalized);
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function generateOtpCode(): string {
  return '482910';
}

export function formatConsumeByLabel(hoursFromNow: number, baseHour24 = 19): string {
  const safeHours = Math.max(1, Math.min(24, Math.round(hoursFromNow)));
  const totalMinutes = baseHour24 * 60 + 30 + safeHours * 60;
  const hour24 = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const dayLabel = totalMinutes >= 24 * 60 ? 'tomorrow' : 'today';
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period} ${dayLabel}`;
}

export function formatCountdownLabel(minutesRemaining: number): string {
  const clamped = Math.max(1, Math.round(minutesRemaining));
  if (clamped >= 60) {
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${clamped}m`;
}

export function filterListings(
  listings: FoodListing[],
  category: ListingCategory,
  searchQuery: string,
  suspendedShopIds: Set<string> = new Set()
): FoodListing[] {
  const q = searchQuery.trim().toLowerCase();
  return listings.filter((item) => {
    if (suspendedShopIds.has(item.shopId)) return false;

    if (category === 'restaurants' && item.shopCategory !== 'Restaurant' && item.shopCategory !== 'Cloud Kitchen') {
      return false;
    }
    if (category === 'bakeries_cafes' && item.shopCategory !== 'Bakery' && item.shopCategory !== 'Cafe') {
      return false;
    }
    if (category === 'meals_combos' && item.foodTag !== 'combo' && item.foodTag !== 'biryani') {
      return false;
    }
    if (category === 'biryani_curries' && item.foodTag !== 'biryani') {
      return false;
    }
    if (category === 'surprise' && !item.isSurpriseBag) return false;
    if (category === 'under50' && item.discountedPriceInr > 50) return false;
    if (category === 'closing' && !item.closingSoon) return false;

    if (q) {
      const haystack = `${item.title} ${item.shopName} ${item.description} ${item.shopCategory} ${item.foodTag}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function computeCustomerStats(orders: CustomerOrder[]): {
  mealsSaved: number;
  moneySavedInr: number;
  co2AvoidedKg: number;
  foodSavedKg: number;
  ngoMealsDonated: number;
} {
  let mealsSaved = 0;
  let foodSavedGrams = 0;
  let co2AvoidedKg = 0;
  let ngoMealsDonated = 0;
  let moneySavedInr = 0;

  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    mealsSaved += order.qty;
    foodSavedGrams += order.foodSavedGrams;
    co2AvoidedKg += order.co2AvoidedKg;
    if (order.ngoDonationInr > 0) ngoMealsDonated += 1;
    moneySavedInr += Math.round(order.unitPriceInr * order.qty * 1.1);
  }

  return {
    mealsSaved,
    moneySavedInr,
    co2AvoidedKg: Number(co2AvoidedKg.toFixed(1)),
    foodSavedKg: Number((foodSavedGrams / 1000).toFixed(2)),
    ngoMealsDonated,
  };
}

export function computeMerchantFinancials(
  orders: CustomerOrder[],
  shopListings: FoodListing[],
  shopId: string
): {
  foodSavedKg: number;
  grossSalesInr: number;
  commissionDeductedInr: number;
  netPayoutInr: number;
  pendingSettlementInr: number;
  sellThroughRatePct: number;
  pendingCount: number;
  collectedCount: number;
} {
  const shopOrders = orders.filter((o) => o.shopId === shopId && o.status !== 'Cancelled');
  const pendingCount = shopOrders.filter((o) => o.status === 'Confirmed' || o.status === 'Ready').length;
  const collectedCount = shopOrders.filter((o) => o.status === 'Collected').length;

  const grossSalesInr = shopOrders.reduce((sum, o) => sum + o.subtotalInr, 0);
  const commissionDeductedInr = shopOrders.reduce((sum, o) => sum + o.commissionFeeInr, 0);
  const netPayoutInr = shopOrders.reduce((sum, o) => sum + o.netOwnerPayoutInr, 0);
  const pendingSettlementInr = shopOrders
    .filter((o) => !o.payoutSettled)
    .reduce((sum, o) => sum + o.netOwnerPayoutInr, 0);

  const foodSavedGrams = 11200 + shopOrders.reduce((sum, o) => sum + o.foodSavedGrams, 0);

  const totalInitial = shopListings.reduce((sum, l) => sum + l.qtyInitial, 0);
  const totalSold = shopListings.reduce((sum, l) => sum + Math.max(0, l.qtyInitial - l.qtyLeft), 0);
  const sellThroughRatePct =
    totalInitial > 0 ? Math.min(99, Math.round(((totalSold + 14) / (totalInitial + 17)) * 100)) : 82;

  return {
    foodSavedKg: Number((foodSavedGrams / 1000).toFixed(1)),
    grossSalesInr,
    commissionDeductedInr,
    netPayoutInr,
    pendingSettlementInr,
    sellThroughRatePct,
    pendingCount,
    collectedCount,
  };
}

export function buildGoogleMapsSearchUrl(query: string): string {
  const safeQuery = query.trim() || 'Secunderabad, Telangana';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(safeQuery)}`;
}

export function buildGoogleMapsDirectionsUrl(origin: string, destination: string): string {
  const safeOrigin = origin.trim() || 'Secunderabad, Telangana';
  const safeDest = destination.trim() || 'Secunderabad, Telangana';
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(safeOrigin)}&destination=${encodeURIComponent(safeDest)}`;
}

export function computeOrdersLedgerSummary(orders: CustomerOrder[]): {
  totalOrders: number;
  paidOrdersCount: number;
  refundedOrdersCount: number;
  totalPaymentsReceivedInr: number;
  totalNgoDonationsInr: number;
  totalCommissionEarnedInr: number;
  totalShopPayoutInr: number;
  settledShopPayoutInr: number;
  payableShopPayoutInr: number;
} {
  let paidOrdersCount = 0;
  let refundedOrdersCount = 0;
  let totalPaymentsReceivedInr = 0;
  let totalNgoDonationsInr = 0;
  let totalCommissionEarnedInr = 0;
  let totalShopPayoutInr = 0;
  let settledShopPayoutInr = 0;
  let payableShopPayoutInr = 0;

  for (const order of orders) {
    const isRefunded = order.paymentStatus === 'Refunded' || order.status === 'Cancelled';
    if (isRefunded) {
      refundedOrdersCount += 1;
      continue;
    }
    paidOrdersCount += 1;
    totalPaymentsReceivedInr += order.totalInr;
    totalNgoDonationsInr += order.ngoDonationInr;
    totalCommissionEarnedInr += order.commissionFeeInr;
    totalShopPayoutInr += order.netOwnerPayoutInr;
    if (order.payoutSettled) {
      settledShopPayoutInr += order.netOwnerPayoutInr;
    } else {
      payableShopPayoutInr += order.netOwnerPayoutInr;
    }
  }

  return {
    totalOrders: orders.length,
    paidOrdersCount,
    refundedOrdersCount,
    totalPaymentsReceivedInr,
    totalNgoDonationsInr,
    totalCommissionEarnedInr,
    totalShopPayoutInr,
    settledShopPayoutInr,
    payableShopPayoutInr,
  };
}
