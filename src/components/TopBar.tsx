interface TopBarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  {id: 'intro', label: 'Intro'},
  {id: 'approach', label: 'Approach'},
  {id: 'apps', label: 'Apps'},
  {id: 'say-hi', label: 'Say Hi'},
];

export function TopBar({onNavigate}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 bg-[#FAFAFA]/90 dark:bg-[#0A0A0B]/90 backdrop-blur-md border-b border-[#E4E4E7] dark:border-[#27272A] transition-colors duration-150">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-6 sm:px-8">
        <a
          href="#intro"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('intro');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#111111] dark:text-[#F4F4F5] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
        >
          adam<span className="text-[#2563EB] dark:text-[#60A5FA]">.</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              className="py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111111] dark:hover:text-[#F4F4F5] underline-offset-4 hover:underline decoration-[#2563EB] dark:decoration-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('apps')}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-white dark:text-[#111111] bg-[#111111] dark:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2563EB] dark:hover:bg-[#3B82F6] dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] cursor-pointer"
          >
            Explore Apps
          </button>
        </div>
      </div>
    </header>
  );
}
