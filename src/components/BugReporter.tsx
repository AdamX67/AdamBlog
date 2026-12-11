import {
  Bug,
  CheckCircle2,
  CircleAlert,
  Loader2,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useMemo, useState} from 'react';
import {
  BUG_APP_TARGETS,
  BUG_SEVERITIES,
  type BugAppTarget,
  type BugReport,
  type BugSeverity,
  type BugStatus,
} from '../types/bugs';

interface BugReporterProps {
  isOpen: boolean;
  initialTarget: BugAppTarget;
  onOpen: (target?: BugAppTarget) => void;
  onClose: () => void;
}

type ModalTab = 'report' | 'feed';
type FeedFilter = 'All' | BugAppTarget;

function formatRelativeTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return 'just now';
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function BugReporter({
  isOpen,
  initialTarget,
  onOpen,
  onClose,
}: BugReporterProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('report');
  const [appTarget, setAppTarget] = useState<BugAppTarget>(initialTarget);
  const [severity, setSeverity] = useState<BugSeverity>('Medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');

  const [bugs, setBugs] = useState<BugReport[]>([]);
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('All');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setAppTarget(initialTarget);
  }, [initialTarget]);

  const fetchBugs = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/api/bugs');
      if (!response.ok) {
        throw new Error('Failed to load reports');
      }
      const data = (await response.json()) as {bugs?: BugReport[]};
      setBugs(Array.isArray(data.bugs) ? data.bugs : []);
    } catch {
      setLoadError('Could not load bug reports right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBugs();

    const source = new EventSource('/api/bugs/stream');

    const handleCreated = (event: MessageEvent<string>) => {
      try {
        const incoming = JSON.parse(event.data) as BugReport;
        setBugs((prev) => {
          if (prev.some((item) => item.id === incoming.id)) {
            return prev;
          }
          return [incoming, ...prev].slice(0, 50);
        });
      } catch {
        // Ignore malformed event payloads
      }
    };

    const handleUpdated = (event: MessageEvent<string>) => {
      try {
        const updated = JSON.parse(event.data) as BugReport;
        setBugs((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
      } catch {
        // Ignore malformed event payloads
      }
    };

    source.addEventListener('bug_created', handleCreated as EventListener);
    source.addEventListener('bug_updated', handleUpdated as EventListener);

    return () => {
      source.removeEventListener('bug_created', handleCreated as EventListener);
      source.removeEventListener('bug_updated', handleUpdated as EventListener);
      source.close();
    };
  }, [fetchBugs]);

  useEffect(() => {
    if (!isOpen) {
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
  }, [isOpen, onClose]);

  const openCount = useMemo(
    () => bugs.filter((item) => item.status === 'Open').length,
    [bugs],
  );

  const filteredBugs = useMemo(() => {
    if (feedFilter === 'All') {
      return bugs;
    }
    return bugs.filter((item) => item.appTarget === feedFilter);
  }, [bugs, feedFilter]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedReporter = reporterName.trim();

    if (trimmedTitle.length < 3) {
      setSubmitError('Please add a short title (at least 3 characters).');
      return;
    }
    if (trimmedDescription.length < 5) {
      setSubmitError('Please add a few words describing what happened.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/bugs', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          appTarget,
          severity,
          title: trimmedTitle,
          description: trimmedDescription,
          reporterName: trimmedReporter || 'Anonymous',
          pageUrl: window.location.pathname + window.location.hash,
        }),
      });

      const payload = (await response.json()) as {
        bug?: BugReport;
        error?: string;
      };

      if (!response.ok || !payload.bug) {
        setSubmitError(payload.error || 'Could not submit bug report.');
        return;
      }

      const created = payload.bug;
      setBugs((prev) =>
        prev.some((item) => item.id === created.id) ? prev : [created, ...prev],
      );
      setTitle('');
      setDescription('');
      setSeverity('Medium');
      setSubmitSuccess(true);
    } catch {
      setSubmitError('Network error while sending bug report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (bug: BugReport) => {
    const nextStatus: BugStatus = bug.status === 'Open' ? 'Resolved' : 'Open';
    setUpdatingId(bug.id);
    try {
      const response = await fetch(`/api/bugs/${encodeURIComponent(bug.id)}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status: nextStatus}),
      });
      if (!response.ok) {
        return;
      }
      const payload = (await response.json()) as {bug?: BugReport};
      if (payload.bug) {
        const updated = payload.bug;
        setBugs((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <div className="fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => onOpen('Personal Site')}
          aria-label="Open live bug reporter"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-4 py-2.5 text-sm font-medium text-[#111111] dark:text-[#F4F4F5] shadow-md transition-colors duration-150 hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#60A5FA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
        >
          <Bug className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
          <span>Report a bug</span>
          {openCount > 0 && (
            <>
              <span aria-hidden="true" className="text-[#A1A1AA] dark:text-[#52525B]">
                ·
              </span>
              <span className="font-mono text-xs tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                {openCount}
              </span>
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bug-reporter-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6 backdrop-blur-xs"
          onClick={onClose}
        >
          <div
            className="relative flex w-full max-w-2xl max-h-[88vh] flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#141416] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-7 sm:pt-6 border-b border-[#E4E4E7] dark:border-[#27272A]">
              <div>
                <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                  Live bug reports
                </p>
                <h2
                  id="bug-reporter-title"
                  className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5]"
                >
                  Spot something broken?
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close bug reporter"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1C1F] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 pt-4 sm:px-7">
              <div
                role="tablist"
                aria-label="Bug reporter sections"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1C1F] border border-[#E4E4E7] dark:border-[#27272A]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'report'}
                  onClick={() => setActiveTab('report')}
                  className={`min-h-[36px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
                    activeTab === 'report'
                      ? 'bg-white dark:bg-[#27272A] text-[#111111] dark:text-[#F4F4F5] shadow-xs'
                      : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  Submit a bug
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'feed'}
                  onClick={() => setActiveTab('feed')}
                  className={`min-h-[36px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
                    activeTab === 'feed'
                      ? 'bg-white dark:bg-[#27272A] text-[#111111] dark:text-[#F4F4F5] shadow-xs'
                      : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  Live feed{' '}
                  <span className="font-mono tabular-nums text-xs opacity-75">
                    ({bugs.length})
                  </span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {activeTab === 'report' ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <span className="block text-xs font-medium text-[#111111] dark:text-[#F4F4F5] mb-2">
                        Where is the bug?
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {BUG_APP_TARGETS.map((target) => {
                          const selected = appTarget === target;
                          return (
                            <button
                              key={target}
                              type="button"
                              onClick={() => setAppTarget(target)}
                              aria-pressed={selected}
                              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
                                selected
                                  ? 'border-[#111111] dark:border-[#F4F4F5] bg-[#111111] dark:bg-[#F4F4F5] text-white dark:text-[#111111]'
                                  : 'border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#1C1C1F] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
                              }`}
                            >
                              {target}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#111111] dark:text-[#F4F4F5] mb-2">
                        Severity
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {BUG_SEVERITIES.map((level) => {
                          const selected = severity === level;
                          return (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setSeverity(level)}
                              aria-pressed={selected}
                              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
                                selected
                                  ? 'border-[#2563EB] dark:border-[#60A5FA] bg-[#2563EB] text-white'
                                  : 'border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#1C1C1F] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
                              }`}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="bug-title-input"
                        className="text-xs font-medium text-[#111111] dark:text-[#F4F4F5]"
                      >
                        Short summary
                      </label>
                      <span className="font-mono text-xs tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        {title.length}/120
                      </span>
                    </div>
                    <input
                      id="bug-title-input"
                      type="text"
                      required
                      maxLength={120}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setSubmitSuccess(false);
                      }}
                      placeholder="e.g. Score resets after tapping restart"
                      className="w-full min-h-[44px] rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111111] dark:text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#2563EB] dark:focus:border-[#60A5FA] focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="bug-description-input"
                        className="text-xs font-medium text-[#111111] dark:text-[#F4F4F5]"
                      >
                        What happened?
                      </label>
                      <span className="font-mono text-xs tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        {description.length}/1000
                      </span>
                    </div>
                    <textarea
                      id="bug-description-input"
                      required
                      rows={4}
                      maxLength={1000}
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setSubmitSuccess(false);
                      }}
                      placeholder="Steps to reproduce, device/browser, or what you expected to happen..."
                      className="w-full rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] px-3.5 py-2.5 text-sm leading-relaxed text-[#111111] dark:text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#2563EB] dark:focus:border-[#60A5FA] focus:outline-none resize-y"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bug-reporter-input"
                      className="block text-xs font-medium text-[#111111] dark:text-[#F4F4F5] mb-1.5"
                    >
                      Your name (optional)
                    </label>
                    <input
                      id="bug-reporter-input"
                      type="text"
                      maxLength={60}
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Anonymous"
                      className="w-full min-h-[44px] rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111111] dark:text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#2563EB] dark:focus:border-[#60A5FA] focus:outline-none"
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
                    >
                      <CircleAlert className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {submitSuccess && (
                    <div
                      role="status"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] px-4 py-3 text-sm text-[#111111] dark:text-[#F4F4F5]"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2
                          className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0"
                          aria-hidden="true"
                        />
                        <span>Bug report received live. Thanks for flagging it!</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('feed')}
                        className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        View in live feed
                      </button>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>Submit report</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['All', ...BUG_APP_TARGETS] as FeedFilter[]).map((filter) => {
                        const active = feedFilter === filter;
                        return (
                          <button
                            key={filter}
                            type="button"
                            onClick={() => setFeedFilter(filter)}
                            aria-pressed={active}
                            className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                              active
                                ? 'border-[#111111] dark:border-[#F4F4F5] bg-[#111111] dark:bg-[#F4F4F5] text-white dark:text-[#111111]'
                                : 'border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#1C1C1F] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
                            }`}
                          >
                            {filter}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => void fetchBugs()}
                      className="inline-flex min-h-[34px] items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5] rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {isLoading ? (
                    <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Loading live reports...</span>
                    </div>
                  ) : loadError ? (
                    <div className="py-10 text-center space-y-3">
                      <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
                        {loadError}
                      </p>
                      <button
                        type="button"
                        onClick={() => void fetchBugs()}
                        className="min-h-[40px] px-4 py-2 text-xs font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg cursor-pointer"
                      >
                        Try again
                      </button>
                    </div>
                  ) : filteredBugs.length === 0 ? (
                    <div className="py-12 text-center space-y-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                      <p className="text-sm font-medium text-[#111111] dark:text-[#F4F4F5]">
                        No bug reports here yet.
                      </p>
                      <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                        Found something off? Switch to Submit a bug to log it live.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#E4E4E7] dark:divide-[#27272A] border-t border-[#E4E4E7] dark:border-[#27272A]">
                      {filteredBugs.map((bug) => {
                        const isResolved = bug.status === 'Resolved';
                        const isUpdating = updatingId === bug.id;
                        return (
                          <li key={bug.id} className="py-4 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-[#111111] dark:text-[#F4F4F5]">
                                  {bug.appTarget}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{bug.severity} severity</span>
                                <span aria-hidden="true">·</span>
                                <span>{bug.reporterName}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {formatRelativeTime(bug.createdAt)}
                                </span>
                              </div>

                              <div className="inline-flex items-center gap-1.5 font-medium">
                                {isResolved ? (
                                  <>
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]"
                                      aria-hidden="true"
                                    />
                                    <span className="text-[#111111] dark:text-[#F4F4F5]">
                                      Resolved
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <CircleAlert
                                      className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400"
                                      aria-hidden="true"
                                    />
                                    <span className="text-[#111111] dark:text-[#F4F4F5]">
                                      Open
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="space-y-1">
                                <h3 className="font-display text-base font-semibold text-[#111111] dark:text-[#F4F4F5]">
                                  {bug.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] whitespace-pre-wrap">
                                  {bug.description}
                                </p>
                              </div>

                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => void handleToggleStatus(bug)}
                                className="self-start min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#111111] dark:text-[#F4F4F5] border border-[#E4E4E7] dark:border-[#27272A] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#111111] dark:hover:border-[#52525B] disabled:opacity-50 cursor-pointer"
                              >
                                {isUpdating
                                  ? 'Updating...'
                                  : isResolved
                                    ? 'Reopen'
                                    : 'Mark resolved'}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
