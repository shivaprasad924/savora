/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  CheckCircle2,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Store,
  User,
  X,
} from 'lucide-react';
import { SavoraProvider, useSavora } from './context/SavoraContext';
import { CustomerApp } from './components/customer/CustomerApp';
import { BusinessDashboard } from './components/business/BusinessDashboard';
import { AdminPanel } from './components/admin/AdminPanel';
import { AuthModal } from './components/auth/AuthModal';
import { StorefrontSetupModal } from './components/business/StorefrontSetupModal';
import { SnapAndListModal } from './components/business/SnapAndListModal';

function SavoraShell() {
  const {
    session,
    activeView,
    setActiveView,
    openAuthModal,
    openAddSurplusModal,
    signOut,
    toastMessage,
    clearToast,
    resetDemoData,
  } = useSavora();

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141715]">
      {/* Unified Single-Website Role-Based Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('marketplace')}
            className="flex shrink-0 items-center gap-2 text-left"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#1B4332] text-sm font-extrabold text-white">
              S
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#1B4332]">Savora</span>
          </button>

          {/* Center/Right: Role-Aware Navigation */}
          <nav className="flex items-center gap-1.5 sm:gap-2">
            {/* Business owner controls */}
            {session?.role === 'business' && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView('marketplace')}
                  className={`hidden rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
                    activeView === 'marketplace'
                      ? 'bg-[#EBF2EE] text-[#1B4332]'
                      : 'text-[#4B5563] hover:text-[#141715]'
                  }`}
                >
                  Marketplace
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('business')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    activeView === 'business'
                      ? 'bg-[#1B4332] text-white'
                      : 'border border-[#E5E7EB] bg-white text-[#141715] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">My Shop Dashboard</span>
                  <span className="sm:hidden">My Shop</span>
                </button>
                <button
                  type="button"
                  onClick={openAddSurplusModal}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#D96B27] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C25C1E] sm:px-3"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Add Surplus Item</span>
                  <span className="sm:hidden">Add</span>
                </button>
              </>
            )}

            {/* Admin controls */}
            {session?.role === 'admin' && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView('marketplace')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    activeView === 'marketplace'
                      ? 'bg-[#EBF2EE] text-[#1B4332]'
                      : 'text-[#4B5563] hover:text-[#141715]'
                  }`}
                >
                  Marketplace
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('admin')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    activeView === 'admin'
                      ? 'bg-[#1B4332] text-white'
                      : 'border border-[#E5E7EB] bg-white text-[#141715] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Panel
                </button>
              </>
            )}

            {/* Auth Button / Signed-in User */}
            {!session ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openAuthModal('customer')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#143326] sm:px-3.5"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign In / Join Savora</span>
                  <span className="sm:hidden">Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={resetDemoData}
                  title="Reset demo data"
                  aria-label="Reset demo data"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#FAF9F6] hover:text-[#141715]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="hidden items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-[#374151] md:inline-flex">
                  <User className="h-3.5 w-3.5 text-[#1B4332]" />
                  {session.name}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  title="Sign out"
                  aria-label="Sign out"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#141715]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {activeView === 'marketplace' && <CustomerApp />}
        {activeView === 'business' && <BusinessDashboard />}
        {activeView === 'admin' && <AdminPanel />}
      </main>

      {/* Mobile Bottom Action Bar for Signed-In Business Owners */}
      {session?.role === 'business' && activeView === 'business' && (
        <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between gap-2 border-t border-[#E5E7EB] bg-white px-3 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setActiveView('marketplace')}
            className="flex-1 rounded-lg border border-[#E5E7EB] bg-white py-2 text-xs font-semibold text-[#374151]"
          >
            Marketplace
          </button>
          <button
            type="button"
            onClick={openAddSurplusModal}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#D96B27] py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Surplus Item
          </button>
        </div>
      )}

      {/* Unified Modals */}
      <AuthModal />
      <StorefrontSetupModal />
      <SnapAndListModal />

      {/* Global Toast */}
      {toastMessage && (
        <div
          className="fixed bottom-16 right-4 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border border-[#1B4332]/20 bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white md:bottom-5"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A7F3D0]" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="text-white/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SavoraProvider>
      <SavoraShell />
    </SavoraProvider>
  );
}
