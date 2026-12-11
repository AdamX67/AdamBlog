import {Moon, Sun} from 'lucide-react';
import {type ThemeMode} from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onChange: (theme: ThemeMode) => void;
}

export function ThemeToggle({theme, onChange}: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1C1F] border border-[#E4E4E7] dark:border-[#27272A]"
    >
      <button
        type="button"
        onClick={() => onChange('light')}
        aria-pressed={theme === 'light'}
        className={`inline-flex min-h-[34px] items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
          theme === 'light'
            ? 'bg-white text-[#111111] shadow-xs'
            : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
        }`}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Light</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('dark')}
        aria-pressed={theme === 'dark'}
        className={`inline-flex min-h-[34px] items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#60A5FA] ${
          theme === 'dark'
            ? 'bg-[#27272A] text-[#F4F4F5] shadow-xs'
            : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F4F4F5]'
        }`}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  );
}
