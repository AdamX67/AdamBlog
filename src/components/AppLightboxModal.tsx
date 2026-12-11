import {ArrowUpRight, Check, Copy, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {type AppShowcaseItem} from '../data/siteData';
import {ResilientImage} from './ResilientImage';

interface AppLightboxModalProps {
  app: AppShowcaseItem | null;
  onClose: () => void;
}

export function AppLightboxModal({app, onClose}: AppLightboxModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!app) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [app, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [app]);

  if (!app) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(app.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-app-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#141416] border border-[#E4E4E7] dark:border-[#27272A] p-5 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E4E4E7] dark:border-[#27272A]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <span className="font-mono tabular-nums text-[#111111] dark:text-[#F4F4F5]">
                {app.index}
              </span>
              <span aria-hidden="true">·</span>
              <span>{app.category}</span>
              <span aria-hidden="true">·</span>
              <span>{app.host}</span>
            </div>
            <h3
              id="lightbox-app-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5]"
            >
              {app.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close app details"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1C1F] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          <div className="md:col-span-6 aspect-[4/3] overflow-hidden rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B]">
            <ResilientImage
              src={app.imageSrc}
              alt={app.imageAlt}
              fallbackLabel={app.name}
              className="h-full w-full object-cover dark:brightness-95"
            />
          </div>

          <div className="md:col-span-6 space-y-5">
            <p className="text-[15px] leading-[1.65] text-[#52525B] dark:text-[#A1A1AA]">
              {app.details}
            </p>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium text-[#111111] dark:text-[#F4F4F5]">
                Highlights
              </p>
              <ul className="space-y-2 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                {app.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1 w-1 rounded-full bg-[#2563EB] dark:bg-[#60A5FA] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">Live address</p>
              <p className="mt-1 font-mono text-xs sm:text-sm text-[#111111] dark:text-[#F4F4F5] break-all">
                {app.domain}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[#E4E4E7] dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-medium text-[#111111] dark:text-[#F4F4F5] border border-[#E4E4E7] dark:border-[#27272A] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#111111] dark:hover:border-[#52525B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" aria-hidden="true" />
                <span>Copy URL</span>
              </>
            )}
          </button>

          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
          >
            <span>Launch {app.name}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
