/**
 * Smooth 60fps cloth-inspired animated background:
 * Flowing silk/fabric wave ribbons + warm peach/stone gradient mesh + subtle woven linen grid.
 * Respects prefers-reduced-motion and preserves foreground text readability.
 */
export default function AnimatedBackground({ variant = 'light' }) {
  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        isDark ? 'bg-stone-950' : 'bg-[#fdf6ec]'
      }`}
    >
      {/* Subtle woven fabric thread pattern */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #1c1917 0, #1c1917 1px, transparent 0, transparent 50%), repeating-linear-gradient(-45deg, #1c1917 0, #1c1917 1px, transparent 0, transparent 50%)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Warm peach/amber silk glow orbs */}
      <div
        className={`animate-float-slow absolute -top-32 -right-24 h-[460px] w-[460px] rounded-full blur-3xl ${
          isDark ? 'bg-amber-600/20' : 'bg-amber-300/45'
        }`}
      />
      <div
        className={`animate-float-reverse absolute -bottom-36 -left-24 h-[500px] w-[500px] rounded-full blur-3xl ${
          isDark ? 'bg-stone-700/30' : 'bg-orange-200/50'
        }`}
      />

      {/* Flowing Silk / Cloth Ribbon Waves */}
      <svg
        viewBox="0 0 1440 500"
        fill="none"
        preserveAspectRatio="none"
        className="animate-cloth-wave absolute -bottom-10 left-[-5%] h-[65%] w-[110%] opacity-60"
      >
        <path
          d="M0,220 C240,120 480,320 720,220 C960,120 1200,300 1440,200 L1440,500 L0,500 Z"
          fill="url(#silkGrad1)"
        />
        <defs>
          <linearGradient id="silkGrad1" x1="0" y1="0" x2="1440" y2="500" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDark ? '#b36630' : '#f3d5b5'} stopOpacity="0.35" />
            <stop offset="50%" stopColor={isDark ? '#44403c' : '#fde8cd'} stopOpacity="0.45" />
            <stop offset="100%" stopColor={isDark ? '#c87d43' : '#f5cba7'} stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </svg>

      <svg
        viewBox="0 0 1440 500"
        fill="none"
        preserveAspectRatio="none"
        className="animate-cloth-wave-slow absolute -bottom-16 left-[-5%] h-[55%] w-[110%] opacity-50"
      >
        <path
          d="M0,280 C300,360 600,140 900,260 C1150,350 1320,210 1440,260 L1440,500 L0,500 Z"
          fill="url(#silkGrad2)"
        />
        <defs>
          <linearGradient id="silkGrad2" x1="1440" y1="0" x2="0" y2="500" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDark ? '#c87d43' : '#e7c6a5'} stopOpacity="0.35" />
            <stop offset="100%" stopColor={isDark ? '#292524' : '#ffffff'} stopOpacity="0.4" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
