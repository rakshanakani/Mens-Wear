export default function BrandLogo({ variant = 'dark', size = 'md' }) {
  const isLight = variant === 'light';
  const strokeColor = isLight ? '#ffffff' : '#1c1917';
  const textColor = isLight ? 'text-white' : 'text-stone-900';
  const iconSize = size === 'sm' ? 'h-6 w-8' : 'h-8 w-11';
  const textSize = size === 'sm' ? 'text-base' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Geometric interlocking crown / W-V emblem */}
      <svg
        viewBox="0 0 120 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSize}
        aria-hidden="true"
      >
        <path
          d="M12 10 L26 56 L44 64 L60 30 L76 64 L94 56 L108 10 L82 44 L60 22 L38 44 Z"
          stroke={strokeColor}
          strokeWidth="6"
          strokeLinejoin="miter"
          strokeLinecap="square"
        />
        <path
          d="M44 46 L60 62 L76 46"
          stroke="#c87d43"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`font-sans ${textSize} font-bold tracking-[0.2em] uppercase ${textColor}`}>
        WEAR<span className="text-brand-600">VIBE</span>
      </span>
    </span>
  );
}
