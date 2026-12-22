import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default(''),
  role: text('role').notNull().default('customer'), // customer | business | admin
  phone: text('phone'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const commissionSettings = pgTable('commission_settings', {
  id: serial('id').primaryKey(),
  commissionPct: integer('commission_pct').notNull().default(15),
  minFlatFeeInr: integer('min_flat_fee_inr').notNull().default(3),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const shops = pgTable('shops', {
  id: text('id').primaryKey(),
  ownerUid: text('owner_uid'),
  name: text('name').notNull(),
  category: text('category').notNull(),
  area: text('area').notNull(),
  address: text('address').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerEmail: text('owner_email'),
  phone: text('phone').notNull(),
  openingHours: text('opening_hours').notNull(),
  closingHours: text('closing_hours').notNull(),
  fssaiNumber: text('fssai_number').notNull(),
  fssaiExpiry: text('fssai_expiry').notNull(),
  fssaiDocName: text('fssai_doc_name'),
  gstin: text('gstin'),
  payoutDestination: text('payout_destination'),
  commissionAgreed: boolean('commission_agreed').notNull().default(true),
  photos: jsonb('photos').$type<{
    storefront: string;
    kitchen: string;
    signatureFood: string;
  }>().notNull(),
  photosCompleted: boolean('photos_completed').notNull().default(false),
  hygieneRating: text('hygiene_rating').notNull().default('Pending Audit'),
  pickupSpeedScore: doublePrecision('pickup_speed_score').notNull().default(0.85),
  verificationStatus: text('verification_status').notNull().default('Pending'),
  lat: doublePrecision('lat'),
  lng: doublePrecision('lng'),
  submittedAt: text('submitted_at').notNull(),
  activeListingsCount: integer('active_listings_count').notNull().default(0),
  mealsSavedTotal: integer('meals_saved_total').notNull().default(0),
  gmvInr: integer('gmv_inr').notNull().default(0),
  pendingPayoutInr: integer('pending_payout_inr').notNull().default(0),
  settledPayoutInr: integer('settled_payout_inr').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const foodListings = pgTable('food_listings', {
  id: text('id').primaryKey(),
  shopId: text('shop_id')
    .notNull()
    .references(() => shops.id, { onDelete: 'cascade' }),
  shopName: text('shop_name').notNull(),
  shopCategory: text('shop_category').notNull(),
  foodTag: text('food_tag').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  distanceKm: doublePrecision('distance_km').notNull().default(0.8),
  pickupWindow: text('pickup_window').notNull(),
  closingSoon: boolean('closing_soon').notNull().default(false),
  originalPriceInr: integer('original_price_inr').notNull(),
  discountedPriceInr: integer('discounted_price_inr').notNull(),
  discountPct: integer('discount_pct').notNull(),
  qtyLeft: integer('qty_left').notNull(),
  qtyInitial: integer('qty_initial').notNull(),
  weightGrams: integer('weight_grams').notNull(),
  isSurpriseBag: boolean('is_surprise_bag').notNull().default(false),
  isGroupRescueEligible: boolean('is_group_rescue_eligible').notNull().default(false),
  groupSize: integer('group_size'),
  autoDrop: jsonb('auto_drop').$type<{
    enabled: boolean;
    initialDiscountPct: number;
    initialTimeLabel: string;
    finalDiscountPct: number;
    finalTimeLabel: string;
    minutesRemaining: number;
  } | null>(),
  safety: jsonb('safety').$type<{
    madeAt: string;
    storage: string;
    consumeBy: string;
    fssaiLicense: string;
    veg: boolean;
    isCookedMeal?: boolean;
  }>().notNull(),
  mapX: doublePrecision('map_x').notNull().default(50),
  mapY: doublePrecision('map_y').notNull().default(50),
  lat: doublePrecision('lat'),
  lng: doublePrecision('lng'),
  publishedAt: text('published_at').notNull(),
  aiReason: text('ai_reason'),
  createdByOwner: boolean('created_by_owner').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  userUid: text('user_uid'),
  listingId: text('listing_id')
    .notNull()
    .references(() => foodListings.id, { onDelete: 'cascade' }),
  shopId: text('shop_id')
    .notNull()
    .references(() => shops.id, { onDelete: 'cascade' }),
  shopName: text('shop_name').notNull(),
  itemTitle: text('item_title').notNull(),
  imageUrl: text('image_url').notNull(),
  pickupCode: text('pickup_code').notNull(),
  pickupWindow: text('pickup_window').notNull(),
  qty: integer('qty').notNull(),
  unitPriceInr: integer('unit_price_inr').notNull(),
  subtotalInr: integer('subtotal_inr').notNull(),
  commissionFeeInr: integer('commission_fee_inr').notNull(),
  commissionPctApplied: integer('commission_pct_applied').notNull(),
  netOwnerPayoutInr: integer('net_owner_payout_inr').notNull(),
  payoutSettled: boolean('payout_settled').notNull().default(false),
  ngoDonationInr: integer('ngo_donation_inr').notNull().default(0),
  totalInr: integer('total_inr').notNull(),
  status: text('status').notNull().default('Confirmed'),
  customerName: text('customer_name').notNull(),
  foodSavedGrams: integer('food_saved_grams').notNull(),
  co2AvoidedKg: doublePrecision('co2_avoided_kg').notNull(),
  isSurpriseBag: boolean('is_surprise_bag').notNull().default(false),
  isGroupRescue: boolean('is_group_rescue').notNull().default(false),
  createdAtLabel: text('created_at_label').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const safetyReports = pgTable('safety_reports', {
  id: text('id').primaryKey(),
  shopId: text('shop_id')
    .notNull()
    .references(() => shops.id, { onDelete: 'cascade' }),
  shopName: text('shop_name').notNull(),
  issueTitle: text('issue_title').notNull(),
  description: text('description').notNull(),
  reportedBy: text('reported_by').notNull(),
  orderCode: text('order_code').notNull(),
  severity: text('severity').notNull().default('Medium'),
  status: text('status').notNull().default('Open'),
  createdAtLabel: text('created_at_label').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const savedListings = pgTable('saved_listings', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  listingId: text('listing_id')
    .notNull()
    .references(() => foodListings.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const shopsRelations = relations(shops, ({ many }) => ({
  listings: many(foodListings),
  orders: many(orders),
  reports: many(safetyReports),
}));

export const foodListingsRelations = relations(foodListings, ({ one }) => ({
  shop: one(shops, {
    fields: [foodListings.shopId],
    references: [shops.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  shop: one(shops, {
    fields: [orders.shopId],
    references: [shops.id],
  }),
  listing: one(foodListings, {
    fields: [orders.listingId],
    references: [foodListings.id],
  }),
}));
