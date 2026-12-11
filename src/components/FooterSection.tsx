import {ArrowUp, ArrowUpRight, Check, Copy} from 'lucide-react';
import {useState} from 'react';
import {MY_APPS, SITE_EMAIL} from '../data/siteData';
import {type ThemeMode} from '../hooks/useTheme';
import {ThemeToggle} from './ThemeToggle';

interface FooterSectionProps {
  onBackToTop: () => void;
  onOpenBugReport: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

export function FooterSection({
  onBackToTop,
  onOpenBugReport,
  theme,
  onThemeChange,
}: FooterSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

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
    <footer
      id="say-hi"
      className="border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#0A0A0B] transition-colors duration-150"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8 pt-16 pb-24 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-14 border-b border-[#E4E4E7] dark:border-[#27272A]">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
              Say hi
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5] [text-wrap:balance]">
              Got an idea worth building?
            </h2>
            <p className="text-[15px] text-[#52525B] dark:text-[#A1A1AA] max-w-[46ch]">
              Drop a note anytime—always happy to chat about web experiments, minimal interfaces, or new apps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${SITE_EMAIL}`}
              className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
            >
              <span>{SITE_EMAIL}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111111] dark:text-[#F4F4F5] border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#141416] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#111111] dark:hover:border-[#52525B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#52525B] dark:text-[#A1A1AA]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-display font-semibold text-[#111111] dark:text-[#F4F4F5]">
              adam.
            </span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} Adam</span>
            <span aria-hidden="true">·</span>
            <ThemeToggle theme={theme} onChange={onThemeChange} />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {MY_APPS.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111111] dark:hover:text-[#F4F4F5] underline-offset-4 hover:underline decoration-[#2563EB] dark:decoration-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
              >
                {app.name}
              </a>
            ))}

            <button
              type="button"
              onClick={onOpenBugReport}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111111] dark:hover:text-[#F4F4F5] underline-offset-4 hover:underline decoration-[#2563EB] dark:decoration-[#60A5FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
            >
              Report a bug
            </button>

            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[#111111] dark:text-[#F4F4F5] font-medium transition-colors duration-150 hover:text-[#2563EB] dark:hover:text-[#60A5FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
