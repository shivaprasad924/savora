import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface SplashIntroProps {
  onComplete: () => void;
}

export function SavoraEmblem({
  className = 'h-12 w-12',
  creamColor = '#FAF9F6',
  terracottaColor = '#D96B27',
  animate = false,
}: {
  className?: string;
  creamColor?: string;
  terracottaColor?: string;
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Clean geometric plate rim */}
      <circle
        cx="32"
        cy="34"
        r="22"
        stroke={creamColor}
        strokeWidth="2.5"
        className={animate ? 'animate-savora-stroke' : undefined}
      />
      {/* Inner curved plate horizon */}
      <path
        d="M16 38C18.5 45.5 24.8 50 32 50C39.2 50 45.5 45.5 48 38"
        stroke={creamColor}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Minimal geometric leaf in Warm Terracotta */}
      <path
        d="M32 38C32 24 41 14 51 13C49.5 24 42 35 32 38Z"
        fill={terracottaColor}
        className={animate ? 'animate-savora-enter' : undefined}
      />
      {/* Leaf central vein */}
      <path
        d="M32 38C36 31 41.5 24.5 47 18.5"
        stroke={creamColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Quiet grounding bowl dot */}
      <circle cx="25" cy="28" r="3" fill={creamColor} opacity="0.92" />
    </svg>
  );
}

export function SplashIntro({ onComplete }: SplashIntroProps) {
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    setExiting((prev) => {
      if (prev) return prev;
      window.setTimeout(onComplete, 720);
      return true;
    });
  }, [onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdMs = prefersReduced ? 450 : 2200;
    const timer = window.setTimeout(dismiss, holdMs);
    return () => window.clearTimeout(timer);
  }, [dismiss]);

  return (
    <div
      role="region"
      aria-label="Savora introduction"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#1B4332] text-[#FAF9F6] px-6 py-8 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Top bar with subtle Skip action */}
      <div className="flex w-full max-w-7xl items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-[#FAF9F6]/70">
          Secunderabad · Hyderabad
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FAF9F6]/85 hover:text-[#FAF9F6] transition-colors cursor-pointer whitespace-nowrap"
        >
          Skip
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Centerpiece Logo & Tagline */}
      <div className="flex max-w-2xl flex-col items-center text-center">
        <div className="mb-5">
          <SavoraEmblem className="h-20 w-20 sm:h-24 sm:w-24" animate />
        </div>
        <h1 className="animate-savora-enter text-5xl sm:text-6xl font-bold tracking-tight text-[#FAF9F6]">
          Savora
        </h1>
        <p className="animate-savora-enter-delay mt-4 max-w-xl text-base sm:text-xl leading-relaxed text-[#FAF9F6]/88 text-balance">
          <span className="font-semibold text-[#D96B27]">Savor + Save</span> — Turn today&apos;s
          unsold food into tonight&apos;s deal.
        </p>
      </div>

      {/* Quiet bottom progress hairline */}
      <div className="flex w-full max-w-xs flex-col items-center gap-2">
        <div className="h-[1px] w-full bg-[#FAF9F6]/20" />
        <p className="text-[11px] font-medium tracking-wide text-[#FAF9F6]/65">
          Fresh surplus food marketplace
        </p>
      </div>
    </div>
  );
}
