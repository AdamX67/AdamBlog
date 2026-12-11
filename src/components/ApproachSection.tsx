import {APPROACH_ITEMS} from '../data/siteData';

export function ApproachSection() {
  return (
    <section
      id="approach"
      className="mx-auto max-w-[1200px] px-6 sm:px-8 py-20 sm:py-28"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-12 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div>
          <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
            How I build
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5] [text-wrap:balance]">
            Simple ideas, shipped cleanly.
          </h2>
        </div>
        <p className="text-sm sm:text-[15px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA] max-w-[42ch]">
          No sprawling roadmaps or heavy frameworks when a crisp browser app does the job better.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {APPROACH_ITEMS.map((item) => (
          <div key={item.number} className="space-y-3">
            <p className="font-mono text-sm font-medium tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
              {item.number}
            </p>
            <h3 className="font-display text-xl font-semibold tracking-tight text-[#111111] dark:text-[#F4F4F5]">
              {item.title}
            </h3>
            <p className="text-[15px] leading-[1.65] text-[#52525B] dark:text-[#A1A1AA]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
