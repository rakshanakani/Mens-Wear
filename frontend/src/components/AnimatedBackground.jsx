/**
 * Smooth 60fps CSS gradient mesh with floating blurred shapes.
 * Uses GPU-accelerated transform/opacity keyframes and respects prefers-reduced-motion.
 */
export default function AnimatedBackground({ variant = 'light' }) {
  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        isDark ? 'bg-stone-950' : 'bg-stone-50'
      }`}
    >
      {/* Top-right warm amber/terracotta orb */}
      <div
        className={`animate-float-slow absolute -top-32 -right-24 h-[440px] w-[440px] rounded-full blur-3xl ${
          isDark ? 'bg-amber-600/20' : 'bg-amber-300/35'
        }`}
      />
      {/* Bottom-left slate/indigo orb */}
      <div
        className={`animate-float-reverse absolute -bottom-32 -left-24 h-[480px] w-[480px] rounded-full blur-3xl ${
          isDark ? 'bg-stone-700/30' : 'bg-stone-300/45'
        }`}
      />
      {/* Center-right subtle bronze glow */}
      <div
        className={`animate-float-slow absolute top-1/3 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full blur-3xl ${
          isDark ? 'bg-orange-500/10' : 'bg-orange-200/30'
        }`}
        style={{ animationDelay: '-6s' }}
      />
    </div>
  );
}
