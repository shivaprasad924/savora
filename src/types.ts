export type UserRole = 'guest' | 'customer' | 'business' | 'admin';
export type Language = 'en' | 'te' | 'hi';
export type CustomerTab = 'discover' | 'saved' | 'orders' | 'impact';
export type DiscoverMode = 'list' | 'map';
export type ActiveView = 'landing' | 'marketplace' | 'business' | 'admin';

export type ListingCategory =
  | 'all'
  | 'restaurants'
  | 'bakeries_cafes'
  | 'meals_combos'
  | 'biryani_curries'
  | 'surprise'
  | 'under50'
  | 'closing';

export type ShopCategory = 'Bakery' | 'Cafe' | 'Restaurant' | 'Cloud Kitchen';
export type OrderStatus = 'Confirmed' | 'Ready' | 'Collected' | 'Cancelled';
export type VerificationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended';
export type ReportSeverity = 'High' | 'Medium' | 'Low';
export type ReportStatus = 'Open' | 'Dismissed' | 'Shop Suspended';

export type PaymentMethod = 'UPI' | 'Card' | 'Wallet';
export type PaymentStatus = 'Paid' | 'Refunded';

export interface AuthSession {
  role: Exclude<UserRole, 'guest'>;
  name: string;
  email?: string;
  phone?: string;
  shopId?: string;
  location?: string;
}

export interface CustomerSession {
  name: string;
  phone: string;
  location: string;
  signedInAt: string;
}

export interface CommissionRules {
  commissionPct: number; // e.g., 15
  minFlatFeeInr: number; // e.g., 3
}

export interface ShopPhotos {
  storefront: string;
  kitchen: string;
  signatureFood: string;
}

export interface SafetyInfo {
  madeAt: string;
  storage: string;
  consumeBy: string;
  fssaiLicense: string;
  veg: boolean;
  isCookedMeal?: boolean;
}

export interface AutoDropRule {
  enabled: boolean;
  initialDiscountPct: number;
  initialTimeLabel: string;
  finalDiscountPct: number;
  finalTimeLabel: string;
  minutesRemaining: number; // Live countdown seed
}

export interface FoodListing {
  id: string;
  shopId: string;
  shopName: string;
  shopCategory: ShopCategory;
  foodTag: 'bakery' | 'combo' | 'biryani' | 'snack' | 'dessert' | 'surprise';
  title: string;
  description: string;
  imageUrl: string;
  distanceKm: number;
  pickupWindow: string;
  closingSoon: boolean;
  originalPriceInr: number;
  discountedPriceInr: number;
  discountPct: number;
  qtyLeft: number;
  qtyInitial: number;
  weightGrams: number;
  isSurpriseBag: boolean;
  isGroupRescueEligible?: boolean;
  groupSize?: number;
  autoDrop?: AutoDropRule;
  safety: SafetyInfo;
  mapX: number;
  mapY: number;
  publishedAt: string;
  aiReason?: string;
  createdByOwner?: boolean;
}

export interface CustomerOrder {
  id: string;
  listingId: string;
  shopId: string;
  shopName: string;
  itemTitle: string;
  imageUrl: string;
  pickupCode: string;
  pickupWindow: string;
  qty: number;
  unitPriceInr: number;
  subtotalInr: number;
  commissionFeeInr: number;
  commissionPctApplied: number;
  netOwnerPayoutInr: number;
  payoutSettled: boolean;
  ngoDonationInr: number;
  totalInr: number;
  status: OrderStatus;
  createdAt: string;
  customerName: string;
  customerLocation?: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  foodSavedGrams: number;
  co2AvoidedKg: number;
  isSurpriseBag: boolean;
  isGroupRescue?: boolean;
}

export interface ShopRecord {
  id: string;
  name: string;
  category: ShopCategory;
  area: string;
  address: string;
  ownerName: string;
  ownerEmail?: string;
  phone: string;
  openingHours: string;
  closingHours: string;
  fssaiNumber: string;
  fssaiExpiry: string;
  fssaiDocName?: string;
  fssaiDocPreview?: string;
  gstin?: string;
  payoutDestination?: string;
  commissionAgreed?: boolean;
  photos: ShopPhotos;
  photosCompleted: boolean;
  hygieneRating: string;
  pickupSpeedScore: number; // 0-1
  verificationStatus: VerificationStatus;
  submittedAt: string;
  activeListingsCount: number;
  mealsSavedTotal: number;
  gmvInr: number;
  pendingPayoutInr: number;
  settledPayoutInr: number;
}

export interface SafetyReport {
  id: string;
  shopId: string;
  shopName: string;
  issueTitle: string;
  description: string;
  reportedBy: string;
  orderCode: string;
  severity: ReportSeverity;
  status: ReportStatus;
  createdAt: string;
}

export interface GeminiAnalysisResult {
  item_name: string;
  estimated_qty: number;
  original_price_inr: number;
  recommended_discount_pct: number;
  storage_condition: string;
  consume_by_hours: number;
  reason: string;
  source?: 'gemini' | 'demo_fallback';
}

export interface SampleTrayPreset {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  defaultCategory: ShopCategory;
  isCookedMeal?: boolean;
  fallback: GeminiAnalysisResult;
}
