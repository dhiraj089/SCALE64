import { useEffect, useRef, useState } from 'react';
import { Check, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatINR, getDiscountPercentage } from '../../utils/currency';
import {
  getAvailableVariants,
  resolveProductVariant,
} from '../../utils/productVariants';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import { useStorefront } from '../../context/StorefrontContext';

export default function VariantModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { selectedVariantsByProduct, setSelectedVariantForProduct } = useStorefront();
  const closeButtonRef = useRef(null);

  const availableVariants = getAvailableVariants(product);
  const initialVariant = resolveProductVariant(
    product,
    selectedVariantsByProduct[product?.id]
  );

  const [selectedVariantId, setSelectedVariantId] = useState(
    () => initialVariant?.id || availableVariants[0]?.id || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [isImageFading, setIsImageFading] = useState(false);

  useEffect(() => {
    if (!product) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = resolveProductVariant(product, selectedVariantId);
  const activeImage = activeVariant?.image || product.image;
  const variantStock =
    typeof activeVariant?.stock === 'number'
      ? activeVariant.stock
      : product.stockCount || 10;
  const inStock = product.inStock !== false && variantStock > 0;
  const discount = getDiscountPercentage(product.mrp, product.price);
  const isF1 = product.category === 'Formula 1';
  const saved = isWishlisted(product.id);

  const handleSelectVariant = (variant) => {
    if (!variant || variant.id === activeVariant?.id) return;
    setIsImageFading(true);
    setSelectedVariantId(variant.id);
    setSelectedVariantForProduct(product.id, variant.id);
    const nextMaxStock =
      typeof variant.stock === 'number' ? variant.stock : product.stockCount || 10;
    setQuantity((prev) => Math.max(1, Math.min(prev, Math.max(1, nextMaxStock))));
    window.setTimeout(() => setIsImageFading(false), 150);
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product.id);
    showToast(
      saved ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`,
      saved ? 'info' : 'success'
    );
  };

  const handleConfirmAdd = () => {
    if (!inStock) return;
    addToCart(product, activeVariant, quantity);
    showToast(
      `Added ${quantity} × ${product.name} (${activeVariant?.name || 'Standard'}) to bag`
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close product preview"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-primary-navy)]/55 backdrop-blur-[1px]"
      />

      {/* Desktop Centered Spacious Modal / Mobile Responsive Bottom Sheet */}
      <div className="relative z-10 w-full sm:max-w-4xl max-h-[92dvh] overflow-y-auto bg-[var(--color-white)] border border-[var(--color-border)] rounded-t-[14px] sm:rounded-[8px] shadow-2xl">
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1" aria-hidden="true">
          <span className="w-11 h-1 rounded-full bg-[var(--color-border)]" />
        </div>

        {/* Close Button (Always Accessible Top-Right) */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[var(--color-border)] text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)] shadow-sm transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Two-Column Desktop / Stacked Mobile Layout */}
        <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr]">
          {/* Left / Top: Large Product Photograph */}
          <div className="bg-[#EAE8E4] md:border-r border-b md:border-b-0 border-[var(--color-border)] p-4 sm:p-6 flex flex-col justify-center">
            <div className="relative aspect-[4/3] w-full rounded-[6px] overflow-hidden bg-[#E5E3E0] border border-[var(--color-border)]/70">
              <img
                src={activeImage}
                alt={`${product.name} — ${activeVariant?.name || 'Standard'} (${product.scale} diecast model)`}
                className={`w-full h-full object-cover transition-opacity duration-150 ease-out motion-reduce:transition-none ${
                  isImageFading ? 'opacity-60' : 'opacity-100'
                }`}
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-[var(--color-primary-navy)]/85 text-[var(--color-white)] text-[11px] font-semibold tracking-wide uppercase">
                {product.category}
              </span>
            </div>

            {/* Active Colour Caption Under Photo */}
            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: activeVariant?.hex || '#08172D' }}
                  aria-hidden="true"
                />
                <span className="font-semibold text-[var(--color-primary-navy)] truncate">
                  {activeVariant?.name}
                </span>
              </span>
              <span className="shrink-0 font-medium">Scale {product.scale}</span>
            </div>
          </div>

          {/* Right / Bottom: Product Details & Controls */}
          <div className="p-5 sm:p-6 flex flex-col gap-4">
            {/* Header Info */}
            <div className="pr-8">
              <p className="text-xs font-medium text-[var(--color-text-secondary)] flex flex-wrap items-center gap-1.5">
                <span>{product.diecastManufacturer}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{product.vehicleManufacturer}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{product.scale}</span>
              </p>
              <h2
                id="variant-modal-title"
                className="mt-1 text-2xl sm:text-[1.7rem] font-extrabold text-[var(--color-primary-navy)] leading-tight"
              >
                {product.name}
              </h2>
            </div>

            {/* Pricing & Discount */}
            <div className="flex flex-wrap items-baseline gap-2.5 pb-3 border-b border-[var(--color-border)]">
              <span className="text-2xl font-extrabold text-[var(--color-racing-red)] tabular-nums">
                {formatINR(product.price)}
              </span>
              <span className="text-sm text-[var(--color-text-secondary)] line-through tabular-nums">
                {formatINR(product.mrp)}
              </span>
              {discount > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-[3px] bg-[#FCE8E8] text-[var(--color-racing-red)]">
                  {discount}% OFF
                </span>
              )}
            </div>

            {/* Short Product Description */}
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              {product.description}
            </p>

            {/* Colour / Livery Swatches */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  {isF1 ? 'Livery / Edition' : 'Colour'}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] text-right">
                  {activeVariant?.name}
                </span>
              </div>

              {isF1 ? (
                <div className="grid grid-cols-1 gap-2">
                  {availableVariants.map((variant) => {
                    const isSelected = activeVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleSelectVariant(variant)}
                        aria-pressed={isSelected}
                        className={`flex items-center gap-3 w-full px-3 py-2 rounded-[4px] border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[var(--color-racing-red)] bg-[#FCE8E8]/35 text-[var(--color-primary-navy)]'
                            : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)] text-[var(--color-primary-navy)]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full shrink-0 border border-black/15 relative overflow-hidden"
                          style={{ backgroundColor: variant.hex }}
                          aria-hidden="true"
                        >
                          {variant.accentHex && (
                            <span
                              className="absolute inset-y-0 right-0 w-1/2"
                              style={{ backgroundColor: variant.accentHex }}
                            />
                          )}
                        </span>
                        <span className="text-xs sm:text-sm font-medium flex-1">
                          {variant.name}
                        </span>
                        {isSelected && (
                          <Check
                            className="w-4 h-4 text-[var(--color-racing-red)] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableVariants.map((variant) => {
                    const isSelected = activeVariant?.id === variant.id;
                    const isLight =
                      variant.colorFamily === 'White' ||
                      variant.colorFamily === 'Silver' ||
                      variant.colorFamily === 'Yellow';
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleSelectVariant(variant)}
                        aria-label={`Select colour ${variant.name}`}
                        aria-pressed={isSelected}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[var(--color-racing-red)] bg-[#FCE8E8]/35 text-[var(--color-primary-navy)] font-semibold ring-1 ring-[var(--color-racing-red)]/30'
                            : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)] text-[var(--color-primary-navy)] font-medium'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/20 relative overflow-hidden flex items-center justify-center shrink-0"
                          style={{ backgroundColor: variant.hex }}
                          aria-hidden="true"
                        >
                          {variant.accentHex && (
                            <span
                              className="absolute inset-y-0 right-0 w-1/2"
                              style={{ backgroundColor: variant.accentHex }}
                            />
                          )}
                          {isSelected && (
                            <Check
                              className="relative z-10 w-2.5 h-2.5"
                              style={{ color: isLight ? '#08172D' : '#FFFFFF' }}
                            />
                          )}
                        </span>
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stock & Quantity Row */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Availability
                </p>
                <p
                  className={`text-xs font-semibold mt-0.5 ${
                    inStock
                      ? 'text-[var(--color-success-green)]'
                      : 'text-[var(--color-racing-red)]'
                  }`}
                >
                  {inStock
                    ? variantStock <= 3
                      ? `Low stock · Only ${variantStock} left`
                      : `In stock · ${variantStock} available`
                    : 'Out of stock'}
                </p>
              </div>

              <div className="inline-flex items-center border border-[var(--color-border)] rounded-[4px] bg-[var(--color-warm-bg)]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || !inStock}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 inline-flex items-center justify-center text-[var(--color-primary-navy)] disabled:opacity-40 hover:bg-black/5 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span
                  className="w-9 text-center text-sm font-bold text-[var(--color-primary-navy)] tabular-nums"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(variantStock, q + 1))}
                  disabled={quantity >= variantStock || !inStock}
                  aria-label="Increase quantity"
                  className="w-9 h-9 inline-flex items-center justify-center text-[var(--color-primary-navy)] disabled:opacity-40 hover:bg-black/5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Action Buttons: Wishlist + Add to Bag */}
            <div className="mt-auto pt-2 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={
                  saved
                    ? `Remove ${product.name} from wishlist`
                    : `Save ${product.name} to wishlist`
                }
                aria-pressed={saved}
                className={`h-11 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-[4px] border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  saved
                    ? 'border-[var(--color-racing-red)] bg-[#FCE8E8]/40 text-[var(--color-racing-red)]'
                    : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)] text-[var(--color-primary-navy)]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    saved ? 'fill-[var(--color-racing-red)] text-[var(--color-racing-red)]' : ''
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{saved ? 'Saved' : 'Wishlist'}</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmAdd}
                disabled={!inStock}
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 bg-[var(--color-racing-red)] hover:bg-[#A60D12] disabled:opacity-50 text-[var(--color-white)] text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>
                  {inStock
                    ? `Add to bag · ${formatINR(product.price * quantity)}`
                    : 'Out of stock'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
