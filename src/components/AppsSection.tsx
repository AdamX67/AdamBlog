import {ArrowUpRight, Bug, Check, Copy, Maximize2} from 'lucide-react';
import {useState} from 'react';
import {type AppShowcaseItem, MY_APPS} from '../data/siteData';
import {type BugAppTarget} from '../types/bugs';
import {ResilientImage} from './ResilientImage';

interface AppsSectionProps {
  onSelectApp: (app: AppShowcaseItem) => void;
  onReportAppBug: (target: BugAppTarget) => void;
}

export function AppsSection({onSelectApp, onReportAppBug}: AppsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyUrl = async (app: AppShowcaseItem) => {
    try {
      await navigator.clipboard.writeText(app.url);
      setCopiedId(app.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === app.id ? null : current));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section
      id="apps"
      className="border-t border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#111113] py-20 sm:py-28 transition-colors duration-150"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-12">
          <div>
            <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
              Live on the web
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5] [text-wrap:balance]">
              My Apps
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA] max-w-[44ch]">
            Things I&apos;ve vibe-coded and put online. Open either link directly in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {MY_APPS.map((app) => {
            const isCopied = copiedId === app.id;
            const bugTarget: BugAppTarget =
              app.name === 'Castale' ? 'Castale' : 'Snakebyte';
            return (
              <article
                key={app.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] p-5 sm:p-6 transition-colors duration-150 hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectApp(app)}
                    aria-label={`Preview ${app.name} details`}
                    className="relative block w-full aspect-[4/3] overflow-hidden rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#141416] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
                  >
                    <ResilientImage
                      src={app.imageSrc}
                      alt={app.imageAlt}
                      fallbackLabel={app.name}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] dark:brightness-95"
                    />
                  </button>

                  <div className="mt-6 flex items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    <span className="font-mono tabular-nums text-[#111111] dark:text-[#F4F4F5]">
                      {app.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{app.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{app.host}</span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5]">
                      {app.name}
                    </h3>
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] hover:underline underline-offset-4 break-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
                    >
                      {app.domain}
                    </a>
                  </div>

                  <p className="mt-3 text-[15px] leading-[1.6] text-[#52525B] dark:text-[#A1A1AA]">
                    {app.summary}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E4E4E7] dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 px-4 py-2 text-sm font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
                  >
                    <span>Open {app.name}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectApp(app)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-[#111111] dark:text-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E4E4E7]/60 dark:hover:bg-[#27272A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
                    >
                      <Maximize2
                        className="h-3.5 w-3.5 text-[#52525B] dark:text-[#A1A1AA]"
                        aria-hidden="true"
                      />
                      <span>Details</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(app)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E4E4E7]/60 dark:hover:bg-[#27272A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
                    >
                      {isCopied ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]"
                            aria-hidden="true"
                          />
                          <span className="text-[#111111] dark:text-[#F4F4F5]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onReportAppBug(bugTarget)}
                      aria-label={`Report a bug in ${app.name}`}
                      className="inline-flex min-h-[42px] items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E4E4E7]/60 dark:hover:bg-[#27272A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
                    >
                      <Bug className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Report bug</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
