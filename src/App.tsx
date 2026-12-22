/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  LogIn,
  LogOut,
  MapPin,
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
import { EditLocationModal } from './components/customer/EditLocationModal';
import { LandingPage } from './components/landing/LandingPage';
import { SplashIntro } from './components/landing/SplashIntro';

const INTRO_STORAGE_KEY = 'savora_intro_played';

function SavoraShell() {
  const {
    session,
    activeView,
    setActiveView,
    openAuthModal,
    openAddSurplusModal,
    openLocationModal,
    activeLocation,
    language,
    setLanguage,
    signOut,
    toastMessage,
    clearToast,
    resetDemoData,
  } = useSavora();

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [splashKey, setSplashKey] = useState(0);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleSplashComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage write errors
    }
    setShowSplash(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSplashKey((k) => k + 1);
    setShowSplash(true);
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141715]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {activeView === 'landing' ? (
        <LandingPage
          hasSavedCustomerSession={session?.role === 'customer'}
          savedCustomerName={session?.role === 'customer' ? session.name : undefined}
          language={language}
          onChangeLanguage={setLanguage}
          onExploreDeals={() => setActiveView('marketplace')}
          onOpenCustomerSignIn={() => openAuthModal('customer')}
          onOpenShopSignup={() => openAuthModal('business', 'signup')}
          onReplayIntro={handleReplayIntro}
        />
      ) : (
        <>
          {/* Unified Single-Website Role-Based Top Header */}
          <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
              {/* Left: Brand Wordmark */}
              <button
                type="button"
                onClick={() => setActiveView(session ? 'marketplace' : 'landing')}
                className="flex shrink-0 items-center gap-2 text-left cursor-pointer"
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
              <div className="flex items-center gap-2">
                {/* Separate primary Customer Login / Sign In button */}
                <button
                  type="button"
                  onClick={() => openAuthModal('customer')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#143326] sm:px-3.5 cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Customer Login
                </button>

                {/* Partner & Admin kept aside separately */}
                <div className="hidden sm:flex items-center gap-1 border-l border-[#E5E7EB] pl-2.5 ml-0.5">
                  <button
                    type="button"
                    onClick={() => openAuthModal('business')}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#141715] cursor-pointer whitespace-nowrap"
                  >
                    <Store className="h-3.5 w-3.5 text-[#1B4332]" />
                    Partner
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('admin')}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#141715] cursor-pointer whitespace-nowrap"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D96B27]" />
                    Admin
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetDemoData}
                  title="Reset demo data"
                  aria-label="Reset demo data"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#FAF9F6] hover:text-[#141715] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : session.role === 'customer' ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((open) => !open)}
                  aria-expanded={profileMenuOpen}
                  aria-label="Customer profile menu"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold text-[#141715] hover:border-[#1B4332]/50 cursor-pointer"
                >
                  <User className="h-3.5 w-3.5 text-[#1B4332]" />
                  <span className="max-w-[120px] truncate">{session.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-2 w-64 rounded-lg border border-[#E5E7EB] bg-white p-3 z-50 shadow-sm space-y-2.5">
                      <div className="pb-2 border-b border-[#E5E7EB]">
                        <p className="text-xs font-bold text-[#141715] truncate">{session.name}</p>
                        {session.phone && (
                          <p className="text-[11px] font-mono text-[#6B7280]">+91 {session.phone}</p>
                        )}
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#1B4332]">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{session.location || activeLocation}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          openLocationModal();
                        }}
                        className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#ECF3EF] cursor-pointer text-left"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Edit Location
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          signOut();
                        }}
                        className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer text-left"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Log Out
                      </button>
                    </div>
                  </>
                )}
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
                  title="Log out"
                  aria-label="Log out"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4B5563] hover:bg-[#FAF9F6] hover:text-[#141715]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* Mobile-only slim strip keeping Partner & Admin portals accessible and separate from Customer Login */}
        {!session && (
          <div className="flex sm:hidden items-center justify-end gap-2 border-t border-[#E5E7EB] bg-[#FAF9F6] px-3 py-1.5">
            <span className="mr-auto text-[11px] font-medium text-[#6B7280]">Business & Ops</span>
            <button
              type="button"
              onClick={() => openAuthModal('business')}
              className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#374151] hover:text-[#141715] cursor-pointer whitespace-nowrap"
            >
              <Store className="h-3 w-3 text-[#1B4332]" />
              Partner
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('admin')}
              className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#374151] hover:text-[#141715] cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="h-3 w-3 text-[#D96B27]" />
              Admin
            </button>
          </div>
        )}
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

        </>
      )}

      {/* Unified Modals */}
      <AuthModal />
      <StorefrontSetupModal />
      <SnapAndListModal />
      <EditLocationModal />

      {/* Opening Slide Splash Intro */}
      {showSplash && activeView === 'landing' && (
        <SplashIntro key={splashKey} onComplete={handleSplashComplete} />
      )}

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
