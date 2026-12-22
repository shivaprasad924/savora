import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveView,
  AuthSession,
  CommissionRules,
  CustomerOrder,
  CustomerSession,
  FoodListing,
  Language,
  OrderStatus,
  PaymentMethod,
  SafetyReport,
  ShopCategory,
  ShopPhotos,
  ShopRecord,
} from '../types';
import {
  FOOD_IMAGES,
  INITIAL_LISTINGS,
  INITIAL_ORDERS,
  INITIAL_REPORTS,
  INITIAL_SHOPS,
} from '../data/seedData';
import {
  DEFAULT_COMMISSION_RULES,
  computeCommissionSplit,
  computeFoodImpact,
  computeFreshnessScore,
  computeOrderTotal,
  generatePickupCode,
} from '../utils/savoraLogic';

interface PersistedState {
  listings: FoodListing[];
  orders: CustomerOrder[];
  shops: ShopRecord[];
  reports: SafetyReport[];
  savedIds: string[];
  language: Language;
  activeLocation: string;
  session: AuthSession | null;
  commissionRules: CommissionRules;
}

const STORAGE_KEY = 'savora_full_platform_v2';
const CUSTOMER_SESSION_KEY = 'savora_customer_session';

function loadSavedCustomerSession(): CustomerSession | null {
  try {
    const raw = window.localStorage.getItem(CUSTOMER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CustomerSession>;
    if (typeof parsed.name === 'string' && typeof parsed.phone === 'string' && parsed.phone) {
      return {
        name: parsed.name,
        phone: parsed.phone,
        location:
          typeof parsed.location === 'string' && parsed.location.trim()
            ? parsed.location.trim()
            : 'Alwal, Secunderabad, Telangana',
        signedInAt: parsed.signedInAt || new Date().toISOString(),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function loadInitialState(): PersistedState {
  const savedCustomer = loadSavedCustomerSession();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.listings) && Array.isArray(parsed.orders)) {
        const persistedSession = parsed.session ?? null;
        const resolvedSession: AuthSession | null =
          persistedSession ??
          (savedCustomer
            ? {
                role: 'customer',
                name: savedCustomer.name,
                phone: savedCustomer.phone,
                location: savedCustomer.location,
              }
            : null);

        const resolvedLocation =
          savedCustomer?.location ||
          (typeof parsed.activeLocation === 'string' && parsed.activeLocation
            ? parsed.activeLocation
            : 'Alwal, Secunderabad, Telangana');

        return {
          listings: parsed.listings,
          orders: parsed.orders,
          shops: Array.isArray(parsed.shops) && parsed.shops.length > 0 ? parsed.shops : INITIAL_SHOPS,
          reports: Array.isArray(parsed.reports) ? parsed.reports : INITIAL_REPORTS,
          savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : ['lst-biryani-1', 'lst-2'],
          language: parsed.language === 'te' || parsed.language === 'hi' ? parsed.language : 'en',
          activeLocation: resolvedLocation,
          session: resolvedSession,
          commissionRules: parsed.commissionRules ?? DEFAULT_COMMISSION_RULES,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    listings: INITIAL_LISTINGS,
    orders: INITIAL_ORDERS,
    shops: INITIAL_SHOPS,
    reports: INITIAL_REPORTS,
    savedIds: ['lst-biryani-1', 'lst-2'],
    language: 'en',
    activeLocation: savedCustomer?.location || 'Alwal, Secunderabad, Telangana',
    session: savedCustomer
      ? {
          role: 'customer',
          name: savedCustomer.name,
          phone: savedCustomer.phone,
          location: savedCustomer.location,
        }
      : null,
    commissionRules: DEFAULT_COMMISSION_RULES,
  };
}

export interface RegisterShopInput {
  ownerName: string;
  ownerEmail: string;
  phone: string;
  category: ShopCategory;
  shopName: string;
  address: string;
  openingHours: string;
  closingHours: string;
  fssaiNumber: string;
  fssaiDocName?: string;
  fssaiDocPreview?: string;
  gstin?: string;
  payoutDestination: string;
}

interface SavoraContextValue {
  session: AuthSession | null;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  authModalOpen: boolean;
  authDefaultTab: 'customer' | 'business' | 'admin';
  authBusinessMode: 'login' | 'signup';
  openAuthModal: (tab?: 'customer' | 'business' | 'admin', businessMode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  addSurplusModalOpen: boolean;
  openAddSurplusModal: () => void;
  closeAddSurplusModal: () => void;
  storefrontSetupOpen: boolean;
  openStorefrontSetup: () => void;
  closeStorefrontSetup: () => void;
  locationModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  activeLocation: string;
  setActiveLocation: (loc: string) => void;
  updateCustomerLocation: (loc: string) => void;
  listings: FoodListing[];
  orders: CustomerOrder[];
  shops: ShopRecord[];
  reports: SafetyReport[];
  savedIds: string[];
  suspendedShopIds: Set<string>;
  commissionRules: CommissionRules;
  updateCommissionRules: (rules: CommissionRules) => void;
  currentMerchantShop: ShopRecord | null;
  getShopById: (shopId: string) => ShopRecord | undefined;
  getFreshnessForShop: (shopId: string) => number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;
  loginCustomer: (phone: string, name?: string, location?: string) => void;
  loginExistingBusiness: (shopId: string) => void;
  registerNewShop: (input: RegisterShopInput) => ShopRecord;
  loginAdmin: (email: string) => void;
  signOut: () => void;
  saveShopPhotos: (shopId: string, photos: ShopPhotos) => void;
  toggleSaved: (listingId: string) => void;
  publishListing: (listing: Omit<FoodListing, 'id' | 'publishedAt'>) => FoodListing;
  removeListing: (listingId: string, reason?: string) => void;
  removeShop: (shopId: string) => void;
  createOrder: (params: {
    listingId: string;
    qty: number;
    includeNgoDonation: boolean;
    isGroupRescue?: boolean;
    paymentMethod?: PaymentMethod;
  }) => CustomerOrder | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateShopVerification: (shopId: string, status: 'Approved' | 'Rejected' | 'Suspended') => void;
  markShopPayoutsSettled: (shopId: string) => void;
  resolveReport: (reportId: string, action: 'Dismissed' | 'Shop Suspended') => void;
  resetDemoData: () => void;
}

const SavoraContext = createContext<SavoraContextValue | null>(null);

export function SavoraProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadInitialState(), []);
  const [session, setSession] = useState<AuthSession | null>(initial.session);
  const [activeView, setActiveView] = useState<ActiveView>(
    initial.session?.role === 'business'
      ? 'business'
      : initial.session?.role === 'admin'
        ? 'admin'
        : 'landing'
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'customer' | 'business' | 'admin'>('customer');
  const [authBusinessMode, setAuthBusinessMode] = useState<'login' | 'signup'>('login');
  const [addSurplusModalOpen, setAddSurplusModalOpen] = useState(false);
  const [storefrontSetupOpen, setStorefrontSetupOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [language, setLanguage] = useState<Language>(initial.language);
  const [activeLocation, setActiveLocation] = useState<string>(initial.activeLocation);
  const [listings, setListings] = useState<FoodListing[]>(initial.listings);
  const [orders, setOrders] = useState<CustomerOrder[]>(initial.orders);
  const [shops, setShops] = useState<ShopRecord[]>(initial.shops);
  const [reports, setReports] = useState<SafetyReport[]>(initial.reports);
  const [savedIds, setSavedIds] = useState<string[]>(initial.savedIds);
  const [commissionRules, setCommissionRules] = useState<CommissionRules>(initial.commissionRules);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        listings,
        orders,
        shops,
        reports,
        savedIds,
        language,
        activeLocation,
        session,
        commissionRules,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [listings, orders, shops, reports, savedIds, language, activeLocation, session, commissionRules]);

  const suspendedShopIds = useMemo(() => {
    const set = new Set<string>();
    for (const shop of shops) {
      if (shop.verificationStatus === 'Suspended') {
        set.add(shop.id);
      }
    }
    return set;
  }, [shops]);

  const getShopById = useCallback(
    (shopId: string) => shops.find((s) => s.id === shopId),
    [shops]
  );

  const getFreshnessForShop = useCallback(
    (shopId: string) => {
      const shop = shops.find((s) => s.id === shopId);
      if (!shop) return 8.8;
      const openReports = reports.filter((r) => r.shopId === shopId && r.status === 'Open').length;
      return computeFreshnessScore(shop, openReports);
    },
    [shops, reports]
  );

  const currentMerchantShop = useMemo(() => {
    if (session?.role !== 'business' || !session.shopId) return null;
    return shops.find((s) => s.id === session.shopId) || shops[0] || null;
  }, [session, shops]);

  const openAuthModal = useCallback(
    (tab: 'customer' | 'business' | 'admin' = 'customer', businessMode: 'login' | 'signup' = 'login') => {
      setAuthDefaultTab(tab);
      setAuthBusinessMode(businessMode);
      setAuthModalOpen(true);
    },
    []
  );

  const updateCustomerLocation = useCallback(
    (rawLocation: string) => {
      const cleaned = rawLocation.trim();
      if (!cleaned) return;
      setActiveLocation(cleaned);
      setSession((prev) =>
        prev && prev.role === 'customer' ? { ...prev, location: cleaned } : prev
      );
      try {
        const existing = loadSavedCustomerSession();
        if (existing) {
          window.localStorage.setItem(
            CUSTOMER_SESSION_KEY,
            JSON.stringify({ ...existing, location: cleaned })
          );
        }
      } catch {
        // Ignore storage write errors
      }
      setLocationModalOpen(false);
      showToast(`Location updated to ${cleaned}`);
    },
    [showToast]
  );

  const loginCustomer = useCallback(
    (phone: string, name = 'Ananya Rao', location?: string) => {
      const cleanName = name.trim() || 'Ananya Rao';
      const cleanLocation = (location || activeLocation || 'Alwal, Secunderabad, Telangana').trim();
      const customerRecord: CustomerSession = {
        name: cleanName,
        phone: phone.trim(),
        location: cleanLocation,
        signedInAt: new Date().toISOString(),
      };
      try {
        window.localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(customerRecord));
      } catch {
        // Ignore storage write errors
      }
      setActiveLocation(cleanLocation);
      setSession({
        role: 'customer',
        phone: customerRecord.phone,
        name: customerRecord.name,
        location: customerRecord.location,
      });
      setActiveView('marketplace');
      setAuthModalOpen(false);
      showToast(`Signed in as ${cleanName} — saved on this device`);
    },
    [activeLocation, showToast]
  );

  const loginExistingBusiness = useCallback(
    (shopId: string) => {
      const shop = shops.find((s) => s.id === shopId);
      if (!shop) return;
      setSession({
        role: 'business',
        name: shop.ownerName,
        email: shop.ownerEmail,
        phone: shop.phone,
        shopId: shop.id,
      });
      setActiveView('business');
      setAuthModalOpen(false);
      if (!shop.photosCompleted) {
        setStorefrontSetupOpen(true);
        showToast(`Complete Storefront Setup for ${shop.name}`);
      } else {
        showToast(`Signed in to ${shop.name} Dashboard`);
      }
    },
    [shops, showToast]
  );

  const registerNewShop = useCallback(
    (input: RegisterShopInput): ShopRecord => {
      const newShopId = `shop-${Date.now().toString().slice(-6)}`;
      const newShop: ShopRecord = {
        id: newShopId,
        name: input.shopName.trim(),
        category: input.category,
        area: input.address.split(',')[0]?.trim() || 'Secunderabad',
        address: input.address.trim(),
        ownerName: input.ownerName.trim(),
        ownerEmail: input.ownerEmail.trim(),
        phone: input.phone.trim(),
        openingHours: input.openingHours,
        closingHours: input.closingHours,
        fssaiNumber: input.fssaiNumber.trim(),
        fssaiExpiry: 'Dec 2029',
        fssaiDocName: input.fssaiDocName || 'uploaded_fssai_license.pdf',
        fssaiDocPreview: input.fssaiDocPreview,
        gstin: input.gstin?.trim() || undefined,
        payoutDestination: input.payoutDestination.trim(),
        commissionAgreed: true,
        photos: {
          storefront: FOOD_IMAGES.storefront,
          kitchen: FOOD_IMAGES.kitchenHygiene,
          signatureFood: FOOD_IMAGES.vegBiryani,
        },
        photosCompleted: false,
        hygieneRating: 'Pending Audit',
        pickupSpeedScore: 0.85,
        verificationStatus: 'Pending',
        submittedAt: 'Just now',
        activeListingsCount: 0,
        mealsSavedTotal: 0,
        gmvInr: 0,
        pendingPayoutInr: 0,
        settledPayoutInr: 0,
      };
      setShops((prev) => [newShop, ...prev]);
      setSession({
        role: 'business',
        name: newShop.ownerName,
        email: newShop.ownerEmail,
        phone: newShop.phone,
        shopId: newShop.id,
      });
      setActiveView('business');
      setAuthModalOpen(false);
      // Prompt mandatory post-login Storefront Setup immediately
      setStorefrontSetupOpen(true);
      showToast(`${newShop.name} submitted — Pending Admin Approval`);
      return newShop;
    },
    [showToast]
  );

  const loginAdmin = useCallback(
    (email: string) => {
      setSession({ role: 'admin', name: 'Savora Operations', email });
      setActiveView('admin');
      setAuthModalOpen(false);
      showToast('Signed in as Savora Admin');
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    try {
      window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
    } catch {
      // Ignore storage removal errors
    }
    setSession(null);
    setActiveView('landing');
    setStorefrontSetupOpen(false);
    setAddSurplusModalOpen(false);
    setLocationModalOpen(false);
    showToast('Logged out successfully');
  }, [showToast]);

  const saveShopPhotos = useCallback(
    (shopId: string, photos: ShopPhotos) => {
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === shopId
            ? {
                ...shop,
                photos,
                photosCompleted: true,
              }
            : shop
        )
      );
      setStorefrontSetupOpen(false);
      showToast('Storefront photos saved live to your shop profile');
    },
    [showToast]
  );

  const updateCommissionRules = useCallback(
    (nextRules: CommissionRules) => {
      const sanitized: CommissionRules = {
        commissionPct: Math.min(35, Math.max(0, Number(nextRules.commissionPct) || 0)),
        minFlatFeeInr: Math.min(25, Math.max(0, Number(nextRules.minFlatFeeInr) || 0)),
      };
      setCommissionRules(sanitized);
      showToast(
        `Commission updated: ${sanitized.commissionPct}% (min ₹${sanitized.minFlatFeeInr}/item)`
      );
    },
    [showToast]
  );

  const toggleSaved = useCallback(
    (listingId: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(listingId);
        const next = exists ? prev.filter((id) => id !== listingId) : [...prev, listingId];
        showToast(exists ? 'Removed from Saved' : 'Saved for later pickup');
        return next;
      });
    },
    [showToast]
  );

  const publishListing = useCallback(
    (payload: Omit<FoodListing, 'id' | 'publishedAt'>): FoodListing => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      const newListing: FoodListing = {
        ...payload,
        id: `lst-${Date.now()}`,
        publishedAt: timeStr,
      };
      setListings((prev) => [newListing, ...prev]);
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === payload.shopId
            ? { ...shop, activeListingsCount: shop.activeListingsCount + 1 }
            : shop
        )
      );
      showToast(`Published "${newListing.title}" live to Customer feed`);
      return newListing;
    },
    [showToast]
  );

  const removeListing = useCallback(
    (listingId: string, reason?: string) => {
      const target = listings.find((l) => l.id === listingId);
      if (!target) return;
      setListings((prev) => prev.filter((item) => item.id !== listingId));
      setSavedIds((prev) => prev.filter((id) => id !== listingId));
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === target.shopId
            ? { ...shop, activeListingsCount: Math.max(0, shop.activeListingsCount - 1) }
            : shop
        )
      );
      const reasonSuffix = reason ? ` (${reason})` : '';
      showToast(`Removed "${target.title}" from live marketplace${reasonSuffix}`);
    },
    [listings, showToast]
  );

  const removeShop = useCallback(
    (shopId: string) => {
      const targetShop = shops.find((s) => s.id === shopId);
      if (!targetShop) return;
      setShops((prev) =>
        prev.map((s) =>
          s.id === shopId ? { ...s, verificationStatus: 'Suspended', activeListingsCount: 0 } : s
        )
      );
      setListings((prev) => prev.filter((item) => item.shopId !== shopId));
      setSavedIds((prev) => {
        const shopListingIds = new Set(
          listings.filter((l) => l.shopId === shopId).map((l) => l.id)
        );
        return prev.filter((id) => !shopListingIds.has(id));
      });
      showToast(`${targetShop.name} removed/suspended and its live listings cleared`);
    },
    [shops, listings, showToast]
  );

  const createOrder = useCallback(
    ({
      listingId,
      qty,
      includeNgoDonation,
      isGroupRescue = false,
      paymentMethod = 'UPI',
    }: {
      listingId: string;
      qty: number;
      includeNgoDonation: boolean;
      isGroupRescue?: boolean;
      paymentMethod?: PaymentMethod;
    }): CustomerOrder | null => {
      const target = listings.find((l) => l.id === listingId);
      if (!target || target.qtyLeft <= 0) return null;

      const orderQty = Math.min(Math.max(1, qty), target.qtyLeft);
      const totals = computeOrderTotal(target.discountedPriceInr, orderQty, includeNgoDonation);
      const commission = computeCommissionSplit(totals.subtotal, orderQty, commissionRules);
      const impact = computeFoodImpact(target.weightGrams, orderQty);
      const nowLabel = new Date().toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });

      const order: CustomerOrder = {
        id: `ord-${Date.now().toString().slice(-5)}`,
        listingId: target.id,
        shopId: target.shopId,
        shopName: target.shopName,
        itemTitle: target.title,
        imageUrl: target.imageUrl,
        pickupCode: generatePickupCode(),
        pickupWindow: target.pickupWindow,
        qty: orderQty,
        unitPriceInr: target.discountedPriceInr,
        subtotalInr: totals.subtotal,
        commissionFeeInr: commission.commissionFeeInr,
        commissionPctApplied: commission.effectivePct,
        netOwnerPayoutInr: commission.netOwnerPayoutInr,
        payoutSettled: false,
        ngoDonationInr: totals.donation,
        totalInr: totals.total,
        status: 'Confirmed',
        createdAt: `Today, ${nowLabel}`,
        customerName: session?.role === 'customer' ? session.name : 'Ananya Rao',
        customerLocation:
          (session?.role === 'customer' ? session.location : undefined) || activeLocation,
        paymentMethod,
        paymentStatus: 'Paid',
        foodSavedGrams: impact.foodSavedGrams,
        co2AvoidedKg: impact.co2AvoidedKg,
        isSurpriseBag: target.isSurpriseBag,
        isGroupRescue,
      };

      setOrders((prev) => [order, ...prev]);
      setListings((prev) =>
        prev.map((item) =>
          item.id === listingId ? { ...item, qtyLeft: Math.max(0, item.qtyLeft - orderQty) } : item
        )
      );
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === target.shopId
            ? {
                ...shop,
                mealsSavedTotal: shop.mealsSavedTotal + orderQty,
                gmvInr: shop.gmvInr + totals.subtotal,
                pendingPayoutInr: shop.pendingPayoutInr + commission.netOwnerPayoutInr,
              }
            : shop
        )
      );

      showToast(`Order confirmed — Pickup code ${order.pickupCode}`);
      return order;
    },
    [listings, commissionRules, session, activeLocation, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status,
                paymentStatus: status === 'Cancelled' ? 'Refunded' : order.paymentStatus || 'Paid',
              }
            : order
        )
      );
      showToast(`Order marked as ${status}`);
    },
    [showToast]
  );

  const updateShopVerification = useCallback(
    (shopId: string, status: 'Approved' | 'Rejected' | 'Suspended') => {
      setShops((prev) =>
        prev.map((shop) =>
          shop.id === shopId
            ? {
                ...shop,
                verificationStatus: status,
                hygieneRating:
                  status === 'Approved' && shop.hygieneRating === 'Pending Audit'
                    ? '4.7 / 5'
                    : shop.hygieneRating,
              }
            : shop
        )
      );
      const targetName = shops.find((s) => s.id === shopId)?.name || 'Shop';
      showToast(`${targetName} marked as ${status}`);
    },
    [shops, showToast]
  );

  const markShopPayoutsSettled = useCallback(
    (shopId: string) => {
      const targetShop = shops.find((s) => s.id === shopId);
      if (!targetShop) return;
      const settledAmount = targetShop.pendingPayoutInr;
      setShops((prev) =>
        prev.map((s) =>
          s.id === shopId
            ? {
                ...s,
                settledPayoutInr: s.settledPayoutInr + s.pendingPayoutInr,
                pendingPayoutInr: 0,
              }
            : s
        )
      );
      setOrders((prev) =>
        prev.map((o) => (o.shopId === shopId ? { ...o, payoutSettled: true } : o))
      );
      showToast(`Settled ₹${settledAmount.toLocaleString('en-IN')} payout for ${targetShop.name}`);
    },
    [shops, showToast]
  );

  const resolveReport = useCallback(
    (reportId: string, action: 'Dismissed' | 'Shop Suspended') => {
      const report = reports.find((r) => r.id === reportId);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: action } : r))
      );
      if (action === 'Shop Suspended' && report) {
        setShops((prev) =>
          prev.map((s) =>
            s.id === report.shopId ? { ...s, verificationStatus: 'Suspended' } : s
          )
        );
        showToast(`${report.shopName} suspended from Marketplace`);
      } else {
        showToast('Safety report dismissed');
      }
    },
    [reports, showToast]
  );

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
    setListings(INITIAL_LISTINGS);
    setOrders(INITIAL_ORDERS);
    setShops(INITIAL_SHOPS);
    setReports(INITIAL_REPORTS);
    setSavedIds(['lst-biryani-1', 'lst-2']);
    setLanguage('en');
    setActiveLocation('Alwal, Secunderabad, Telangana');
    setSession(null);
    setActiveView('marketplace');
    setCommissionRules(DEFAULT_COMMISSION_RULES);
    showToast('Platform data restored');
  }, [showToast]);

  const value = useMemo<SavoraContextValue>(
    () => ({
      session,
      activeView,
      setActiveView,
      authModalOpen,
      authDefaultTab,
      authBusinessMode,
      openAuthModal,
      closeAuthModal: () => setAuthModalOpen(false),
      addSurplusModalOpen,
      openAddSurplusModal: () => setAddSurplusModalOpen(true),
      closeAddSurplusModal: () => setAddSurplusModalOpen(false),
      storefrontSetupOpen,
      openStorefrontSetup: () => setStorefrontSetupOpen(true),
      closeStorefrontSetup: () => setStorefrontSetupOpen(false),
      locationModalOpen,
      openLocationModal: () => setLocationModalOpen(true),
      closeLocationModal: () => setLocationModalOpen(false),
      language,
      setLanguage,
      activeLocation,
      setActiveLocation,
      updateCustomerLocation,
      listings,
      orders,
      shops,
      reports,
      savedIds,
      suspendedShopIds,
      commissionRules,
      updateCommissionRules,
      currentMerchantShop,
      getShopById,
      getFreshnessForShop,
      toastMessage,
      showToast,
      clearToast: () => setToastMessage(null),
      loginCustomer,
      loginExistingBusiness,
      registerNewShop,
      loginAdmin,
      signOut,
      saveShopPhotos,
      toggleSaved,
      publishListing,
      removeListing,
      removeShop,
      createOrder,
      updateOrderStatus,
      updateShopVerification,
      markShopPayoutsSettled,
      resolveReport,
      resetDemoData,
    }),
    [
      session,
      activeView,
      authModalOpen,
      authDefaultTab,
      authBusinessMode,
      openAuthModal,
      addSurplusModalOpen,
      storefrontSetupOpen,
      locationModalOpen,
      language,
      activeLocation,
      updateCustomerLocation,
      listings,
      orders,
      shops,
      reports,
      savedIds,
      suspendedShopIds,
      commissionRules,
      updateCommissionRules,
      currentMerchantShop,
      getShopById,
      getFreshnessForShop,
      toastMessage,
      showToast,
      loginCustomer,
      loginExistingBusiness,
      registerNewShop,
      loginAdmin,
      signOut,
      saveShopPhotos,
      toggleSaved,
      publishListing,
      removeListing,
      removeShop,
      createOrder,
      updateOrderStatus,
      updateShopVerification,
      markShopPayoutsSettled,
      resolveReport,
      resetDemoData,
    ]
  );

  return <SavoraContext.Provider value={value}>{children}</SavoraContext.Provider>;
}

export function useSavora() {
  const ctx = useContext(SavoraContext);
  if (!ctx) throw new Error('useSavora must be used inside SavoraProvider');
  return ctx;
}
