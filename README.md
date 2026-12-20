# SCALE64

**Live Demo:** https://scale64.vercel.app/  
**Developer Portfolio:** https://dhirajjadhavportfolio.vercel.app/

**SCALE64** is a curated 1:64 diecast collectible car storefront built for the **Quickeee Engineering Assignment**. It opens with a skippable seven-second animated SCALE64 intro (played once per browser session) and delivers a complete five-screen shopping flow—Product Listing, Shopping Bag, Coupons, Checkout & Simulated Payment, and Order Confirmation—with real variant photography, persistent cart state, single-source pricing calculations, and responsive layouts from `360px` mobile to `1440px` desktop.

---

## Quickeee Engineering Assignment

This application was engineered to satisfy the full functional and responsive e-commerce flow for the Quickeee Engineering Assignment:

- **Catalogue & Discovery (`/`)**: 20 published 1:64 diecast models (51 colour/livery variants) with search, category tabs, multi-facet filter drawer, sorting, wishlist drawer, and an interactive product preview modal with live colour switching.
- **Shopping Bag (`/bag`)**: Line-item quantity controls, in-bag colour/variant switching with immediate image updates, item removal with undo banner, dynamic free-delivery threshold progress, coupon summary, and `localStorage` persistence.
- **Coupons (`/coupons`)**: Six active collector offers (flat & percentage-capped), automatic Available / Unavailable bucketing, Best Offer badge, manual code entry (including expired-code validation), and single active coupon enforcement.
- **Checkout & Simulated Payment (`/checkout`)**: Pre-loaded demo address with add/edit/validation, UPI app & handle validation, card formatting with Visa/Mastercard/RuPay detection + Luhn/expiry/CVV validation, Net Banking selection, Cash on Delivery (restricted to orders below ₹5,000), duplicate-submission prevention, and mock failure/retry.
- **Order Confirmation (`/success`)**: Animated confirmation state, unique order ID (`S64-XXXX`), IST timestamp, estimated delivery date, ordered items with exact selected colour photography, and bag/coupon reset on "Continue shopping".

---

## Features

- **20 Published Models / 51 Colour & Livery Variants**: Every published model and variant maps to a dedicated local `.webp` studio photograph with case-safe paths.
- **Live Variant Switching**: Switching a car's colour in the preview modal or inside the shopping bag updates its photograph, label, stock cap, and cart key (`productId::variantId`) immediately.
- **Unified Pricing Engine**: One pure utility (`src/utils/pricing.js`) drives subtotal, MRP savings, coupon discount, delivery fee, free-delivery threshold, COD eligibility, and final payable amount across all screens.
- **Persistent Client State**: Cart items, applied coupon, wishlist IDs, saved addresses, and the most recent order snapshot persist in `localStorage`; sensitive card inputs stay strictly in component memory and are cleared immediately upon checkout completion.
- **Responsive & Accessible UI**: Tested at `360px`, `390px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow, visible keyboard focus outlines, ARIA labels/live regions, and a persistent global footer (`Made with ❤️ by Dhiraj Jadhav`).

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| UI Library | React 19 (`react`, `react-dom`) |
| Build Tool | Vite 8 (`vite`, `@vitejs/plugin-react`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + custom CSS tokens (`src/styles/index.css`) |
| Routing | React Router DOM v7 (`BrowserRouter`, SPA fallback via `vercel.json`) |
| State Management | React Context API (`CartContext`, `WishlistContext`, `StorefrontContext`, `ToastContext`) + `localStorage` |
| Icons & Motion | `lucide-react`, `framer-motion` |
| Linting | ESLint 10 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |

---

## Installation Instructions

### Prerequisites

- **Node.js** v18+ (verified on Node.js v24.15.0)
- **npm** v9+

### Setup

```bash
git clone https://github.com/dhiraj089/SCALE64.git
cd SCALE64
npm install
```

---

## Local Development Commands

```bash
# Start Vite development server with HMR
npm run dev

# Run ESLint across the project
npm run lint
```

---

## Production Build Commands

```bash
# Build optimized production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Folder Structure

```text
SCALE64/
├── docs/
│   └── screenshots/
│       ├── desktop/                # 1440x900 rendered production screenshots
│       └── mobile/                 # 390x844 rendered production screenshots
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── banners/                # hero-desktop.jpg, hero-mobile.jpg
│       └── products/               # 20 model folders, 51 variant .webp images
├── src/
│   ├── components/
│   │   ├── cart/                   # BagItemCard, PriceBreakdownCard
│   │   ├── checkout/               # AddressSection, PaymentMethodsSection, OrderSummaryCard
│   │   ├── common/                 # BrandWordmark, ProductThumbnail
│   │   ├── coupons/                # CouponCard
│   │   ├── layout/                 # Layout, Header, Footer
│   │   └── products/               # HeroBanner, ProductCard, ProductCardSkeleton,
│   │                               # VariantModal, FilterDrawer, WishlistDrawer, ShopPairModal
│   ├── context/                    # CartContext, WishlistContext, StorefrontContext, ToastContext
│   ├── data/                       # products.json, coupons.js
│   ├── pages/                      # ProductListing, ShoppingBag, Coupons, Checkout, OrderSuccess
│   ├── styles/                     # index.css (brand tokens, typography, focus & motion rules)
│   ├── utils/                      # pricing.js, paymentValidation.js, productFilters.js,
│   │                               # productVariants.js, currency.js, storage.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json                     # SPA rewrite to /index.html
├── vite.config.js
├── README.md
└── THOUGHT_PROCESS.md
```

---

## Screenshots

Captured directly from the production build (`npm run preview`) using a consistent shopping session (Nissan Skyline GT-R R34 in Midnight Purple II + Ferrari F40 in Rosso Corsa, coupon `SCALE15` applied).

### Desktop (`1440 × 900`)

| Screen | Preview |
| --- | --- |
| **01. Product Listing** | ![Desktop Product Listing](docs/screenshots/desktop/01-product-listing.png) |
| **02. Shopping Bag** | ![Desktop Shopping Bag](docs/screenshots/desktop/02-shopping-bag.png) |
| **03. Coupons** | ![Desktop Coupons](docs/screenshots/desktop/03-coupons.png) |
| **04. Checkout** | ![Desktop Checkout](docs/screenshots/desktop/04-checkout.png) |
| **05. Order Success** | ![Desktop Order Success](docs/screenshots/desktop/05-order-success.png) |

### Mobile (`390 × 844`)

| 01. Product Listing | 02. Shopping Bag | 03. Coupons | 04. Checkout | 05. Order Success |
| :---: | :---: | :---: | :---: | :---: |
| ![Mobile Product Listing](docs/screenshots/mobile/01-product-listing.png) | ![Mobile Shopping Bag](docs/screenshots/mobile/02-shopping-bag.png) | ![Mobile Coupons](docs/screenshots/mobile/03-coupons.png) | ![Mobile Checkout](docs/screenshots/mobile/04-checkout.png) | ![Mobile Order Success](docs/screenshots/mobile/05-order-success.png) |

---

## Mock Payment Testing Instructions

All payments are **100% simulated** in the browser—no payment gateway is called and no sensitive card details are stored or logged.

- **UPI (Apps)**: Select **Google Pay**, **PhonePe**, or **Paytm** and click **Pay** to simulate a 1.9-second payment and transition to Order Confirmation.
- **UPI (Manual ID)**:
  - `demo@upi` (or any valid `name@bank` handle) → succeeds.
  - `fail@upi` → triggers the simulated payment failure banner, preserves the bag, and offers a one-click **Retry with demo@upi** action.
- **Credit / Debit Card**:
  - Click **Fill test Visa** for instant valid test details, or enter any Luhn-valid 16-digit test number:
    - **Visa**: starts with `4` (e.g. `4111 1111 1111 1111`)
    - **Mastercard**: starts with `51`–`55` or `2221`–`2720`
    - **RuPay**: starts with `60`, `6521`, `6522`, `81`, `82`, or `508`
  - Expiry must be a valid future `MM/YY` and CVV must be 3 digits; the **Pay** button stays disabled until all fields are valid.
- **Net Banking**: Pick a quick-select bank (SBI, HDFC Bank, ICICI Bank, Axis Bank, Kotak Mahindra Bank) or choose another bank from the dropdown.
- **Cash on Delivery (COD)**: Enabled automatically for orders strictly below **₹5,000**; disabled with an inline explanation when the payable total is **₹5,000 or more**.
- **Quick Demo Flow**: Use the **Demo payment** button in the Order Summary card to complete a simulated UPI checkout immediately.

---

## Design Decisions

- **Editorial Collector Palette**: Warm ivory canvas (`#FCF8F3`), deep motorsport navy (`#08172D`), racing red accents (`#C81016`), and crisp white cards (`#FFFFFF`) keep focus on the studio diecast photography without visual clutter.
- **Typography Pairing**: `Anton` italic for the `SCALE64` wordmark, `Barlow Condensed` for display headings, and `Inter` with `tabular-nums` for prices, discounts, and controls.
- **Progressive Disclosure**: Product cards stay uncluttered by moving multi-colour swatch selection, stock availability, and quantity pickers into a responsive product preview modal (`VariantModal`), while still keeping colour switching accessible inside the Shopping Bag.

---

## State Management Approach

State is split into four focused React Contexts wrapped at the root in `src/App.jsx`:

1. **`CartContext`**: Owns cart line items, applied coupon code, and `lastOrder` snapshot; syncs to `localStorage` via `src/utils/storage.js`; automatically revalidates the active coupon whenever quantities, variants, or items change.
2. **`WishlistContext`**: Tracks saved product IDs and persists them to `localStorage`.
3. **`StorefrontContext`**: Coordinates header search, collection navigation (`Shop all`, `Vintage`, `Motorsport`), category tabs, sort order, multi-facet filters, selected card preview variants, and drawer/modal visibility.
4. **`ToastContext`**: Provides transient, accessible status notifications for cart, wishlist, and coupon actions.

---

## Pricing and Coupon Logic

All pricing calculations live in `src/utils/pricing.js` (`calculateOrderPricing`), ensuring the Shopping Bag, Coupons page, Checkout summary, and Order Confirmation snapshot never drift out of sync:

- **Product Savings**: `totalMrp − sellingSubtotal`.
- **Delivery Fee**: Free when `sellingSubtotal > ₹999`; otherwise `₹49`. When `sellingSubtotal ≤ ₹999`, a live banner prompts the exact rupee amount needed to unlock free delivery (`1000 − sellingSubtotal`).
- **Coupons (`src/data/coupons.js`)**:
  - `FIRST100` — Flat ₹100 off above ₹899 (expires 30 Apr 2027)
  - `TRACK10` — 10% off capped at ₹150 above ₹999 (expires 31 May 2027)
  - `SAVE200` — Flat ₹200 off above ₹1,999 (expires 30 Jun 2027)
  - `SCALE15` — 15% off capped at ₹400 above ₹2,499 (expires 31 Jul 2027)
  - `GRID300` — Flat ₹300 off above ₹3,000 (expires 31 Aug 2027)
  - `RACE500` — Flat ₹500 off above ₹5,000 (expires 30 Sep 2027)
  - `EXPIRED50` — Archived expired coupon kept solely to test expired-code validation on manual entry.
- **Best Offer & Single Active Coupon**: Eligible coupons are sorted by highest computed discount for the current subtotal, tagging the top eligible offer as **Best offer**. Applying a new coupon replaces any previously active coupon, and lowering the bag subtotal below a coupon's minimum removes it automatically with a toast notification.

---

## Known Limitations

- **Client-Side Only**: Product catalog, inventory counts, addresses, and orders live in local JSON and `localStorage` rather than a backend database.
- **Simulated Payments**: No real UPI, card, or net-banking gateway integration is connected.
- **Single-Bundle Chunk**: The production JS bundle is ~578 kB (~170 kB gzipped) without route-level lazy splitting.

---

## Future Improvements

- Route-level code splitting (`React.lazy`) for Checkout and Order Success pages to reduce initial JS payload.
- Order history screen backed by an API or persistent local order ledger.
- Automated unit tests (Vitest) for `pricing.js`, `paymentValidation.js`, and `productFilters.js`, plus end-to-end Playwright tests in CI.
- Dedicated product detail routes (`/product/:id`) with shareable variant URLs.

---

## Image Credits

- Product studio photographs (`public/images/products/**`) and Collector Series 01 hero banners (`public/images/banners/**`) are curated local `.webp` / `.jpg` assets bundled inside `public/images/` specifically for this SCALE64 storefront demonstration. All automotive marques, model names, and diecast manufacturer names belong to their respective trademark owners and are used strictly for educational/assignment demonstration purposes.

---

## Developer

**[Dhiraj Jadhav](https://dhirajjadhavportfolio.vercel.app/)**  
Made with ❤️ by [Dhiraj Jadhav](https://dhirajjadhavportfolio.vercel.app/)
