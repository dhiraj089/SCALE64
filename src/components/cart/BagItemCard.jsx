import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '../../utils/currency';
import { getAvailableVariants, getProductById } from '../../utils/productVariants';
import ProductThumbnail from '../common/ProductThumbnail';

export default function BagItemCard({
  item,
  onQuantityChange,
  onVariantChange,
  onRemove,
}) {
  const product = getProductById(item.productId);
  const variants = getAvailableVariants(product);
  const maxStock = item.maxStock || 10;
  const linePrice = item.price * item.quantity;
  const lineMrp = item.mrp * item.quantity;
  const hasDiscount = lineMrp > linePrice;
  const atMin = item.quantity <= 1;
  const atMax = item.quantity >= maxStock;

  return (
    <article
      className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-3.5 sm:p-5 transition-shadow hover:shadow-sm"
      aria-label={`${item.name} in ${item.variantName}`}
    >
      {/* Desktop & Mobile Top Content */}
      <div className="flex gap-3.5 sm:gap-5 items-start">
        {/* Selected Variant Photograph */}
        <ProductThumbnail
          productId={item.productId}
          variantId={item.variantId}
          fallbackImage={item.image}
          alt={`${item.name} — ${item.variantName}`}
          className="w-[108px] h-[82px] sm:w-[210px] sm:h-[146px] rounded-md border border-[var(--color-border)]/60 p-1.5 sm:p-2"
        />

        {/* Product Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <p className="text-xs sm:text-[13px] font-medium text-[var(--color-text-secondary)] truncate">
              <span>{item.diecastManufacturer}</span>
              <span className="mx-1.5 text-[var(--color-border)]" aria-hidden="true">
                |
              </span>
              <span>{item.scale}</span>
            </p>

            <h2 className="font-[var(--font-sans)] text-[16px] sm:text-[21px] font-bold text-[var(--color-primary-navy)] leading-snug mt-0.5 break-words">
              {item.name}
            </h2>

            {/* Selected Colour Indicator */}
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: item.variantHex || '#08172D' }}
                aria-hidden="true"
              />
              <span className="text-xs sm:text-[13px] text-[var(--color-text-secondary)] truncate">
                {item.variantName}
              </span>
            </div>

            {/* Selling Price + MRP */}
            <div className="flex items-baseline gap-2 mt-1.5 sm:mt-2 flex-wrap">
              <span className="text-[17px] sm:text-[21px] font-bold text-[var(--color-racing-red)] leading-none">
                {formatINR(item.price)}
              </span>
              {hasDiscount && (
                <span className="text-xs sm:text-sm text-[var(--color-text-secondary)] line-through">
                  {formatINR(item.mrp)}
                </span>
              )}
              {item.quantity > 1 && (
                <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                  ({formatINR(linePrice)} total)
                </span>
              )}
            </div>
          </div>

          {/* Desktop Controls Row */}
          <div className="hidden sm:flex flex-wrap items-end justify-between gap-3 mt-4 pt-1">
            <div className="flex flex-wrap items-end gap-3">
              {/* Colour / Variant Selector */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`variant-desktop-${item.cartKey}`}
                  className="text-xs font-medium text-[var(--color-text-secondary)]"
                >
                  Colour / Variant
                </label>
                {variants.length > 1 ? (
                  <select
                    id={`variant-desktop-${item.cartKey}`}
                    value={item.variantId}
                    onChange={(e) => onVariantChange(item.cartKey, e.target.value)}
                    aria-label={`Change colour for ${item.name}`}
                    className="h-9 min-w-[164px] max-w-[210px] px-2.5 text-sm font-medium bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)] cursor-pointer hover:border-[var(--color-primary-navy)] transition-colors"
                  >
                    {variants.map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {variant.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="inline-flex items-center h-9 px-3 text-sm font-medium bg-[var(--color-warm-bg)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]">
                    {item.variantName}
                  </span>
                )}
              </div>

              {/* Quantity Stepper */}
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[var(--color-text-secondary)] sr-only">
                  Quantity
                </span>
                <div
                  className="inline-flex items-center h-9 border border-[var(--color-border)] rounded-[4px] bg-[var(--color-white)]"
                  role="group"
                  aria-label={`Quantity for ${item.name}`}
                >
                  <button
                    type="button"
                    onClick={() => onQuantityChange(item.cartKey, item.quantity - 1)}
                    disabled={atMin}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="w-9 h-full inline-flex items-center justify-center text-[var(--color-primary-navy)] hover:bg-[var(--color-warm-bg)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span
                    className="w-9 text-center text-sm font-semibold text-[var(--color-primary-navy)] select-none"
                    aria-live="polite"
                  >
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuantityChange(item.cartKey, item.quantity + 1)}
                    disabled={atMax}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="w-9 h-full inline-flex items-center justify-center text-[var(--color-primary-navy)] hover:bg-[var(--color-warm-bg)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Remove Button */}
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item.name} (${item.variantName}) from bag`}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 text-sm font-semibold text-[var(--color-racing-red)] hover:bg-[var(--color-racing-red)]/8 rounded-[4px] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>

          {atMax && (
            <p className="hidden sm:block text-[11px] font-medium text-[var(--color-text-secondary)] mt-1.5">
              Max available stock ({maxStock}) reached for {item.variantName}.
            </p>
          )}
        </div>
      </div>

      {/* Mobile Controls Row */}
      <div className="flex sm:hidden flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-[var(--color-border)]/70">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <label
            htmlFor={`variant-mobile-${item.cartKey}`}
            className="text-xs font-medium text-[var(--color-text-secondary)] shrink-0"
          >
            Colour
          </label>
          {variants.length > 1 ? (
            <select
              id={`variant-mobile-${item.cartKey}`}
              value={item.variantId}
              onChange={(e) => onVariantChange(item.cartKey, e.target.value)}
              aria-label={`Change colour for ${item.name}`}
              className="h-8 min-w-0 flex-1 max-w-[140px] px-2 text-xs font-medium bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
            >
              {variants.map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-medium text-[var(--color-primary-navy)] truncate">
              {item.variantName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center h-8 border border-[var(--color-border)] rounded-[4px] bg-[var(--color-white)]"
            role="group"
            aria-label={`Quantity for ${item.name}`}
          >
            <button
              type="button"
              onClick={() => onQuantityChange(item.cartKey, item.quantity - 1)}
              disabled={atMin}
              aria-label={`Decrease quantity of ${item.name}`}
              className="w-7 h-full inline-flex items-center justify-center text-[var(--color-primary-navy)] disabled:opacity-35"
            >
              <Minus className="w-3 h-3" aria-hidden="true" />
            </button>
            <span className="w-7 text-center text-xs font-semibold text-[var(--color-primary-navy)]">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(item.cartKey, item.quantity + 1)}
              disabled={atMax}
              aria-label={`Increase quantity of ${item.name}`}
              className="w-7 h-full inline-flex items-center justify-center text-[var(--color-primary-navy)] disabled:opacity-35"
            >
              <Plus className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`Remove ${item.name} from bag`}
            className="inline-flex items-center gap-1 h-8 px-2 text-xs font-semibold text-[var(--color-racing-red)] hover:bg-[var(--color-racing-red)]/8 rounded-[4px]"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>

      {atMax && (
        <p className="sm:hidden text-[11px] font-medium text-[var(--color-text-secondary)] mt-1.5">
          Max available stock ({maxStock}) reached.
        </p>
      )}
    </article>
  );
}
