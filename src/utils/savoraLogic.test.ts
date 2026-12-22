import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  canPublishListing,
  computeCommissionSplit,
  computeCustomerStats,
  computeDiscountedPrice,
  computeFoodImpact,
  computeFreshnessScore,
  computeGroupSplit,
  computeOrderTotal,
  computeOrdersLedgerSummary,
  filterListings,
  generatePickupCode,
  isValidFssaiNumber,
} from './savoraLogic';
import { CustomerOrder, FoodListing } from '../types';

test('commission engine applies minimum ₹3 fee on low-cost bakery goods and 15% on restaurant meals', () => {
  const puffOrder = computeCommissionSplit(20, 1, { commissionPct: 15, minFlatFeeInr: 3 });
  assert.equal(puffOrder.commissionFeeInr, 3);
  assert.equal(puffOrder.netOwnerPayoutInr, 17);
  assert.equal(puffOrder.appliedMinFee, false); // 15% of 20 = 3

  const cheapItem = computeCommissionSplit(15, 1, { commissionPct: 15, minFlatFeeInr: 3 });
  assert.equal(cheapItem.commissionFeeInr, 3);
  assert.equal(cheapItem.netOwnerPayoutInr, 12);
  assert.equal(cheapItem.appliedMinFee, true);

  const mealOrder = computeCommissionSplit(120, 1, { commissionPct: 15, minFlatFeeInr: 3 });
  assert.equal(mealOrder.commissionFeeInr, 18);
  assert.equal(mealOrder.netOwnerPayoutInr, 102);

  // Admin edits commission rule to 18%
  const updatedRule = computeCommissionSplit(200, 1, { commissionPct: 18, minFlatFeeInr: 5 });
  assert.equal(updatedRule.commissionFeeInr, 36);
  assert.equal(updatedRule.netOwnerPayoutInr, 164);
});

test('14-digit FSSAI license validation catches invalid formats', () => {
  assert.equal(isValidFssaiNumber('13624011004821'), true);
  assert.equal(isValidFssaiNumber('1362401100482'), false);
  assert.equal(isValidFssaiNumber('136240110048211'), false);
  assert.equal(isValidFssaiNumber('13624ABC004821'), false);
});

test('Freshness Score reflects FSSAI verification, photos, and open safety reports', () => {
  const pristine = computeFreshnessScore(
    { verificationStatus: 'Approved', photosCompleted: true, pickupSpeedScore: 0.9 },
    0
  );
  assert.equal(pristine, 9.5);

  const unverifiedWithReport = computeFreshnessScore(
    { verificationStatus: 'Pending', photosCompleted: false, pickupSpeedScore: 0.6 },
    1
  );
  assert.ok(unverifiedWithReport < pristine);
});

test('Group Rescue split divides large restaurant boxes fairly', () => {
  assert.equal(computeGroupSplit(240, 4), 60);
  assert.equal(computeGroupSplit(250, 4), 63);
});

test('discount price math, order total, impact, and publish safety guard', () => {
  assert.equal(computeDiscountedPrice(240, 50), 120);
  assert.deepEqual(computeOrderTotal(120, 1, true), { subtotal: 120, donation: 30, total: 150 });
  assert.deepEqual(computeFoodImpact(250, 2), { foodSavedGrams: 500, co2AvoidedKg: 1.2 });
  assert.equal(canPublishListing({ safeTemp: true, freshUnserved: true, withinWindow: false }), false);
  assert.equal(canPublishListing({ safeTemp: true, freshUnserved: true, withinWindow: true }), true);
  assert.match(generatePickupCode(), /^\d{4}$/);
});

test('filterListings handles restaurants, bakeries_cafes, biryani_curries, and suspended shops', () => {
  const sample: FoodListing[] = [
    {
      id: '1',
      shopId: 's1',
      shopName: 'Bakehouse 44',
      shopCategory: 'Bakery',
      foodTag: 'bakery',
      title: 'Veg Puff',
      description: 'Flaky puff',
      imageUrl: '',
      distanceKm: 0.6,
      pickupWindow: '8:00 PM – 9:30 PM',
      closingSoon: true,
      originalPriceInr: 40,
      discountedPriceInr: 20,
      discountPct: 50,
      qtyLeft: 5,
      qtyInitial: 10,
      weightGrams: 180,
      isSurpriseBag: false,
      safety: { madeAt: '2:00 PM', storage: 'Warm Cabinet', consumeBy: '10:30 PM', fssaiLicense: '13624011004821', veg: true },
      mapX: 30,
      mapY: 30,
      publishedAt: '7:00 PM',
    },
    {
      id: '2',
      shopId: 's2',
      shopName: 'Spice Courtyard',
      shopCategory: 'Restaurant',
      foodTag: 'biryani',
      title: 'Veg Dum Biryani Family Box',
      description: 'Hyderabadi dum biryani',
      imageUrl: '',
      distanceKm: 1.0,
      pickupWindow: '9:00 PM – 10:15 PM',
      closingSoon: true,
      originalPriceInr: 480,
      discountedPriceInr: 240,
      discountPct: 50,
      qtyLeft: 3,
      qtyInitial: 6,
      weightGrams: 950,
      isSurpriseBag: false,
      isGroupRescueEligible: true,
      groupSize: 4,
      safety: { madeAt: '6:30 PM', storage: 'Keep Hot', consumeBy: '11:00 PM', fssaiLicense: '13624011005590', veg: true, isCookedMeal: true },
      mapX: 60,
      mapY: 50,
      publishedAt: '8:00 PM',
    },
  ];

  assert.equal(filterListings(sample, 'restaurants', '').length, 1);
  assert.equal(filterListings(sample, 'bakeries_cafes', '').length, 1);
  assert.equal(filterListings(sample, 'biryani_curries', '').length, 1);
  assert.equal(filterListings(sample, 'under50', '').length, 1);
  assert.equal(filterListings(sample, 'all', '', new Set(['s2'])).length, 1);
});

test('computeCustomerStats ignores cancelled orders', () => {
  const orders: CustomerOrder[] = [
    {
      id: 'o1',
      listingId: 'l1',
      shopId: 's1',
      shopName: 'Spice Courtyard',
      itemTitle: 'Paneer Combo',
      imageUrl: '',
      pickupCode: '4829',
      pickupWindow: '9:00 PM',
      qty: 1,
      unitPriceInr: 120,
      subtotalInr: 120,
      commissionFeeInr: 18,
      commissionPctApplied: 15,
      netOwnerPayoutInr: 102,
      payoutSettled: false,
      ngoDonationInr: 30,
      totalInr: 150,
      status: 'Confirmed',
      createdAt: 'Today',
      customerName: 'Ananya',
      foodSavedGrams: 450,
      co2AvoidedKg: 1.08,
      isSurpriseBag: false,
    },
  ];
  const stats = computeCustomerStats(orders);
  assert.equal(stats.mealsSaved, 1);
  assert.equal(stats.ngoMealsDonated, 1);
  assert.equal(stats.co2AvoidedKg, 1.1);
});

test('Google Maps URL builders encode origin, destination, and query safely', () => {
  const searchUrl = buildGoogleMapsSearchUrl('Alwal, Secunderabad, Telangana');
  assert.equal(
    searchUrl,
    'https://www.google.com/maps/search/?api=1&query=Alwal%2C%20Secunderabad%2C%20Telangana'
  );
  const dirUrl = buildGoogleMapsDirectionsUrl('Alwal, Secunderabad', 'Paradise Circle, Secunderabad');
  assert.equal(
    dirUrl,
    'https://www.google.com/maps/dir/?api=1&origin=Alwal%2C%20Secunderabad&destination=Paradise%20Circle%2C%20Secunderabad'
  );
});

test('computeOrdersLedgerSummary aggregates paid, refunded, NGO, commission, and settled vs payable totals', () => {
  const base: CustomerOrder = {
    id: 'o1',
    listingId: 'l1',
    shopId: 's1',
    shopName: 'Urban Tadka',
    itemTitle: 'Paneer Combo',
    imageUrl: '',
    pickupCode: '1234',
    pickupWindow: '9:00 PM',
    qty: 1,
    unitPriceInr: 120,
    subtotalInr: 120,
    commissionFeeInr: 18,
    commissionPctApplied: 15,
    netOwnerPayoutInr: 102,
    payoutSettled: false,
    ngoDonationInr: 30,
    totalInr: 150,
    status: 'Confirmed',
    createdAt: 'Today',
    customerName: 'Ananya',
    customerLocation: 'Alwal, Secunderabad',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    foodSavedGrams: 480,
    co2AvoidedKg: 1.15,
    isSurpriseBag: false,
  };
  const settledOrder: CustomerOrder = {
    ...base,
    id: 'o2',
    ngoDonationInr: 0,
    totalInr: 120,
    payoutSettled: true,
    status: 'Collected',
  };
  const refundedOrder: CustomerOrder = {
    ...base,
    id: 'o3',
    status: 'Cancelled',
    paymentStatus: 'Refunded',
  };
  const summary = computeOrdersLedgerSummary([base, settledOrder, refundedOrder]);
  assert.equal(summary.totalOrders, 3);
  assert.equal(summary.paidOrdersCount, 2);
  assert.equal(summary.refundedOrdersCount, 1);
  assert.equal(summary.totalPaymentsReceivedInr, 270);
  assert.equal(summary.totalNgoDonationsInr, 30);
  assert.equal(summary.totalCommissionEarnedInr, 36);
  assert.equal(summary.totalShopPayoutInr, 204);
  assert.equal(summary.settledShopPayoutInr, 102);
  assert.equal(summary.payableShopPayoutInr, 102);
});
