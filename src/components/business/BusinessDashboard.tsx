import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  PackageCheck,
  Plus,
  ShieldCheck,
  Store,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { SURPLUS_INSIGHTS } from '../../data/seedData';
import { computeMerchantFinancials } from '../../utils/savoraLogic';
import { FoodImage } from '../FoodImage';

type MerchantTab = 'overview' | 'orders' | 'payouts' | 'listings';

export function BusinessDashboard() {
  const {
    session,
    currentMerchantShop,
    listings,
    orders,
    commissionRules,
    getFreshnessForShop,
    openAuthModal,
    openAddSurplusModal,
    openStorefrontSetup,
    updateOrderStatus,
  } = useSavora();

  const [tab, setTab] = useState<MerchantTab>('overview');

  const shop = currentMerchantShop;

  const shopListings = useMemo(
    () => (shop ? listings.filter((l) => l.shopId === shop.id) : []),
    [listings, shop]
  );

  const shopOrders = useMemo(
    () => (shop ? orders.filter((o) => o.shopId === shop.id) : []),
    [orders, shop]
  );

  const financials = useMemo(
    () =>
      shop
        ? computeMerchantFinancials(orders, shopListings, shop.id)
        : {
            foodSavedKg: 0,
            grossSalesInr: 0,
            commissionDeductedInr: 0,
            netPayoutInr: 0,
            pendingSettlementInr: 0,
            sellThroughRatePct: 0,
            pendingCount: 0,
            collectedCount: 0,
          },
    [orders, shopListings, shop]
  );

  if (!session || session.role !== 'business' || !shop) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF2EE] text-[#1B4332]">
            <Store className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#141715]">My Shop Dashboard</h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Sign in as a Restaurant or Bakery partner to manage surplus listings, snap trays with AI,
            track pickup codes, and monitor weekly payouts.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('business')}
            className="mt-5 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143326]"
          >
            Sign In as Restaurant / Bakery
          </button>
        </div>
      </div>
    );
  }

  const freshnessScore = getFreshnessForShop(shop.id);
  const maxUnsold = Math.max(...SURPLUS_INSIGHTS.map((d) => d.unsoldUnits));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 md:pb-10">
      {/* Pending Approval Notice */}
      {shop.verificationStatus === 'Pending' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#FEF3C7] px-4 py-3 text-sm text-[#92400E]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <span className="font-bold">Pending Admin Approval</span> — Your FSSAI license (
              <span className="font-mono text-xs">{shop.fssaiNumber}</span>) is queued for
              verification. You can upload storefront photos and stage listings now.
            </div>
          </div>
          <span className="rounded-md bg-white px-2.5 py-1 text-xs font-bold text-[#92400E]">
            FSSAI Under Review
          </span>
        </div>
      )}

      {/* Shop Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F6]">
            <FoodImage
              src={shop.photos.storefront}
              alt={shop.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[#141715]">{shop.name}</h1>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  shop.verificationStatus === 'Approved'
                    ? 'bg-[#EBF2EE] text-[#1B4332]'
                    : shop.verificationStatus === 'Suspended'
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : 'bg-[#FEF3C7] text-[#92400E]'
                }`}
              >
                {shop.verificationStatus}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-bold text-[#1B4332] tabular-nums">
                <ShieldCheck className="h-3 w-3" />
                Freshness {freshnessScore}/10
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              {shop.category} · {shop.area} · FSSAI{' '}
              <span className="font-mono">{shop.fssaiNumber}</span> · Fee rule:{' '}
              <span className="tabular-nums font-semibold text-[#141715]">
                {commissionRules.commissionPct}% (min ₹{commissionRules.minFlatFeeInr}/item)
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openStorefrontSetup}
            className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#141715] hover:bg-[#FAF9F6]"
          >
            <Camera className="h-3.5 w-3.5" />
            Manage Storefront Photos
          </button>
          <button
            type="button"
            onClick={openAddSurplusModal}
            className="flex items-center gap-1.5 rounded-lg bg-[#D96B27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C25C1E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Surplus Item
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto no-scrollbar border-b border-[#E5E7EB] pb-2">
        {[
          { id: 'overview' as const, label: 'Overview & Insights', icon: TrendingDown },
          {
            id: 'orders' as const,
            label: `Active Orders (${financials.pendingCount})`,
            icon: ClipboardList,
          },
          { id: 'payouts' as const, label: 'Payouts & Earnings', icon: Wallet },
          {
            id: 'listings' as const,
            label: `Live Listings (${shopListings.length})`,
            icon: PackageCheck,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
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

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Food Saved
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                {financials.foodSavedKg} kg
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">Rescued from bins this month</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Gross Surplus Sales
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#1B4332]">
                ₹{financials.grossSalesInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">From recent platform orders</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Sell-Through Rate
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                {financials.sellThroughRatePct}%
              </p>
              <p className="mt-1 text-xs text-[#1B4332]">+11% with Auto-Drop active</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Pickup Status
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                {financials.pendingCount} pending
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {financials.collectedCount}{' '}
                {financials.collectedCount === 1 ? 'order picked up' : 'orders picked up'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Surplus Prediction Card */}
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-5">
              <span className="inline-block rounded-md bg-[#FDF2EB] px-2.5 py-0.5 text-[11px] font-bold text-[#D96B27]">
                Surplus Pattern Prediction
              </span>
              <h2 className="mt-3 text-base font-bold text-[#141715]">
                Expect highest unsold inventory on Tuesdays between 7:30 PM – 8:30 PM
              </h2>
              <p className="mt-2 text-sm text-[#4B5563]">
                Publishing a 50% discount with Closing-Hour Auto-Drop (dropping to 60% off at 8:30
                PM) clears ~88% of remaining counter stock before closing.
              </p>
              <button
                type="button"
                onClick={openAddSurplusModal}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326]"
              >
                <Plus className="h-3.5 w-3.5" />
                Schedule Surplus Listing
              </button>
            </div>

            {/* 7-Day Unsold Units Chart */}
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#141715]">7-Day Unsold Stock History</h2>
                <span className="text-xs text-[#6B7280]">Units left at 7:00 PM</span>
              </div>
              <div className="flex h-40 items-end justify-between gap-3 pt-4">
                {SURPLUS_INSIGHTS.map((d) => {
                  const pct = Math.max(12, Math.round((d.unsoldUnits / maxUnsold) * 100));
                  const isPeak = d.day === 'Tue';
                  return (
                    <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                      <span className="tabular-nums text-[11px] font-bold text-[#374151]">
                        {d.unsoldUnits}
                      </span>
                      <div className="flex h-24 w-full items-end">
                        <div
                          className={`w-full rounded-t-md transition-all ${
                            isPeak ? 'bg-[#D96B27]' : 'bg-[#1B4332]'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-semibold ${
                          isPeak ? 'text-[#D96B27]' : 'text-[#6B7280]'
                        }`}
                      >
                        {d.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Storefront Trust Photos Preview */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#141715]">Storefront Trust Gallery</h2>
                <p className="text-xs text-[#6B7280]">
                  Shown to customers inside your listing details to boost trust and Freshness Score.
                </p>
              </div>
              <button
                type="button"
                onClick={openStorefrontSetup}
                className="text-xs font-semibold text-[#1B4332] hover:underline"
              >
                Edit Photos
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Storefront / Exterior', url: shop.photos.storefront },
                { label: 'Kitchen & Hygiene', url: shop.photos.kitchen },
                { label: 'Signature Food / Tray', url: shop.photos.signatureFood },
              ].map((photo) => (
                <div key={photo.label} className="overflow-hidden rounded-lg border border-[#E5E7EB]">
                  <div className="aspect-[16/10] bg-[#F3F4F6]">
                    <FoodImage
                      src={photo.url}
                      alt={photo.label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#374151]">
                    {photo.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE ORDERS TAB */}
      {tab === 'orders' && (
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
          <div className="border-b border-[#E5E7EB] px-5 py-3.5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#141715]">Pickup Orders</h2>
            <span className="text-xs text-[#6B7280]">Verify 4-digit pickup code at counter</span>
          </div>
          {shopOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#6B7280]">
              No customer orders for {shop.name} yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-5 py-3">Pickup Code</th>
                    <th className="px-4 py-3">Item &amp; Customer</th>
                    <th className="px-4 py-3">Window</th>
                    <th className="px-4 py-3">Order Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {shopOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-sm font-bold tracking-wider text-[#1B4332]">
                          {order.pickupCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#141715]">
                          {order.qty}× {order.itemTitle}
                        </div>
                        <div className="text-[11px] text-[#6B7280]">{order.customerName}</div>
                      </td>
                      <td className="px-4 py-3.5 text-[#374151]">{order.pickupWindow}</td>
                      <td className="px-4 py-3.5 tabular-nums font-bold text-[#141715]">
                        ₹{order.subtotalInr}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            order.status === 'Collected'
                              ? 'bg-[#EBF2EE] text-[#1B4332]'
                              : 'bg-[#FDF2EB] text-[#D96B27]'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {order.status !== 'Collected' ? (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(order.id, 'Collected')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#143326]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Collected
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#6B7280]">Done</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PAYOUTS & EARNINGS TAB */}
      {tab === 'payouts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <IndianRupee className="h-3.5 w-3.5" />
                Gross Surplus Sales
              </div>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                ₹{financials.grossSalesInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Lifetime GMV: ₹{shop.gmvInr.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Savora Commission Deducted
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#D96B27]">
                ₹{financials.commissionDeductedInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {commissionRules.commissionPct}% (min ₹{commissionRules.minFlatFeeInr}/item)
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Net Owner Payout
              </p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#1B4332]">
                ₹{financials.netPayoutInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Settled: ₹{shop.settledPayoutInr.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <Clock className="h-3.5 w-3.5" />
                Pending Settlement
              </div>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#141715]">
                ₹{shop.pendingPayoutInr.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                To {shop.payoutDestination || 'bank account on file'}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-5 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-[#141715]">
                  Order-by-Order Commission Breakdown
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Transparent split showing ₹{commissionRules.minFlatFeeInr} minimum fee on low-cost
                  items vs. {commissionRules.commissionPct}% on restaurant meals.
                </p>
              </div>
            </div>
            {shopOrders.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#6B7280]">
                No completed order payouts yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    <tr>
                      <th className="px-5 py-3">Order &amp; Date</th>
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3">Sale Amount</th>
                      <th className="px-4 py-3">Savora Fee</th>
                      <th className="px-4 py-3">Your Net Payout</th>
                      <th className="px-5 py-3 text-right">Settlement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {shopOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#FAF9F6]">
                        <td className="px-5 py-3.5">
                          <div className="font-mono font-bold text-[#141715]">#{order.pickupCode}</div>
                          <div className="text-[11px] text-[#6B7280]">{order.createdAt}</div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[#141715]">
                          {order.qty}× {order.itemTitle}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums font-semibold text-[#141715]">
                          ₹{order.subtotalInr}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums font-semibold text-[#D96B27]">
                          −₹{order.commissionFeeInr}{' '}
                          <span className="font-normal text-[#6B7280]">
                            ({order.commissionPctApplied}%)
                          </span>
                        </td>
                        <td className="px-4 py-3.5 tabular-nums font-bold text-[#1B4332]">
                          ₹{order.netOwnerPayoutInr}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              order.payoutSettled
                                ? 'bg-[#EBF2EE] text-[#1B4332]'
                                : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}
                          >
                            {order.payoutSettled ? 'Settled' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* LIVE LISTINGS TAB */}
      {tab === 'listings' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shopListings.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
              <div className="relative aspect-[16/10] bg-[#F3F4F6]">
                <FoodImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-[#1B4332] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                  {item.qtyLeft} of {item.qtyInitial} left
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-bold text-[#141715]">{item.title}</h3>
                <p className="mt-1 text-xs text-[#6B7280]">{item.pickupWindow}</p>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className="tabular-nums">
                    <span className="text-base font-bold text-[#1B4332]">
                      ₹{item.discountedPriceInr}
                    </span>{' '}
                    <span className="text-xs text-[#9CA3AF] line-through">
                      ₹{item.originalPriceInr}
                    </span>
                  </div>
                  <span className="rounded bg-[#FDF2EB] px-2 py-0.5 text-[11px] font-bold text-[#D96B27]">
                    {item.discountPct}% off
                  </span>
                </div>
              </div>
            </div>
          ))}
          {shopListings.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-[#D1D5DB] bg-white p-10 text-center">
              <p className="text-sm text-[#6B7280]">No live surplus listings yet.</p>
              <button
                type="button"
                onClick={openAddSurplusModal}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#D96B27] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Your First Item
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
