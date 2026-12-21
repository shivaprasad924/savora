import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Store,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useSavora } from '../../context/SavoraContext';
import { ShopCategory } from '../../types';
import {
  generateOtpCode,
  isValidFssaiNumber,
  isValidMobileNumber,
} from '../../utils/savoraLogic';

type AuthTab = 'customer' | 'business' | 'admin';
type BusinessMode = 'login' | 'signup';

export function AuthModal() {
  const {
    authModalOpen,
    authDefaultTab,
    closeAuthModal,
    loginCustomer,
    loginExistingBusiness,
    registerNewShop,
    loginAdmin,
    shops,
    commissionRules,
    showToast,
  } = useSavora();

  const [tab, setTab] = useState<AuthTab>(authDefaultTab);
  const [businessMode, setBusinessMode] = useState<BusinessMode>('login');
  const docInputRef = useRef<HTMLInputElement | null>(null);

  // Customer OTP state
  const [custPhone, setCustPhone] = useState('9848012345');
  const [custName, setCustName] = useState('Ananya Rao');
  const [custOtpSent, setCustOtpSent] = useState(false);
  const [custOtp, setCustOtp] = useState('');
  const [custError, setCustError] = useState('');

  // Business Multi-Step Signup state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [bizOtpSent, setBizOtpSent] = useState(false);
  const [bizOtpVerified, setBizOtpVerified] = useState(false);
  const [bizOtp, setBizOtp] = useState('');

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
    setCustError('');
    setBizError('');
    setAdminError('');
    setCustOtpSent(false);
    setCustOtp('');
  }, [authModalOpen, authDefaultTab]);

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

  const handleSendCustomerOtp = () => {
    if (!isValidMobileNumber(custPhone)) {
      setCustError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setCustError('');
    setCustOtpSent(true);
    const code = generateOtpCode();
    showToast(`Demo OTP sent to +91 ${custPhone}: ${code}`);
  };

  const handleVerifyCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custOtpSent) {
      handleSendCustomerOtp();
      return;
    }
    if (custOtp.trim().length !== 6) {
      setCustError('Enter the 6-digit OTP (demo code: 482910).');
      return;
    }
    loginCustomer(custPhone, custName.trim() || 'Ananya Rao');
  };

  const handleSendBizOtp = () => {
    if (!isValidMobileNumber(ownerPhone)) {
      setBizError('Enter a valid 10-digit mobile number first.');
      return;
    }
    setBizError('');
    setBizOtpSent(true);
    showToast(`Demo OTP sent to +91 ${ownerPhone}: ${generateOtpCode()}`);
  };

  const handleVerifyBizOtp = () => {
    if (bizOtp.trim().length !== 6) {
      setBizError('Enter the 6-digit OTP (demo code: 482910).');
      return;
    }
    setBizError('');
    setBizOtpVerified(true);
    showToast('Owner mobile verified');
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
      if (!ownerName.trim() || !ownerEmail.includes('@') || !bizOtpVerified) {
        setBizError('Complete name, valid email, and verify the mobile OTP.');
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
            <h2 className="text-base font-bold text-[#1C1917]">Sign In / Join Savora</h2>
            <p className="text-xs text-[#57534E]">
              One platform for customers, local kitchens, and verification admins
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

        {/* 3 Role Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
          <div className="grid grid-cols-3 gap-1 bg-white border border-[#E5E7EB] rounded-lg p-1">
            {(
              [
                { id: 'customer', label: 'Customer', icon: User },
                { id: 'business', label: 'Restaurant / Bakery', icon: Store },
                { id: 'admin', label: 'Admin', icon: ShieldCheck },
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
                  <Icon className="w-3.5 h-3.5 hidden sm:inline shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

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
                  type="text"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Mobile Number (+91)
                </label>
                <div className="flex gap-2">
                  <input
                    id="cust-phone"
                    type="tel"
                    maxLength={10}
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="flex-1 h-10 px-3 border border-[#E5E7EB] rounded-md text-sm font-mono tabular-nums focus:border-[#1B4332] focus:outline-none"
                  />
                  {custOtpSent && (
                    <button
                      type="button"
                      onClick={handleSendCustomerOtp}
                      className="px-3.5 h-10 border border-[#1B4332] text-[#1B4332] text-xs font-semibold rounded-md hover:bg-[#ECF3EF] whitespace-nowrap cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </div>

              {custOtpSent && (
                <div className="space-y-1.5 bg-[#FAF9F6] border border-[#E5E7EB] rounded-lg p-3.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="cust-otp" className="text-xs font-semibold text-[#1C1917]">
                      Enter 6-digit OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => setCustOtp('482910')}
                      className="text-[11px] font-semibold text-[#D96B27] hover:underline cursor-pointer"
                    >
                      Auto-fill demo OTP (482910)
                    </button>
                  </div>
                  <input
                    id="cust-otp"
                    type="text"
                    maxLength={6}
                    value={custOtp}
                    onChange={(e) => setCustOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="482910"
                    className="w-full h-10 px-3 bg-white border border-[#E5E7EB] rounded-md text-sm font-mono tracking-[0.25em] tabular-nums focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-[#D96B27] hover:bg-[#BE581A] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
              >
                {custOtpSent ? 'Verify & Sign In' : 'Send 6-Digit OTP'}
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
                          type="text"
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
                          type="email"
                          value={ownerEmail}
                          onChange={(e) => setOwnerEmail(e.target.value)}
                          placeholder="owner@mybakery.in"
                          className="w-full h-10 px-3 border border-[#E5E7EB] rounded-md text-sm focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="biz-phone" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Mobile Number (+91)
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="biz-phone"
                            type="tel"
                            maxLength={10}
                            value={ownerPhone}
                            onChange={(e) => setOwnerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            placeholder="9848011223"
                            className="flex-1 h-10 px-3 border border-[#E5E7EB] rounded-md text-sm font-mono tabular-nums focus:border-[#1B4332] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSendBizOtp}
                            disabled={bizOtpVerified}
                            className="px-3 h-10 border border-[#1B4332] text-[#1B4332] disabled:opacity-50 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer"
                          >
                            {bizOtpVerified ? 'Verified' : bizOtpSent ? 'Resend OTP' : 'Send OTP'}
                          </button>
                        </div>
                      </div>
                      {bizOtpSent && !bizOtpVerified && (
                        <div className="flex items-end gap-2 bg-[#FAF9F6] border border-[#E5E7EB] p-3 rounded-md">
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <label htmlFor="biz-otp" className="text-xs font-semibold">
                                6-digit OTP
                              </label>
                              <button
                                type="button"
                                onClick={() => setBizOtp('482910')}
                                className="text-[11px] font-semibold text-[#D96B27] hover:underline cursor-pointer"
                              >
                                Fill 482910
                              </button>
                            </div>
                            <input
                              id="biz-otp"
                              type="text"
                              maxLength={6}
                              value={bizOtp}
                              onChange={(e) => setBizOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              className="w-full h-9 px-3 bg-white border border-[#E5E7EB] rounded text-sm font-mono tracking-[0.2em]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleVerifyBizOtp}
                            className="h-9 px-3.5 bg-[#1B4332] text-white text-xs font-semibold rounded cursor-pointer"
                          >
                            Verify
                          </button>
                        </div>
                      )}
                      {bizOtpVerified && (
                        <p className="text-xs font-medium text-[#1B4332] inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Mobile number verified via OTP
                        </p>
                      )}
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
                          ref={docInputRef}
                          type="file"
                          accept="image/*,.pdf"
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
                  type="email"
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
                  type="password"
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
