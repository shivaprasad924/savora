import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Store,
  Upload,
  X,
} from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { ShopCategory } from '../../types';
import { isValidFssaiNumber } from '../../utils/savoraLogic';

type AuthTab = 'customer' | 'business' | 'admin';
type BusinessMode = 'login' | 'signup';

export function AuthModal() {
  const {
    authModalOpen,
    authDefaultTab,
    authBusinessMode,
    closeAuthModal,
    loginCustomer,
    loginExistingBusiness,
    registerNewShop,
    loginAdmin,
    shops,
    commissionRules,
    activeLocation,
  } = useSavora();

  const [tab, setTab] = useState<AuthTab>(authDefaultTab);
  const [businessMode, setBusinessMode] = useState<BusinessMode>('login');
  const docInputRef = useRef<HTMLInputElement | null>(null);

  // Customer state (no OTP required)
  const [custPhone, setCustPhone] = useState('9848012345');
  const [custName, setCustName] = useState('Ananya Rao');
  const [custLocation, setCustLocation] = useState(activeLocation || 'Alwal, Secunderabad, Telangana');
  const [custError, setCustError] = useState('');

  // Business Multi-Step Signup state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');

  const [shopCategory, setShopCategory] = useState<ShopCategory>('Restaurant');
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [openTime, setOpenTime] = useState('11:00 AM');
  const [closeTime, setCloseTime] = useState('10:30 PM');

  const [fssaiNumber, setFssaiNumber] = useState('');
  const [gstin, setGstin] = useState('');
  const [fssaiDocName, setFssaiDocName] = useState('');
  const [fssaiDocPreview, setFssaiDocPreview] = useState('');

  const [commissionAgreed, setCommissionAgreed] = useState(false);
  const [payoutDestination, setPayoutDestination] = useState('');
  const [bizError, setBizError] = useState('');

  // Admin state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    if (!authModalOpen) return;
    setTab(authDefaultTab);
    setBusinessMode(authBusinessMode);
    setStep(1);
    setCustError('');
    setBizError('');
    setAdminError('');
    setCustLocation(activeLocation || 'Alwal, Secunderabad, Telangana');
  }, [authModalOpen, authDefaultTab, authBusinessMode, activeLocation]);

  useEffect(() => {
    if (!authModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const fssaiValid = isValidFssaiNumber(fssaiNumber);

  const handleVerifyCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) {
      setCustError('Enter your full name to continue.');
      return;
    }
    if (!custLocation.trim()) {
      setCustError('Enter your delivery/home area (e.g., Alwal, Secunderabad).');
      return;
    }
    setCustError('');
    loginCustomer(custPhone.trim() || 'Not provided', custName.trim(), custLocation.trim());
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFssaiDocName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setFssaiDocPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      setFssaiDocPreview('');
    }
  };

  const handleBizNext = () => {
    setBizError('');
    if (step === 1) {
      if (!ownerName.trim() || !ownerEmail.includes('@')) {
        setBizError('Enter owner name and a valid business email.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!shopName.trim() || !shopAddress.trim()) {
        setBizError('Enter your shop name and full street address.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!fssaiValid) {
        setBizError('Enter a valid 14-digit FSSAI license number.');
        return;
      }
      setStep(4);
    }
  };

  const handleBizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commissionAgreed) {
      setBizError('Please accept the commission and payout agreement to continue.');
      return;
    }
    if (!payoutDestination.trim()) {
      setBizError('Enter a UPI ID or bank account number for weekly payouts.');
      return;
    }
    registerNewShop({
      ownerName,
      ownerEmail,
      phone: ownerPhone,
      category: shopCategory,
      shopName,
      address: shopAddress,
      openingHours: openTime,
      closingHours: closeTime,
      fssaiNumber,
      fssaiDocName: fssaiDocName || `${shopName.toLowerCase().replace(/\s+/g, '_')}_fssai.pdf`,
      fssaiDocPreview: fssaiDocPreview || undefined,
      gstin,
      payoutDestination,
    });
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      adminEmail.trim().toLowerCase() === 'admin@savora.in' &&
      adminPass.trim() === 'savora2026'
    ) {
      loginAdmin(adminEmail.trim());
    } else {
      setAdminError('Invalid credentials. Use admin@savora.in / savora2026');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/50 p-0 sm:p-4"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-label="Sign In or Join Savora"
    >
      <div
        className="w-full sm:max-w-[560px] max-h-[92vh] flex flex-col bg-white border border-[#E5E7EB] sm:rounded-lg rounded-t-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#1C1917]">
              {authDefaultTab === 'customer'
                ? 'Customer Login / Sign Up'
                : authDefaultTab === 'admin'
                  ? 'Admin Operations Login'
                  : 'Partner Kitchen Portal'}
            </h2>
            <p className="text-xs text-[#57534E]">
              {authDefaultTab === 'customer'
                ? 'Sign in once — stays logged in automatically on this device'
                : 'Restricted portal for partner restaurants, bakeries, and Savora operations'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#57534E] hover:bg-[#FAF9F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Show Partner / Admin switcher ONLY inside the Partner / Admin portal */}
        {authDefaultTab !== 'customer' && (
          <div className="px-5 pt-3 pb-2 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
            <div className="grid grid-cols-2 gap-1 bg-white border border-[#E5E7EB] rounded-lg p-1">
              {(
                [
                  { id: 'business', label: 'Restaurant / Bakery', icon: Store },
                  { id: 'admin', label: 'Admin Console', icon: ShieldCheck },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1B4332] text-white font-semibold'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {/* CUSTOMER TAB */}
          {tab === 'customer' && (
            <form onSubmit={handleVerifyCustomer} className="space-y-4">
              {custError && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
                  {custError}
                </p>
              )}
              <div>
                <label htmlFor="cust-name" className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Full Name
                </label>
                <input
                  id="cust-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cust-location" className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Delivery / Home Area
                </label>
                <input
                  id="cust-location"
                  name="location"
                  type="text"
                  autoComplete="street-address"
                  value={custLocation}
                  onChange={(e) => setCustLocation(e.target.value)}
                  placeholder="e.g., Alwal, Secunderabad, Telangana"
                  className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#57534E]">
                  Used for pickup directions and saved on this device so you only sign in once.
                </p>
              </div>
              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Mobile Number <span className="font-normal text-[#78716C]">(optional, no verification required)</span>
                </label>
                <input
                  id="cust-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={10}
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm font-mono tabular-nums focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#D96B27] hover:bg-[#BE581A] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
              >
                Login / Sign In
              </button>
            </form>
          )}

          {/* BUSINESS TAB */}
          {tab === 'business' && (
            <div className="space-y-4">
              <div className="inline-flex border border-[#E5E7EB] rounded-md p-0.5 bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={() => setBusinessMode('login')}
                  className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                    businessMode === 'login' ? 'bg-white text-[#1B4332] font-semibold shadow-2xs' : 'text-[#57534E]'
                  }`}
                >
                  Existing Partner Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setBusinessMode('signup')}
                  className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                    businessMode === 'signup' ? 'bg-white text-[#1B4332] font-semibold shadow-2xs' : 'text-[#57534E]'
                  }`}
                >
                  Register New Shop
                </button>
              </div>

              {businessMode === 'login' ? (
                <div className="space-y-3">
                  <p className="text-xs text-[#57534E]">
                    Choose a verified partner kitchen to open its live dashboard, payouts, and Snap & List uploader:
                  </p>
                  {shops
                    .filter((s) => s.verificationStatus === 'Approved')
                    .slice(0, 3)
                    .map((shop) => (
                      <button
                        key={shop.id}
                        type="button"
                        onClick={() => loginExistingBusiness(shop.id)}
                        className="w-full text-left p-3.5 border border-[#E5E7EB] hover:border-[#1B4332] rounded-lg flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1C1917]">{shop.name}</p>
                          <p className="text-xs text-[#57534E]">
                            {shop.category} · {shop.area} · FSSAI {shop.fssaiNumber}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#1B4332] whitespace-nowrap">
                          Enter Dashboard →
                        </span>
                      </button>
                    ))}
                </div>
              ) : (
                <form onSubmit={handleBizSubmit} className="space-y-4">
                  {/* Step indicator */}
                  <div className="grid grid-cols-4 gap-2 text-[11px]">
                    {[
                      { num: 1, label: 'Owner' },
                      { num: 2, label: 'Business' },
                      { num: 3, label: 'FSSAI' },
                      { num: 4, label: 'Payout' },
                    ].map((s) => (
                      <div key={s.num} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            step >= s.num ? 'bg-[#1B4332]' : 'bg-[#E5E7EB]'
                          }`}
                        />
                        <p className={step === s.num ? 'font-semibold text-[#1B4332]' : 'text-[#78716C]'}>
                          {s.num}. {s.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {bizError && (
                    <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
                      {bizError}
                    </p>
                  )}

                  {step === 1 && (
                    <div className="space-y-3">
                      <div>
                        <label htmlFor="biz-owner" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Owner Full Name
                        </label>
                        <input
                          id="biz-owner"
                          name="ownerName"
                          type="text"
                          autoComplete="name"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          placeholder="e.g., Suresh Reddy"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="biz-email" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Business Email
                        </label>
                        <input
                          id="biz-email"
                          name="ownerEmail"
                          type="email"
                          autoComplete="email"
                          value={ownerEmail}
                          onChange={(e) => setOwnerEmail(e.target.value)}
                          placeholder="owner@mybakery.in"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="biz-phone" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Mobile Number <span className="font-normal text-[#78716C]">(optional, no verification required)</span>
                        </label>
                        <input
                          id="biz-phone"
                          name="ownerPhone"
                          type="tel"
                          autoComplete="tel"
                          maxLength={10}
                          value={ownerPhone}
                          onChange={(e) => setOwnerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="9848011223"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm font-mono tabular-nums focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-3">
                      <div>
                        <label htmlFor="biz-type" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Business Type
                        </label>
                        <select
                          id="biz-type"
                          value={shopCategory}
                          onChange={(e) => setShopCategory(e.target.value as ShopCategory)}
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm bg-white focus:border-[#1B4332] focus:outline-none"
                        >
                          <option value="Restaurant">Restaurant</option>
                          <option value="Bakery">Bakery</option>
                          <option value="Cafe">Cafe</option>
                          <option value="Cloud Kitchen">Cloud Kitchen</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="biz-shop-name" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Shop Name
                        </label>
                        <input
                          id="biz-shop-name"
                          type="text"
                          value={shopName}
                          onChange={(e) => setShopName(e.target.value)}
                          placeholder="e.g., Deccan Spice Kitchen"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="biz-address" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Street Address & Locality
                        </label>
                        <input
                          id="biz-address"
                          type="text"
                          value={shopAddress}
                          onChange={(e) => setShopAddress(e.target.value)}
                          placeholder="Plot 12, West Marredpally, Secunderabad"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="biz-open" className="block text-xs font-semibold text-[#1C1917] mb-1">
                            Opening Time
                          </label>
                          <input
                            id="biz-open"
                            type="text"
                            value={openTime}
                            onChange={(e) => setOpenTime(e.target.value)}
                            className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="biz-close" className="block text-xs font-semibold text-[#1C1917] mb-1">
                            Closing Time
                          </label>
                          <input
                            id="biz-close"
                            type="text"
                            value={closeTime}
                            onChange={(e) => setCloseTime(e.target.value)}
                            className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-3">
                      <div>
                        <label htmlFor="biz-fssai" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          14-Digit FSSAI Licence Number
                        </label>
                        <input
                          id="biz-fssai"
                          type="text"
                          maxLength={14}
                          value={fssaiNumber}
                          onChange={(e) => setFssaiNumber(e.target.value.replace(/\D/g, '').slice(0, 14))}
                          placeholder="13626011009988"
                          className={`w-full h-10 px-3 border rounded-md text-sm font-mono tabular-nums focus:outline-none ${
                            fssaiValid ? 'border-[#1B4332] bg-[#ECF3EF]/40' : 'border-[#E5E7EB]'
                          }`}
                        />
                        {fssaiNumber.length > 0 && (
                          <p
                            className={`text-xs mt-1 inline-flex items-center gap-1 ${
                              fssaiValid ? 'text-[#1B4332] font-semibold' : 'text-[#57534E]'
                            }`}
                          >
                            {fssaiValid ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Valid 14-digit FSSAI format verified
                              </>
                            ) : (
                              `${14 - fssaiNumber.length} digits remaining`
                            )}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="biz-gstin" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          GSTIN (optional)
                        </label>
                        <input
                          id="biz-gstin"
                          type="text"
                          value={gstin}
                          onChange={(e) => setGstin(e.target.value.toUpperCase())}
                          placeholder="36AABCS1429B1Z5"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm font-mono"
                        />
                      </div>

                      <div className="border border-dashed border-[#E5E7EB] rounded-lg p-4 bg-[#FAF9F6]">
                        <input
                          id="biz-fssai-doc"
                          name="fssaiDocument"
                          ref={docInputRef}
                          type="file"
                          accept="image/*,.pdf"
                          aria-label="Upload FSSAI License Certificate"
                          onChange={handleDocUpload}
                          className="hidden"
                        />
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileCheck2 className="w-5 h-5 text-[#1B4332] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#1C1917] truncate">
                                {fssaiDocName || 'FSSAI License Certificate (PDF / Image)'}
                              </p>
                              <p className="text-[11px] text-[#57534E]">
                                Previewed by Savora Admin before shop approval
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => docInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#1B4332] text-[#1B4332] text-xs font-semibold rounded-md hover:bg-[#ECF3EF] shrink-0 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Upload
                          </button>
                        </div>
                        {fssaiDocPreview && (
                          <img
                            src={fssaiDocPreview}
                            alt="Uploaded FSSAI document preview"
                            className="mt-3 max-h-28 rounded border border-[#E5E7EB] object-contain bg-white"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-3.5">
                      <div className="bg-[#ECF3EF] border border-[#1B4332]/20 rounded-lg p-3.5 text-xs text-[#1B4332] space-y-1">
                        <p className="font-semibold">Commission & Payout Terms</p>
                        <p className="leading-relaxed">
                          <strong>{commissionRules.commissionPct}%</strong> commission per completed
                          order (minimum <strong>₹{commissionRules.minFlatFeeInr}/item</strong> for
                          low-cost bakery goods; ₹15–₹30 typical for restaurant meals;{' '}
                          <strong>0% subscription fee</strong> during pilot). Weekly payouts settle
                          every Tuesday.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="biz-payout" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          UPI ID or Bank Account Number
                        </label>
                        <input
                          id="biz-payout"
                          type="text"
                          value={payoutDestination}
                          onChange={(e) => setPayoutDestination(e.target.value)}
                          placeholder="mykitchen@okhdfcbank"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm font-mono focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[#1C1917] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={commissionAgreed}
                          onChange={(e) => setCommissionAgreed(e.target.checked)}
                          className="mt-0.5 w-4 h-4 accent-[#1B4332] cursor-pointer"
                        />
                        <span>
                          I agree to Savora’s {commissionRules.commissionPct}% per-order commission
                          (min ₹{commissionRules.minFlatFeeInr}/item), food safety checklist rules,
                          and weekly settlement schedule.
                        </span>
                      </label>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => (step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3 | 4) : setBusinessMode('login'))}
                      className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      ← Back
                    </button>
                    {step < 4 ? (
                      <button
                        type="button"
                        onClick={handleBizNext}
                        className="px-4 py-2 bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Continue →
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#D96B27] hover:bg-[#BE581A] text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Submit for Admin Approval
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ADMIN TAB */}
          {tab === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="bg-[#FAF9F6] border border-[#E5E7EB] rounded-md p-3 text-xs text-[#57534E] flex items-center justify-between gap-2">
                <span>
                  Demo admin: <strong className="font-mono text-[#1C1917]">admin@savora.in</strong> /{' '}
                  <strong className="font-mono text-[#1C1917]">savora2026</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAdminEmail('admin@savora.in');
                    setAdminPass('savora2026');
                  }}
                  className="text-[11px] font-semibold text-[#1B4332] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Fill credentials
                </button>
              </div>

              {adminError && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
                  {adminError}
                </p>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  name="adminEmail"
                  type="email"
                  autoComplete="username"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@savora.in"
                  className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Password
                </label>
                <input
                  id="admin-pass"
                  name="adminPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold rounded-md cursor-pointer"
              >
                Sign In to Operations Console
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
