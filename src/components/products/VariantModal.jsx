import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatINR, getDiscountPercentage } from '../../utils/currency';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export default function VariantModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const closeButtonRef = useRef(null);

  const [selectedVariant, setSelectedVariant] = useState(
    () => product?.variants?.[0] || null
  );
  const [quantity, setQuantity] = useState(1);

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

  const discount = getDiscountPercentage(product.mrp, product.price);
  const activeVariant = selectedVariant || product.variants?.[0];
  const isF1 = product.category === 'Formula 1';

  const handleConfirmAdd = () => {
    addToCart(product, activeVariant, quantity);
    showToast(
      `Added ${quantity} × ${product.name} (${activeVariant?.name || 'Standard'}) to bag`
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close variant selector"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-primary-navy)]/50"
      />

      {/* Modal (Desktop) / Bottom Sheet (Mobile) */}
      <div className="relative z-10 w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-[var(--color-white)] border border-[var(--color-border)] rounded-t-[10px] sm:rounded-[6px] shadow-2xl">
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[var(--color-border)]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-[var(--color-border)]">
          <div>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {product.diecastManufacturer} &nbsp;|&nbsp; {product.scale}
            </p>
            <h2
              id="variant-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-[var(--color-primary-navy)] leading-tight"
            >
              {product.name}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Top Product Summary */}
          <div className="flex gap-4 items-center">
            <div className="w-28 sm:w-32 aspect-[4/3] shrink-0 rounded-[4px] overflow-hidden bg-[#E5E3E0] border border-[var(--color-border)]">
              <img
                src={product.image}
                alt={`${product.name} 1:64 diecast model`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xl font-bold text-[var(--color-racing-red)] tabular-nums">
                  {formatINR(product.price)}
                </span>
                <span className="text-sm text-[var(--color-text-secondary)] line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
                {discount > 0 && (
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded-[3px] bg-[#FCE8E8] text-[var(--color-racing-red)]">
                    {discount}% OFF
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed line-clamp-3">
                {product.description}
              </p>
            </div>
          </div>

          {/* Variant Selector */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                {isF1 ? 'Livery / Edition' : 'Colour Variant'}
              </span>
              <span className="text-sm font-semibold text-[var(--color-primary-navy)] text-right">
                {activeVariant?.name}
              </span>
            </div>

            {isF1 ? (
              <div className="grid grid-cols-1 gap-2">
                {product.variants.map((variant) => {
                  const isSelected = activeVariant?.name === variant.name;
                  return (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      aria-pressed={isSelected}
                      className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-[4px] border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[var(--color-racing-red)] bg-[#FCE8E8]/35 text-[var(--color-primary-navy)]'
                          : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)] text-[var(--color-primary-navy)]'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full shrink-0 border border-black/15 relative overflow-hidden"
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
                      <span className="text-sm font-medium flex-1">{variant.name}</span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[var(--color-racing-red)] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = activeVariant?.name === variant.name;
                  const isLight =
                    variant.colorFamily === 'White' ||
                    variant.colorFamily === 'Silver' ||
                    variant.colorFamily === 'Yellow';
                  return (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      aria-label={`Select colour ${variant.name}`}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-[4px] border text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[var(--color-racing-red)] bg-[#FCE8E8]/35 text-[var(--color-primary-navy)] font-semibold'
                          : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)] text-[var(--color-primary-navy)]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 flex items-center justify-center shrink-0"
                        style={{ backgroundColor: variant.hex }}
                        aria-hidden="true"
                      >
                        {isSelected && (
                          <Check
                            className="w-2.5 h-2.5"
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

          {/* Quantity Controls */}
          <div className="flex items-center justify-between pt-1 border-t border-[var(--color-border)]">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Quantity
              </span>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Scale: <span className="font-semibold text-[var(--color-primary-navy)]">1:64</span>
              </p>
            </div>
            <div className="inline-flex items-center border border-[var(--color-border)] rounded-[4px] bg-[var(--color-warm-bg)]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="w-10 h-10 inline-flex items-center justify-center text-[var(--color-primary-navy)] disabled:opacity-40 hover:bg-black/5 cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span
                className="w-10 text-center text-sm font-bold text-[var(--color-primary-navy)] tabular-nums"
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stockCount || 10, q + 1))}
                disabled={quantity >= (product.stockCount || 10)}
                aria-label="Increase quantity"
                className="w-10 h-10 inline-flex items-center justify-center text-[var(--color-primary-navy)] disabled:opacity-40 hover:bg-black/5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Confirm Action */}
          <button
            type="button"
            onClick={handleConfirmAdd}
            className="w-full h-12 inline-flex items-center justify-center gap-2 bg-[var(--color-racing-red)] hover:bg-[#A60D12] text-[var(--color-white)] text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>
              Confirm Add to bag &middot; {formatINR(product.price * quantity)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
