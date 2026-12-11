import {ArrowDownRight, Check, Copy, RefreshCw} from 'lucide-react';
import {useState} from 'react';
import {HERO_IMAGE, IDENTITY_ANGLES, SITE_EMAIL} from '../data/siteData';
import {type ThemeMode} from '../hooks/useTheme';
import {ResilientImage} from './ResilientImage';
import {ThemeToggle} from './ThemeToggle';

interface HeroSectionProps {
  onExploreApps: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

export function HeroSection({
  onExploreApps,
  theme,
  onThemeChange,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const activeAngle = IDENTITY_ANGLES[activeIndex];

  const handleCycleAngle = () => {
    setActiveIndex((prev) => (prev + 1) % IDENTITY_ANGLES.length);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section
      id="intro"
      className="mx-auto max-w-[1200px] px-6 sm:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24"
    >
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#2563EB] dark:text-[#60A5FA]">
          Hi, I&apos;m Adam.
        </p>
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-12">
        <div className="lg:col-span-6 flex flex-col justify-between gap-10">
          <div className="space-y-6">
            <div className="space-y-5">
              <h1
                key={activeAngle.id}
                className="font-display text-[clamp(2.6rem,5.2vw,4.35rem)] font-bold leading-[1.1] tracking-[-0.01em] text-[#111111] dark:text-[#F4F4F5] [text-wrap:balance]"
              >
                {activeAngle.statement}
              </h1>

              <p className="text-base sm:text-[17px] leading-[1.65] text-[#52525B] dark:text-[#A1A1AA] max-w-[48ch]">
                {activeAngle.subline}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="How Adam describes what he builds"
                className="inline-flex items-center gap-1 p-1 bg-[#F4F4F5] dark:bg-[#1C1C1F] border border-transparent dark:border-[#27272A] rounded-lg"
              >
                {IDENTITY_ANGLES.map((angle, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={angle.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveIndex(idx)}
                      className={`min-h-[36px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
                        isActive
                          ? 'bg-white dark:bg-[#27272A] text-[#111111] dark:text-[#F4F4F5] shadow-xs'
                          : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
                      }`}
                    >
                      {angle.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCycleAngle}
                aria-label="Next line"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1C1F] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onExploreApps}
              className="inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 text-sm font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
            >
              <span>See my apps</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111111] dark:text-[#F4F4F5] border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#141416] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#111111] dark:hover:border-[#52525B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <span>Copied email</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] bg-[#F4F4F5] dark:bg-[#141416]">
            <ResilientImage
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fallbackLabel="Adam's Workspace"
              className="h-full w-full object-cover dark:brightness-95"
            />
          </div>
        </div>
      </div>

      <div className="mt-14 pt-8 border-t border-[#E4E4E7] dark:border-[#27272A] grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        <div>
          <p className="font-mono text-2xl font-medium tabular-nums text-[#111111] dark:text-[#F4F4F5]">
            02
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Live apps — Castale &amp; Snakebyte
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#F4F4F5]">
            Cloudflare Workers
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Fast edge links that open anywhere
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#F4F4F5]">
            Minimal by default
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Clean screens built straight from the vibe
          </p>
        </div>
      </div>
    </section>
  );
}
