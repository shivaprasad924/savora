import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Clock,
  Globe,
  HeartHandshake,
  Leaf,
  LineChart,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingDown,
  Utensils,
} from 'lucide-react';
import { FOOD_IMAGES } from '../../data/seedData';
import { Language } from '../../types';
import { FoodImage } from '../FoodImage';
import { SavoraEmblem } from './SplashIntro';

interface LandingPageProps {
  hasSavedCustomerSession: boolean;
  savedCustomerName?: string;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onExploreDeals: () => void;
  onOpenCustomerSignIn: () => void;
  onOpenShopSignup: () => void;
  onReplayIntro: () => void;
}

function Reveal({
  children,
  className = '',
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[opacity,transform] duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const GEMINI_FEATURES = [
  {
    icon: Camera,
    title: 'Photo-to-Listing',
    detail:
      'Snap a tray photo and Gemini fills the item title, count, storage note, and listing copy in under 30 seconds.',
  },
  {
    icon: TrendingDown,
    title: 'Smart Discount & Timing',
    detail:
      'Recommends the right markdown and closing-hour auto-drop window to maximize sell-through before shutters close.',
  },
  {
    icon: LineChart,
    title: 'Surplus Prediction',
    detail:
      'Plain-language prep guidance like “Bake 10 fewer puffs on Tuesdays” based on weekly closing stock.',
  },
  {
    icon: Utensils,
    title: 'Personalized Offers',
    detail:
      'Matches nearby evening deals to each customer’s distance, budget, and vegetarian preferences.',
  },
  {
    icon: Globe,
    title: 'Multilingual Support',
    detail:
      'Built for local neighborhoods with instant switching across English, తెలుగు, and हिंदी.',
  },
  {
    icon: ShieldCheck,
    title: 'Safety Assistant',
    detail:
      'Checks storage conditions and safe consume-by windows before any surplus item can go live.',
  },
] as const;

const SAFETY_TRUST_ITEMS = [
  {
    title: '14-Digit FSSAI Verified Only',
    detail: 'Every kitchen is reviewed before its listings appear.',
  },
  {
    title: 'Mandatory 3-Point Owner Checklist',
    detail: 'Freshness, temperature, and packaging confirmed each publish.',
  },
  {
    title: 'Short Consume-By Windows',
    detail: 'Strict same-evening pickup times for cooked meals.',
  },
  {
    title: 'Surprise Bags (Brand Protection)',
    detail: 'Clear excess trays cleanly without discounting signature menus.',
  },
] as const;

const ROADMAP_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Bakeries & Cafes',
    note: 'Evening puffs, buns, pastries, and surprise bags.',
    active: true,
  },
  {
    phase: 'Phase 2',
    title: 'Restaurants',
    note: 'Family biryani boxes, curries, and dinner combos.',
    active: false,
  },
  {
    phase: 'Phase 3',
    title: 'Hotels & Buffets',
    note: 'Verified event and breakfast buffet surplus slots.',
    active: false,
  },
  {
    phase: 'Phase 4',
    title: 'Multi-City Scale',
    note: 'Expanding neighborhood by neighborhood across India.',
    active: false,
  },
] as const;

export function LandingPage({
  hasSavedCustomerSession,
  savedCustomerName,
  language,
  onChangeLanguage,
  onExploreDeals,
  onOpenCustomerSignIn,
  onOpenShopSignup,
  onReplayIntro,
}: LandingPageProps) {
  return (
    <div id="top" className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      {/* Sticky Editorial Top Navigation */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E5E7EB] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
          {/* Brand Zone */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-lg font-bold tracking-tight text-[#1B4332]"
          >
            <SavoraEmblem
              className="h-7 w-7 shrink-0"
              creamColor="#1B4332"
              terracottaColor="#D96B27"
            />
            <span>Savora</span>
          </a>

          {/* Center Navigation Links (Desktop) */}
          <nav
            aria-label="Landing page sections"
            className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#57534E]"
          >
            <a
              href="#how-it-works"
              className="whitespace-nowrap shrink-0 hover:text-[#1B4332] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#for-shops"
              className="whitespace-nowrap shrink-0 hover:text-[#1B4332] transition-colors"
            >
              For Shops
            </a>
            <a
              href="#safety"
              className="whitespace-nowrap shrink-0 hover:text-[#1B4332] transition-colors"
            >
              Safety
            </a>
            <a
              href="#impact"
              className="whitespace-nowrap shrink-0 hover:text-[#1B4332] transition-colors"
            >
              Impact
            </a>
            <a
              href="#partner"
              className="whitespace-nowrap shrink-0 hover:text-[#1B4332] transition-colors"
            >
              Partner With Us
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {hasSavedCustomerSession ? (
              <button
                type="button"
                onClick={onExploreDeals}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#143326] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Continue to Deals</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenCustomerSignIn}
                  className="px-2.5 py-2 text-xs font-semibold text-[#1C1917] hover:text-[#1B4332] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={onExploreDeals}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#143326] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="hidden sm:inline">Explore Live Deals</span>
                  <span className="sm:hidden">Live Deals</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* 1. Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-[#D96B27]">
                Savor + Save · Secunderabad &amp; Hyderabad
              </p>
              <h1
                className="mt-3 max-w-2xl text-balance font-bold tracking-tight text-[#1B4332] leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
              >
                Turn today&apos;s unsold food into tonight&apos;s deal.
              </h1>
              <p className="mt-5 max-w-[60ch] text-base sm:text-lg leading-relaxed text-[#57534E]">
                An AI-powered surplus food marketplace connecting local bakeries, cafes, and
                restaurants with nearby customers—listing safe, fresh food in under 30 seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreDeals}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#143326] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {hasSavedCustomerSession && savedCustomerName
                    ? `Continue as ${savedCustomerName.split(' ')[0]}`
                    : 'Explore Live Deals'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenShopSignup}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1B4332] bg-white px-6 py-3 text-sm font-semibold text-[#1B4332] hover:bg-[#ECF3EF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Store className="h-4 w-4" />
                  List Your Shop Free
                </button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#57534E]">
                <span className="whitespace-nowrap">FSSAI-verified kitchens only</span>
                <span className="whitespace-nowrap">0% subscription in pilot</span>
                <span className="whitespace-nowrap">EN · తెలుగు · हिंदी</span>
              </div>
            </div>

            {/* Right Preview Deal Card */}
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={onExploreDeals}
                className="group block w-full text-left overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-colors hover:border-[#1B4332] cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE5]">
                  <FoodImage
                    src={FOOD_IMAGES.vegBiryani}
                    alt="Veg Dum Biryani Box prepared fresh at Bakehouse 44"
                    className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-[#FAF9F6]">
                    <span>Fresh Evening Batch</span>
                    <span className="tabular-nums font-semibold">50% Off</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
                    <span className="font-semibold text-[#1B4332]">Bakehouse 44</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#1B4332]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      FSSAI Verified
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-[#1C1917]">
                    Veg Dum Biryani Box
                  </h2>
                  <p className="mt-1 text-xs text-[#57534E] inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Pickup 8:30 PM – 10:00 PM · Sealed hot pack
                  </p>
                  <div className="mt-4 flex items-end justify-between border-t border-[#E5E7EB] pt-3.5">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm text-[#78716C] line-through">₹240</span>
                      <span className="font-mono text-2xl font-bold text-[#1B4332]">₹120</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D96B27] group-hover:translate-x-0.5 transition-transform">
                      View Live Deals
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* 2. The Problem & Our Solution */}
        <section className="border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-[#57534E]">
                  Why Savora Exists
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] text-balance">
                  Good food shouldn&apos;t go to waste simply because closing time arrives.
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
              <Reveal delayMs={60} className="flex">
                <div className="flex w-full flex-col rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-7">
                  <p className="text-xs font-semibold tracking-wide text-[#D96B27]">The Problem</p>
                  <h3 className="mt-2 text-xl font-bold text-[#1C1917]">
                    Safe surplus disappears every evening
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                    Every evening, safe food is thrown away because owners lack a fast way to reach
                    nearby buyers, don&apos;t know what discount sells, and worry about brand image.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#44403C]">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27]" />
                      <span>Manual listing takes too long during peak closing rush.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27]" />
                      <span>Guessing prices leaves unsold trays behind or erodes margins.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27]" />
                      <span>Heavy public discounting can dilute a bakery or restaurant brand.</span>
                    </li>
                  </ul>
                </div>
              </Reveal>

              <Reveal delayMs={120} className="flex">
                <div className="flex w-full flex-col rounded-xl border border-[#1B4332]/25 bg-[#ECF3EF]/70 p-7">
                  <p className="text-xs font-semibold tracking-wide text-[#1B4332]">
                    The Savora Fix
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#1B4332]">
                    One snap, clear pricing, verified pickup
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#1B4332]/85">
                    30-second Gemini photo-to-listing, smart pricing &amp; timing, pickup codes,
                    and strict safety checklists built for local Indian kitchens.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#1B4332]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                      <span>Gemini AI drafts title, count, storage, and timing from one photo.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                      <span>Prepaid UPI/Card reservations with instant 4-digit pickup codes.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                      <span>Mandatory 3-point safety checks and optional Surprise Bags.</span>
                    </li>
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 3. How It Works (3-Step Horizontal Flow) */}
        <section id="how-it-works" className="scroll-mt-16 border-t border-[#E5E7EB] bg-[#FAF9F6]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-xl">
                  <p className="text-xs font-semibold tracking-wide text-[#D96B27]">How It Works</p>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                    From evening tray to rescued dinner in three steps.
                  </h2>
                </div>
                <p className="text-xs text-[#57534E]">Under 30 seconds for kitchen teams</p>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  num: '01',
                  title: 'Snap & List',
                  body: 'Shop owner snaps a tray photo. Gemini identifies items, estimates quantity, and sets the listing text.',
                },
                {
                  num: '02',
                  title: 'Smart Pricing & Alerts',
                  body: 'AI recommends the best discount and closing-hour auto-drop time; nearby customers get instant alerts.',
                },
                {
                  num: '03',
                  title: 'Reserve & Rescue',
                  body: 'Customer pays online (UPI/Card), gets a 4-digit pickup code, and collects fresh food before closing.',
                },
              ].map((step, i) => (
                <Reveal key={step.num} delayMs={i * 90} className="flex">
                  <article className="flex w-full flex-col rounded-xl border border-[#E5E7EB] bg-white p-6">
                    <span className="font-mono text-2xl font-bold text-[#D96B27] tabular-nums">
                      {step.num}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-[#1C1917]">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{step.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Powered by Gemini AI (2x3 Feature Grid) */}
        <section className="border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1B4332]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D96B27]" />
                  Powered by Gemini AI
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] text-balance">
                  Practical tools that remove the evening rush from surplus selling.
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GEMINI_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <Reveal key={feat.title} delayMs={(idx % 3) * 70} className="flex">
                    <article className="flex w-full flex-col rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-6">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1B4332]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#1C1917]">{feat.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{feat.detail}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Built for Trust & Food Safety */}
        <section id="safety" className="scroll-mt-16 border-t border-[#E5E7EB] bg-[#FAF9F6]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
            <Reveal>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#1B4332]">
                    Built for Trust &amp; Food Safety
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1C1917]">
                    Every bag meets strict hygiene standards before pickup.
                  </h2>
                </div>
                <span className="text-xs text-[#57534E]">Admin-moderated marketplace</span>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
                {SAFETY_TRUST_ITEMS.map((item) => (
                  <div key={item.title} className="p-5">
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                      <div>
                        <h3 className="text-sm font-bold text-[#1C1917] leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 6. For Bakeries, Cafes & Restaurants (Transparent Economics) */}
        <section id="for-shops" className="scroll-mt-16 border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <Reveal className="lg:col-span-5 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-[#D96B27]">
                  For Bakeries, Cafes &amp; Restaurants
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] text-balance">
                  Transparent economics. Keep revenue you would have thrown away.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
                  No retainers, no listing charges, and no surprise deductions. You set the closing
                  window and Savora earns only when a customer completes a pickup.
                </p>
                <p className="mt-5 rounded-lg border border-[#1B4332]/20 bg-[#ECF3EF] px-4 py-3 text-xs sm:text-sm font-semibold text-[#1B4332]">
                  Free to join · 0% subscription fee in the first 30 days — commission only on sold
                  food.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={onOpenShopSignup}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D96B27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE581A] transition-colors cursor-pointer"
                  >
                    List Your Shop Free
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </Reveal>

              <Reveal delayMs={100} className="lg:col-span-7 flex">
                <div className="flex w-full flex-col justify-center rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5">
                    <h3 className="text-sm font-bold text-[#1C1917]">Honest Unit Economics</h3>
                    <span className="text-xs text-[#57534E]">15% rate · ₹3 minimum</span>
                  </div>

                  <div className="divide-y divide-[#E5E7EB]">
                    {/* Cafe Veg Puff */}
                    <div className="py-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-base font-bold text-[#1C1917]">Cafe Veg Puff</h4>
                        <span className="text-xs text-[#57534E] tabular-nums">
                          ₹40 orig → <strong className="text-[#1C1917]">₹20 sale</strong>
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-3 text-xs tabular-nums">
                        <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                          <p className="text-[#57534E]">Customer pays</p>
                          <p className="mt-1 font-mono text-base font-bold text-[#1C1917]">₹20</p>
                        </div>
                        <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                          <p className="text-[#57534E]">Savora fee</p>
                          <p className="mt-1 font-mono text-base font-bold text-[#D96B27]">
                            ₹3 min
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#1B4332]/25 bg-[#ECF3EF] p-3">
                          <p className="text-[#1B4332]">Shop earns</p>
                          <p className="mt-1 font-mono text-base font-bold text-[#1B4332]">₹17</p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-[#57534E]">
                        Recovered instead of ₹0 wasted at closing time.
                      </p>
                    </div>

                    {/* Restaurant Biryani Box */}
                    <div className="pt-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-base font-bold text-[#1C1917]">
                          Restaurant Biryani Box
                        </h4>
                        <span className="text-xs text-[#57534E] tabular-nums">
                          ₹240 orig → <strong className="text-[#1C1917]">₹120 sale</strong>
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-3 text-xs tabular-nums">
                        <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                          <p className="text-[#57534E]">Customer pays</p>
                          <p className="mt-1 font-mono text-base font-bold text-[#1C1917]">₹120</p>
                        </div>
                        <div className="rounded-lg border border-[#E5E7EB] bg-white p-3">
                          <p className="text-[#57534E]">Savora fee</p>
                          <p className="mt-1 font-mono text-base font-bold text-[#D96B27]">
                            ₹18 (15%)
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#1B4332]/25 bg-[#ECF3EF] p-3">
                          <p className="text-[#1B4332]">Shop earns</p>
                          <p className="mt-1 font-mono text-base font-bold text-[#1B4332]">₹102</p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-[#57534E]">
                        Weekly bank or UPI payouts settled transparently every Tuesday.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 7. Expected Impact & Roadmap Strip */}
        <section id="impact" className="scroll-mt-16 border-t border-[#E5E7EB] bg-[#FAF9F6]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-[#1B4332]">
                  Expected Impact &amp; Roadmap
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                  Built to benefit kitchens, families, and local NGOs together.
                </h2>
              </div>
            </Reveal>

            {/* Impact Strip */}
            <Reveal delayMs={60}>
              <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
                {[
                  {
                    icon: Leaf,
                    title: 'Less Food Waste',
                    desc: 'Diverts fresh closing-hour trays away from bins.',
                  },
                  {
                    icon: Utensils,
                    title: 'Affordable Meals for Students & Families',
                    desc: '50–60% savings on clean, nearby evening food.',
                  },
                  {
                    icon: Store,
                    title: 'Extra Revenue Recovered',
                    desc: 'Turns unsold inventory into predictable weekly payouts.',
                  },
                  {
                    icon: HeartHandshake,
                    title: 'Donate-a-Meal NGO Option',
                    desc: 'Optional ₹30 checkout add-on sponsors local meals.',
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.title} className="p-5">
                      <Icon className="h-4 w-4 text-[#D96B27]" />
                      <h3 className="mt-3 text-sm font-bold text-[#1C1917]">{stat.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{stat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {/* Horizontal 4-Phase Roadmap */}
            <Reveal delayMs={120}>
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {ROADMAP_PHASES.map((item, idx) => (
                  <div
                    key={item.phase}
                    className={`relative rounded-xl border p-5 ${
                      item.active
                        ? 'border-[#1B4332] bg-[#ECF3EF]/60'
                        : 'border-[#E5E7EB] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-mono font-bold ${
                          item.active ? 'text-[#1B4332]' : 'text-[#57534E]'
                        }`}
                      >
                        {item.phase}
                      </span>
                      {idx < ROADMAP_PHASES.length - 1 && (
                        <ArrowRight
                          className="hidden h-3.5 w-3.5 text-[#A8A29E] lg:block"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#1C1917]">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{item.note}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 8. Final CTA Banner */}
        <section id="partner" className="scroll-mt-16 bg-[#1B4332] text-[#FAF9F6]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                    Ready to rescue tonight&apos;s dinner?
                  </h2>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#FAF9F6]/85">
                    Sign in once to reserve fresh evening meals near you, or register your bakery,
                    cafe, or restaurant with zero subscription fees in the pilot.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={hasSavedCustomerSession ? onExploreDeals : onOpenCustomerSignIn}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D96B27] px-6 py-3 text-sm font-semibold text-white hover:bg-[#BE581A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {hasSavedCustomerSession ? 'Continue to Deals' : 'Sign In / Join Savora'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenShopSignup}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#FAF9F6]/50 px-6 py-3 text-sm font-semibold text-[#FAF9F6] hover:bg-[#FAF9F6]/10 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Partner as a Shop
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#E5E7EB] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5">
            <SavoraEmblem
              className="h-6 w-6 shrink-0"
              creamColor="#1B4332"
              terracottaColor="#D96B27"
            />
            <span className="text-sm font-bold text-[#1B4332]">Savora</span>
            <span aria-hidden="true" className="text-[#A8A29E]">
              ·
            </span>
            <span className="text-xs text-[#57534E]">Savor + Save</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#57534E]">
            <a href="#how-it-works" className="hover:text-[#1B4332] transition-colors">
              How It Works
            </a>
            <a href="#for-shops" className="hover:text-[#1B4332] transition-colors">
              For Shops
            </a>
            <a href="#safety" className="hover:text-[#1B4332] transition-colors">
              Safety
            </a>
            <a href="#impact" className="hover:text-[#1B4332] transition-colors">
              Impact
            </a>
            <button
              type="button"
              onClick={onExploreDeals}
              className="hover:text-[#1B4332] transition-colors cursor-pointer"
            >
              Marketplace
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#57534E]">
            <div className="inline-flex items-center gap-1.5" role="group" aria-label="Language">
              {(
                [
                  { id: 'en', label: 'EN' },
                  { id: 'te', label: 'తెలుగు' },
                  { id: 'hi', label: 'हिंदी' },
                ] as const
              ).map((item, idx) => (
                <span key={item.id} className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeLanguage(item.id)}
                    className={`cursor-pointer transition-colors ${
                      language === item.id
                        ? 'font-bold text-[#1B4332]'
                        : 'hover:text-[#1B4332]'
                    }`}
                  >
                    {item.label}
                  </button>
                  {idx < 2 && <span aria-hidden="true">|</span>}
                </span>
              ))}
            </div>
            <span aria-hidden="true" className="text-[#D6D3D1]">
              ·
            </span>
            <button
              type="button"
              onClick={onReplayIntro}
              className="font-medium text-[#1B4332] underline-offset-4 hover:underline cursor-pointer"
            >
              Replay Intro
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
