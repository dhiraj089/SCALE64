export default function ShoppingBag() {
  return (
    <section aria-labelledby="shopping-bag-heading" className="space-y-4">
      <div className="border-b border-[var(--color-border)] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-racing-red)]">
          Route: /bag
        </p>
        <h1
          id="shopping-bag-heading"
          className="text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1"
        >
          Shopping Bag
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2 max-w-2xl">
          Placeholder for the SCALE64 Shopping Bag page. Cart items, quantity controls, and order summary will be implemented in upcoming phases.
        </p>
      </div>
    </section>
  );
}
