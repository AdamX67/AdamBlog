const RIBBON_PHRASES = [
  "Hi, I'm Adam",
  "I'm a vibe coder",
  'Castale',
  'Snakebyte',
  'Clean minimal web apps',
  'Shipped on Cloudflare Workers',
];

export function MarqueeRibbon() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#141416] py-3.5 select-none transition-colors duration-150"
    >
      <div className="animate-marquee flex items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0">
            {RIBBON_PHRASES.map((phrase) => (
              <div key={`${dup}-${phrase}`} className="flex items-center shrink-0">
                <span className="px-6 text-sm font-medium tracking-tight text-[#52525B] dark:text-[#A1A1AA] whitespace-nowrap">
                  {phrase}
                </span>
                <span className="text-[#2563EB] dark:text-[#60A5FA] text-sm">·</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
