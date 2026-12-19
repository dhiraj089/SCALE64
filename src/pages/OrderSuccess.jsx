export default function OrderSuccess() {
  return (
    <section aria-labelledby="order-success-heading" className="space-y-4">
      <div className="border-b border-[var(--color-border)] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-success-green)]">
          Route: /success
        </p>
        <h1
          id="order-success-heading"
          className="text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1"
        >
          Order Confirmation
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2 max-w-2xl">
          Placeholder for the SCALE64 Order Confirmation page. Order receipt details will be displayed here in upcoming phases.
        </p>
      </div>
    </section>
  );
}
