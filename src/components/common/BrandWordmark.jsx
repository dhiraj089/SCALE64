export default function BrandWordmark({ className = 'text-2xl sm:text-3xl' }) {
  return (
    <span
      className={`wordmark-scale64 inline-flex items-baseline select-none uppercase ${className}`}
      aria-label="SCALE64"
    >
      <span className="text-[var(--color-primary-navy)]">SCALE</span>
      <span className="text-[var(--color-racing-red)]">64</span>
    </span>
  );
}
