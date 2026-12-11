import {useState} from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackLabel,
  className = '',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F4F4F5] dark:bg-[#141416] text-[#52525B] dark:text-[#A1A1AA] p-8 select-none ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#2563EB] dark:text-[#60A5FA]"
        >
          <rect
            x="4"
            y="4"
            width="28"
            height="28"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line x1="4" y1="24" x2="32" y2="24" stroke="currentColor" strokeWidth="1.5" />
          <rect x="22" y="10" width="5" height="5" fill="currentColor" />
        </svg>
        <span className="font-display text-sm font-semibold tracking-tight text-[#111111] dark:text-[#F4F4F5]">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
