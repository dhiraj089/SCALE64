# Thought Process — SCALE64

## Why I Selected Diecast Collectible Cars

For an e-commerce assignment where colour variants, pricing tiers, and visual polish all matter, 1:64 diecast collectible cars turned out to be an ideal domain. Unlike generic apparel or placeholder gadgets, diecast models naturally span clear categories (JDM, Vintage, Supercars, Formula 1, Hypercars, Muscle Cars), realistic Indian price points from ₹599 up to ₹4,399 (which exercises both the ₹999 free-delivery threshold and the ₹5,000 COD cap naturally), and meaningful colour/livery variants where switching from Bayside Blue to Midnight Purple II or Rosso Corsa to Giallo Modena visibly changes the exact product photograph.

## My Design Direction

I wanted SCALE64 to feel like a focused specialty storefront rather than a noisy marketplace. I anchored the visual system on a warm ivory background (`#FCF8F3`), deep navy typography (`#08172D`), and racing red (`#C81016`) reserved for primary CTAs, active indicators, and prices. Pairing `Anton` italic for the wordmark, `Barlow Condensed` for headings, and `Inter` for body copy and tabular prices gave the pages a motorsport editorial character while keeping price breakdowns and forms easy to scan.

## Why I Chose React and Vite

React 19 with Vite 8 gave me a fast feedback loop, clean component boundaries across the five routes, and straightforward static deployment to Vercel via `vercel.json` SPA rewrites. Tailwind CSS v4 with custom CSS variables in `src/styles/index.css` made it easy to keep spacing, borders, and colours consistent across every screen without maintaining a large custom CSS architecture.

## How I Handled Cart Persistence

Cart items, the applied coupon code, wishlisted product IDs, saved delivery addresses, and the last completed order snapshot are all persisted to `localStorage` through a small defensive wrapper (`src/utils/storage.js`) that safely handles missing keys, malformed JSON, or restricted storage environments. On initial hydration in `CartContext`, stored cart items are normalized against `products.json` so prices, variant images, and stock limits always stay valid, and any saved coupon is re-validated against the hydrated subtotal before being restored. Sensitive payment fields (card number, expiry, CVV) are intentionally kept only in React component state and cleared immediately when an order completes.

## How I Maintained Consistent Pricing

Early on, I noticed how easy it is for Shopping Bag, Coupons, Checkout, and Order Confirmation to disagree by a few rupees if each screen computes totals independently. To prevent that, I centralized all pricing math in a single pure function—`calculateOrderPricing` in `src/utils/pricing.js`. Every screen consumes the same derived `pricing` object from `CartContext`, and on checkout completion, Checkout freezes an immutable snapshot of that exact pricing object into `lastOrder` so Order Confirmation displays the exact amounts that were paid even after the bag is cleared.

## How Colour Variants Work

Each product in `src/data/products.json` defines an array of variants with an `id`, display `name`, swatch `hex` (plus optional `accentHex` for two-tone/F1 liveries), `colorFamily`, `stock`, and its own local `.webp` image path. Cart items are keyed by `${productId}::${variantId}`, which lets a collector add two different colours of the same car as separate line items, or switch a car's colour directly inside the Shopping Bag. If switching a variant matches a colour already in the bag, `updateItemVariant` merges the quantities and clamps them to the variant's available stock. I also kept `selectedVariantsByProduct` in `StorefrontContext` so picking a colour in the preview modal reflects on the product card as well.

## Mobile Responsiveness

I designed the layouts mobile-first and verified all five screens across `360px`, `390px`, `768px`, `1024px`, and `1440px`. Key mobile adjustments include:
- A dedicated full-width search bar and slide-out navigation drawer below `lg`.
- Converting the product preview modal into a bottom sheet on small viewports.
- Moving the Shopping Bag variant dropdown, quantity stepper, and remove action into a dedicated bottom control row on mobile cards.
- Making Checkout's saved address text span full width underneath the header row so narrow screens (`360px`–`390px`) don't squeeze address lines, and adding bottom padding to the footer on `/checkout` so the sticky mobile Pay bar never covers `"Made with ❤️ by Dhiraj Jadhav"`.

## Actual Technical Trade-Offs

- **Context API instead of Redux/Zustand**: Four focused contexts (`CartContext`, `WishlistContext`, `StorefrontContext`, `ToastContext`) kept dependencies minimal and easy to follow for a 5-page storefront, at the cost of slightly more boilerplate than a store library would have at larger scale.
- **Synchronous static JSON catalog**: Importing `products.json` directly makes filtering, sorting, and variant resolution instant with zero network latency, though it means the product grid doesn't simulate artificial API loading delays (individual card images still show pulse skeletons until loaded).
- **Single JS bundle**: I kept Vite's default single-chunk output (~170 kB gzipped) rather than adding `React.lazy` boundaries and Suspense fallbacks for every route, prioritizing instant route transitions over splitting a relatively small app.

## What I Would Improve With Additional Time

- Add a Vitest unit test suite covering `pricing.js`, `paymentValidation.js`, and `productFilters.js`, plus a Playwright E2E suite in GitHub Actions.
- Split Checkout and Order Success into lazy-loaded route chunks and move the context hooks into dedicated files to eliminate the remaining `react-refresh/only-export-components` lint warnings.
- Add dedicated `/product/:id` URLs so specific car liveries can be bookmarked or shared directly, along with a local order history view for past orders.
