import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  IndianRupee,
  LayoutDashboard,
  MapPin,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { FoodListing, ShopRecord } from '../../types';
import { buildGoogleMapsSearchUrl, computeOrdersLedgerSummary } from '../../utils/savoraLogic';
import { FoodImage } from '../FoodImage';

type AdminTab = 'overview' | 'listings' | 'ledger' | 'verification' | 'revenue' | 'reports' | 'impact';

const REMOVAL_REASONS = ['Expired', 'Safety Issue', 'Duplicate', 'Pricing Error', 'Other'];

export function AdminPanel() {
  const {
    session,
    shops,
    listings,
    orders,
    reports,
    commissionRules,
    updateCommissionRules,
    updateShopVerification,
    removeListing,
    removeShop,
    markShopPayoutsSettled,
    resolveReport,
    openAuthModal,
  } = useSavora();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [previewShop, setPreviewShop] = useState<ShopRecord | null>(null);
  const [pendingRemoveListing, setPendingRemoveListing] = useState<FoodListing | null>(null);
  const [removalReason, setRemovalReason] = useState<string>(REMOVAL_REASONS[0]);

  const [pctInput, setPctInput] = useState(String(commissionRules.commissionPct));
  const [minFeeInput, setMinFeeInput] = useState(String(commissionRules.minFlatFeeInr));

  const ledger = useMemo(() => computeOrdersLedgerSummary(orders), [orders]);

  const metrics = useMemo(() => {
    const totalGmv = shops.reduce((sum, s) => sum + s.gmvInr, 0);
    const totalOrderGmv = orders.reduce((sum, o) => sum + o.subtotalInr, 0);
    const totalOrderCommissions = orders.reduce((sum, o) => sum + o.commissionFeeInr, 0);
    const estimatedTotalCommission = Math.round(
      ((totalGmv - totalOrderGmv) * commissionRules.commissionPct) / 100 + totalOrderCommissions
    );
    const avgCommissionPerOrder =
      orders.length > 0 ? Math.round(totalOrderCommissions / orders.length) : 0;
    const pendingOwnerPayouts = shops.reduce((sum, s) => sum + s.pendingPayoutInr, 0);
    const pendingVerifications = shops.filter((s) => s.verificationStatus === 'Pending').length;
    const openReports = reports.filter((r) => r.status === 'Open').length;
    const totalMealsSaved = shops.reduce((sum, s) => sum + s.mealsSavedTotal, 0);

    return {
      totalGmv,
      estimatedTotalCommission,
      avgCommissionPerOrder,
      pendingOwnerPayouts,
      pendingVerifications,
      openReports,
      totalMealsSaved,
    };
  }, [shops, orders, reports, commissionRules]);

  if (!session || session.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF2EE] text-[#1B4332]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#141715]">Admin Operations Panel</h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Restricted access for verifying FSSAI documents, auditing storefront photos, adjusting
            commission rules, and settling weekly partner payouts.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('admin')}
            className="mt-5 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143326]"
          >
            Sign In as Admin
          </button>
        </div>
      </div>
    );
  }

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    updateCommissionRules({
      commissionPct: Number(pctInput),
      minFlatFeeInr: Number(minFeeInput),
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#141715]">Savora Admin Operations</h1>
          <p className="text-xs text-[#6B7280]">
            Secunderabad Pilot · Commission rate:{' '}
            <span className="tabular-nums font-bold text-[#1B4332]">
              {commissionRules.commissionPct}% (min ₹{commissionRules.minFlatFeeInr}/item)
            </span>
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto no-scrollbar border-b border-[#E5E7EB] pb-2">
        {[
          { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
          {
            id: 'ledger' as const,
            label: `Orders & Payments (${ledger.totalOrders})`,
            icon: Receipt,
          },
          {
            id: 'listings' as const,
            label: `Manage Market Listings (${listings.length})`,
            icon: Trash2,
          },
          {
            id: 'verification' as const,
            label: `Shop Verification (${metrics.pendingVerifications})`,
            icon: Store,
          },
          { id: 'revenue' as const, label: 'Revenue & Commissions', icon: Wallet },
          {
            id: 'reports' as const,
            label: `Safety Reports (${metrics.openReports})`,
            icon: ShieldAlert,
          },
          { id: 'impact' as const, label: 'Impact', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#1B4332] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#141715]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Total Platform GMV
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                ₹{metrics.totalGmv.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">{shops.length} partner outlets</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Commission Earned
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#1B4332]">
                ₹{metrics.estimatedTotalCommission.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Active rule: {commissionRules.commissionPct}% / ₹{commissionRules.minFlatFeeInr} min
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Pending Verifications
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#D96B27]">
                {metrics.pendingVerifications}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">FSSAI docs &amp; photos queued</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Open Safety Reports
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                {metrics.openReports}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">Requires ops triage</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <h2 className="text-sm font-bold text-[#141715]">Quick Ops Queue</h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Review newly submitted restaurants and settle pending weekly payouts.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('verification')}
                  className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
                >
                  Open Verification Queue ({metrics.pendingVerifications})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ledger')}
                  className="rounded-lg bg-[#D96B27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BE581A]"
                >
                  Orders &amp; Payments ({ledger.totalOrders})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('listings')}
                  className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#141715]"
                >
                  Manage Listings ({listings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('revenue')}
                  className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#141715]"
                >
                  Commissions &amp; Payouts
                </button>
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <h2 className="text-sm font-bold text-[#141715]">Total Payments Received</h2>
              <p className="tabular-nums mt-2 text-3xl font-bold text-[#1B4332]">
                ₹{ledger.totalPaymentsReceivedInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {ledger.paidOrdersCount} paid orders · ₹{ledger.payableShopPayoutInr.toLocaleString('en-IN')} payable to shops
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TOTAL ORDERS & PAYMENTS LEDGER */}
      {activeTab === 'ledger' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Total Orders
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                {ledger.totalOrders}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {ledger.paidOrdersCount} paid
                {ledger.refundedOrdersCount > 0 ? ` · ${ledger.refundedOrdersCount} refunded` : ''}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Total Payments Received
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#1B4332]">
                ₹{ledger.totalPaymentsReceivedInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Includes ₹{ledger.totalNgoDonationsInr.toLocaleString('en-IN')} NGO donations
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Total Commission Earned
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                ₹{ledger.totalCommissionEarnedInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Rule: {commissionRules.commissionPct}% / min ₹{commissionRules.minFlatFeeInr}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Paid / Payable to Shops
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#D96B27]">
                ₹{ledger.totalShopPayoutInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                ₹{ledger.settledShopPayoutInr.toLocaleString('en-IN')} settled · ₹{ledger.payableShopPayoutInr.toLocaleString('en-IN')} pending
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#141715]">Total Orders &amp; Payments Ledger</h2>
              <span className="text-xs text-[#6B7280]">
                Live synced from customer checkout · Click map pin for customer location
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-3">Order ID &amp; Time</th>
                    <th className="px-4 py-3">Customer &amp; Location</th>
                    <th className="px-4 py-3">Shop &amp; Item</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-right">Total Paid</th>
                    <th className="px-4 py-3 text-right">Commission</th>
                    <th className="px-4 py-3 text-right">Shop Payout</th>
                    <th className="px-4 py-3">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-[#6B7280]">
                        No orders placed yet.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const paymentStatus =
                        order.paymentStatus || (order.status === 'Cancelled' ? 'Refunded' : 'Paid');
                      const paymentMethod = order.paymentMethod || 'UPI';
                      const customerLoc = order.customerLocation || 'Secunderabad, Telangana';
                      const customerMapUrl = buildGoogleMapsSearchUrl(customerLoc);
                      const shop = shops.find((s) => s.id === order.shopId);
                      const shopMapUrl = buildGoogleMapsSearchUrl(
                        shop?.address || `${order.shopName}, Secunderabad, Telangana`
                      );

                      return (
                        <tr key={order.id} className="hover:bg-[#FAF9F6]">
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-mono font-bold text-[#141715]">{order.id}</div>
                            <div className="text-[11px] text-[#6B7280] mt-0.5">{order.createdAt}</div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-semibold text-[#141715]">{order.customerName}</div>
                            <a
                              href={customerMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Open ${customerLoc} in Google Maps`}
                              className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#1B4332] hover:underline"
                            >
                              <MapPin className="h-3 w-3 text-[#D96B27] shrink-0" />
                              <span className="truncate max-w-[180px]">{customerLoc}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            </a>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <a
                              href={shopMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#1B4332] hover:underline inline-flex items-center gap-1"
                            >
                              {order.shopName}
                              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            </a>
                            <div className="text-[11px] text-[#4B5563] mt-0.5">
                              {order.itemTitle} × {order.qty}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-semibold text-[#141715]">{paymentMethod}</div>
                            <span
                              className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                paymentStatus === 'Paid'
                                  ? 'bg-[#EBF2EE] text-[#1B4332]'
                                  : 'bg-[#FEE2E2] text-[#991B1B]'
                              }`}
                            >
                              {paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 align-top text-right tabular-nums">
                            <div className="font-bold text-[#141715]">₹{order.totalInr}</div>
                            {order.ngoDonationInr > 0 && (
                              <div className="text-[10px] text-[#D96B27]">
                                +₹{order.ngoDonationInr} NGO
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 align-top text-right tabular-nums font-semibold text-[#1B4332]">
                            ₹{order.commissionFeeInr}
                          </td>
                          <td className="px-4 py-3.5 align-top text-right tabular-nums">
                            <div className="font-semibold text-[#141715]">
                              ₹{order.netOwnerPayoutInr}
                            </div>
                            <div className="text-[10px] text-[#6B7280]">
                              {order.payoutSettled ? 'Settled' : 'Payable'}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <span
                              className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                                order.status === 'Collected'
                                  ? 'bg-[#EBF2EE] text-[#1B4332]'
                                  : order.status === 'Cancelled'
                                    ? 'bg-[#FEE2E2] text-[#991B1B]'
                                    : order.status === 'Ready'
                                      ? 'bg-[#FEF3C7] text-[#92400E]'
                                      : 'bg-[#F3F4F6] text-[#374151]'
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE MARKET LISTINGS & SHOPS */}
      {activeTab === 'listings' && (
        <div className="space-y-6">
          {/* Live Food Listings */}
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#141715]">
                  Live Market Listings ({listings.length})
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Removing a listing immediately clears it from the Customer feed and updates the shop dashboard.
                </p>
              </div>
            </div>

            {listings.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6B7280]">
                No live surplus food listings on the marketplace right now.
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {listings.map((item) => {
                  const shop = shops.find((s) => s.id === item.shopId);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAF9F6]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-12 w-14 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#EFECE5]">
                          {item.id !== 'lst-combo-1' && (
                            <FoodImage src={item.imageUrl} alt={item.title} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#141715] truncate">
                            {item.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#6B7280]">
                            <span className="font-medium text-[#1B4332]">{item.shopName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-semibold text-[#141715]">
                              ₹{item.discountedPriceInr}
                            </span>
                            <span className="line-through tabular-nums">₹{item.originalPriceInr}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.qtyLeft} left</span>
                            {shop?.verificationStatus === 'Suspended' && (
                              <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-[10px] font-bold text-[#991B1B]">
                                Shop Suspended
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={buildGoogleMapsSearchUrl(
                            shop?.address || `${item.shopName}, Secunderabad, Telangana`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#ECF3EF]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Maps
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setRemovalReason(REMOVAL_REASONS[0]);
                            setPendingRemoveListing(item);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#FCA5A5] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove Listing
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* All Marketplace Shops */}
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-5 py-3.5">
              <h2 className="text-sm font-bold text-[#141715]">
                Marketplace Shops ({shops.length})
              </h2>
              <p className="text-xs text-[#6B7280]">
                Suspending/removing a shop clears all of its active items from the live Customer feed.
              </p>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {shops.map((shop) => {
                const liveCount = listings.filter((l) => l.shopId === shop.id).length;
                return (
                  <div
                    key={shop.id}
                    className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAF9F6]"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#141715]">{shop.name}</span>
                        <span className="rounded border border-[#E5E7EB] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#4B5563]">
                          {shop.category}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            shop.verificationStatus === 'Approved'
                              ? 'bg-[#EBF2EE] text-[#1B4332]'
                              : shop.verificationStatus === 'Suspended' ||
                                  shop.verificationStatus === 'Rejected'
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {shop.verificationStatus}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280]">
                        {shop.address} · <strong className="text-[#141715] tabular-nums">{liveCount}</strong> live listings
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={buildGoogleMapsSearchUrl(shop.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#ECF3EF]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Maps
                      </a>
                      {shop.verificationStatus === 'Suspended' ? (
                        <button
                          type="button"
                          onClick={() => updateShopVerification(shop.id, 'Approved')}
                          className="rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#143326] cursor-pointer"
                        >
                          Reinstate Shop
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => removeShop(shop.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#FCA5A5] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove / Suspend Shop
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SHOP VERIFICATION QUEUE */}
      {activeTab === 'verification' && (
        <div className="space-y-4">
          {[...shops]
            .sort((a, b) => {
              const rank = (status: ShopRecord['verificationStatus']) =>
                status === 'Pending' ? 0 : status === 'Suspended' ? 1 : status === 'Rejected' ? 2 : 3;
              return rank(a.verificationStatus) - rank(b.verificationStatus);
            })
            .map((shop) => (
            <div
              key={shop.id}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#141715]">{shop.name}</h3>
                    <span className="rounded-md border border-[#E5E7EB] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-semibold text-[#4B5563]">
                      {shop.category}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        shop.verificationStatus === 'Approved'
                          ? 'bg-[#EBF2EE] text-[#1B4332]'
                          : shop.verificationStatus === 'Suspended' ||
                              shop.verificationStatus === 'Rejected'
                            ? 'bg-[#FEE2E2] text-[#991B1B]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {shop.verificationStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563]">
                    {shop.ownerName} · {shop.phone} · {shop.address}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 rounded bg-[#FAF9F6] border border-[#E5E7EB] px-2 py-1 font-mono text-[11px] text-[#141715]">
                      <FileText className="h-3 w-3 text-[#1B4332]" />
                      FSSAI: {shop.fssaiNumber}
                    </span>
                    <span className="text-[#6B7280]">
                      Photos: {shop.photosCompleted ? '3/3 Uploaded' : 'Pending Upload'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewShop(shop)}
                      className="inline-flex items-center gap-1 font-semibold text-[#1B4332] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview License &amp; Photos
                    </button>
                  </div>
                </div>

                {/* 3 Shop Photo Thumbnails */}
                <div className="flex items-center gap-2">
                  {[
                    { key: 'storefront', url: shop.photos.storefront },
                    { key: 'kitchen', url: shop.photos.kitchen },
                    { key: 'signatureFood', url: shop.photos.signatureFood },
                  ].map((photo, idx) => (
                    <button
                      key={photo.key}
                      type="button"
                      onClick={() => setPreviewShop(shop)}
                      className="h-12 w-16 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F6] hover:border-[#1B4332]"
                      title="Preview shop trust photos"
                    >
                      <FoodImage src={photo.url} alt={`${shop.name} photo ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>

                {/* Approve / Reject Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {shop.verificationStatus !== 'Approved' && (
                    <button
                      type="button"
                      onClick={() => updateShopVerification(shop.id, 'Approved')}
                      className="rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#143326]"
                    >
                      {shop.verificationStatus === 'Suspended' ? 'Reinstate Shop' : 'Approve'}
                    </button>
                  )}
                  {shop.verificationStatus === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => updateShopVerification(shop.id, 'Rejected')}
                      className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                    >
                      Reject
                    </button>
                  )}
                  {shop.verificationStatus === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => updateShopVerification(shop.id, 'Suspended')}
                      className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REVENUE & COMMISSIONS TAB */}
      {activeTab === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <IndianRupee className="h-3.5 w-3.5" />
                Total GMV
              </div>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                ₹{metrics.totalGmv.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Total Commission Earned
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#1B4332]">
                ₹{metrics.estimatedTotalCommission.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Avg. Commission / Order
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                ₹{metrics.avgCommissionPerOrder}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Pending Owner Payouts
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#D96B27]">
                ₹{metrics.pendingOwnerPayouts.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Editable Commission Rules */}
          <form
            onSubmit={handleSaveRules}
            className="rounded-xl border border-[#1B4332]/25 bg-[#EBF2EE] p-5"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-[#1B4332]">Editable Commission Rules</h2>
                <p className="text-xs text-[#374151]">
                  Updates apply live across Business Dashboard previews, new listings, and checkout
                  order splits.
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label htmlFor="admin-commission-rate" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
                    Default Rate (%)
                  </label>
                  <input
                    id="admin-commission-rate"
                    name="commissionPct"
                    type="number"
                    min={0}
                    max={35}
                    value={pctInput}
                    onChange={(e) => setPctInput(e.target.value)}
                    className="tabular-nums w-24 rounded-lg border border-[#D4E2DA] bg-white px-3 py-2 text-sm font-bold text-[#141715]"
                  />
                </div>
                <div>
                  <label htmlFor="admin-min-flat-fee" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
                    Min Flat Fee (₹/item)
                  </label>
                  <input
                    id="admin-min-flat-fee"
                    name="minFlatFeeInr"
                    type="number"
                    min={0}
                    max={25}
                    value={minFeeInput}
                    onChange={(e) => setMinFeeInput(e.target.value)}
                    className="tabular-nums w-24 rounded-lg border border-[#D4E2DA] bg-white px-3 py-2 text-sm font-bold text-[#141715]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326]"
                >
                  Save Rules Live
                </button>
              </div>
            </div>
          </form>

          {/* Per-Shop Payout Settlement Table */}
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-5 py-3.5">
              <h2 className="text-sm font-bold text-[#141715]">Weekly Partner Settlements</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-5 py-3">Partner Outlet</th>
                    <th className="px-4 py-3">UPI / Bank</th>
                    <th className="px-4 py-3">GMV</th>
                    <th className="px-4 py-3">Settled</th>
                    <th className="px-4 py-3">Pending Payout</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {shops.map((shop) => (
                    <tr key={shop.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#141715]">{shop.name}</div>
                        <div className="text-[11px] text-[#6B7280]">{shop.category}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-[#374151]">
                        {shop.payoutDestination || '—'}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums font-semibold text-[#141715]">
                        ₹{shop.gmvInr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#6B7280]">
                        ₹{shop.settledPayoutInr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums font-bold text-[#D96B27]">
                        ₹{shop.pendingPayoutInr.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {shop.pendingPayoutInr > 0 ? (
                          <button
                            type="button"
                            onClick={() => markShopPayoutsSettled(shop.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#143326]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Payouts Settled
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#1B4332]">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SAFETY REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        report.severity === 'High'
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      <AlertTriangle className="h-3 w-3" />
                      {report.severity}
                    </span>
                    <span className="text-xs font-bold text-[#141715]">{report.shopName}</span>
                    <span className="text-xs text-[#6B7280]">· Order #{report.orderCode}</span>
                    <span className="rounded bg-[#FAF9F6] border border-[#E5E7EB] px-2 py-0.5 text-[11px] font-semibold text-[#374151]">
                      {report.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#141715]">{report.issueTitle}</h3>
                  <p className="text-xs text-[#4B5563]">{report.description}</p>
                  <p className="text-[11px] text-[#6B7280]">
                    Reported by {report.reportedBy} · {report.createdAt}
                  </p>
                </div>

                {report.status === 'Open' && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => resolveReport(report.id, 'Shop Suspended')}
                      className="rounded-lg bg-[#991B1B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                    >
                      Suspend Shop
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(report.id, 'Dismissed')}
                      className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] hover:bg-[#FAF9F6]"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* IMPACT */}
      {activeTab === 'impact' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              Total Meals Saved
            </p>
            <p className="tabular-nums mt-2 text-3xl font-bold text-[#1B4332]">
              {metrics.totalMealsSaved.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Rescued across Secunderabad</p>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              Est. Food Weight Saved
            </p>
            <p className="tabular-nums mt-2 text-3xl font-bold text-[#141715]">
              {Math.round(metrics.totalMealsSaved * 0.34).toLocaleString('en-IN')} kg
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Avg 340g per rescued item/box</p>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              CO₂ Emissions Avoided
            </p>
            <p className="tabular-nums mt-2 text-3xl font-bold text-[#D96B27]">
              {Math.round(metrics.totalMealsSaved * 0.34 * 2.4).toLocaleString('en-IN')} kg
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Using 2.4 kg CO₂e per kg food saved</p>
          </div>
        </div>
      )}

      {/* FSSAI & Storefront Photo Preview Modal */}
      {previewShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FAF9F6] px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-[#141715]">{previewShop.name}</h3>
                <p className="text-xs text-[#6B7280]">
                  FSSAI Verification &amp; Storefront Hygiene Photos
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewShop(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">14-Digit FSSAI Number</span>
                  <span className="font-mono font-bold text-[#1B4332]">
                    {previewShop.fssaiNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">License Document</span>
                  <span className="font-semibold text-[#141715]">
                    {previewShop.fssaiDocName || 'fssai_certificate.pdf'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Opening / Closing Hours</span>
                  <span className="font-semibold text-[#141715]">
                    {previewShop.openingHours} – {previewShop.closingHours}
                  </span>
                </div>
                {previewShop.gstin && (
                  <div className="flex justify-between">
                    <span className="text-[#6B7280]">GSTIN</span>
                    <span className="font-mono font-semibold text-[#141715]">
                      {previewShop.gstin}
                    </span>
                  </div>
                )}
              </div>

              {previewShop.fssaiDocPreview && (
                <div>
                  <p className="mb-1.5 text-xs font-bold text-[#374151]">Uploaded FSSAI Document</p>
                  <img
                    src={previewShop.fssaiDocPreview}
                    alt="Uploaded FSSAI License"
                    className="max-h-40 rounded-lg border border-[#E5E7EB] object-contain"
                  />
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-bold text-[#374151]">
                  Submitted Storefront Trust Photos (3)
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Storefront', url: previewShop.photos.storefront },
                    { label: 'Kitchen / Hygiene', url: previewShop.photos.kitchen },
                    { label: 'Signature Food', url: previewShop.photos.signatureFood },
                  ].map((p) => (
                    <div key={p.label} className="overflow-hidden rounded-lg border border-[#E5E7EB]">
                      <FoodImage
                        src={p.url}
                        alt={p.label}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="px-2 py-1 text-[11px] font-semibold text-[#374151]">
                        {p.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E5E7EB] bg-[#FAF9F6] px-5 py-3">
              <button
                type="button"
                onClick={() => setPreviewShop(null)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#374151]"
              >
                Close
              </button>
              {previewShop.verificationStatus !== 'Approved' && (
                <button
                  type="button"
                  onClick={() => {
                    updateShopVerification(previewShop.id, 'Approved');
                    setPreviewShop(null);
                  }}
                  className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white"
                >
                  Approve Shop
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Remove Listing Modal */}
      {pendingRemoveListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPendingRemoveListing(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm remove listing"
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FAF9F6] px-5 py-3.5">
              <h3 className="text-sm font-bold text-[#141715]">Remove Listing from Marketplace</h3>
              <button
                type="button"
                onClick={() => setPendingRemoveListing(null)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Are you sure you want to remove{' '}
                <strong className="text-[#141715]">{pendingRemoveListing.title}</strong> from{' '}
                <strong className="text-[#1B4332]">{pendingRemoveListing.shopName}</strong>? It will
                disappear from the live Customer feed immediately.
              </p>
              <div>
                <label
                  htmlFor="remove-reason-select"
                  className="block text-xs font-semibold text-[#141715] mb-1"
                >
                  Reason (optional)
                </label>
                <select
                  id="remove-reason-select"
                  value={removalReason}
                  onChange={(e) => setRemovalReason(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm focus:border-[#1B4332] focus:outline-none"
                >
                  {REMOVAL_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setPendingRemoveListing(null)}
                  className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#374151] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeListing(pendingRemoveListing.id, removalReason);
                    setPendingRemoveListing(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Confirm Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
