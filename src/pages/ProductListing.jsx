export default function ProductListing() {
  return (
    <section aria-labelledby="product-listing-heading" className="space-y-4">
      <div className="border-b border-[var(--color-border)] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-racing-red)]">
          Route: /
        </p>
        <h1
          id="product-listing-heading"
          className="text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1"
        >
          1:64 Diecast Catalogue
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2 max-w-2xl">
          Placeholder for the SCALE64 Product Listing page. Catalogue data, filters, and product cards will be added in upcoming phases.
        </p>
      </div>
    </section>
  );
}
