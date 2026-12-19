export default function Coupons() {
  return (
    <section aria-labelledby="coupons-heading" className="space-y-4">
      <div className="border-b border-[var(--color-border)] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-racing-red)]">
          Route: /coupons
        </p>
        <h1
          id="coupons-heading"
          className="text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1"
        >
          Collector Coupons
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2 max-w-2xl">
          Placeholder for the SCALE64 Coupons page. Promotional codes and discount rules will be added in upcoming phases.
        </p>
      </div>
    </section>
  );
}
