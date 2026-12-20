import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag, X } from 'lucide-react';
import { formatINR, getDiscountPercentage } from '../../utils/currency';
import { getAvailableVariants } from '../../utils/productVariants';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export default function ShopPairModal({ isOpen, onClose, pairProducts }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const closeBtnRef = useRef(null);

  const [selectedVariants, setSelectedVariants] = useState(() => {
    const initial = {};
    pairProducts.forEach((product) => {
      initial[product.id] = product.variants?.[0] || null;
    });
    return initial;
  });

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !pairProducts.length) return null;

  const pairTotal = pairProducts.reduce((sum, p) => sum + p.price, 0);
  const pairMrp = pairProducts.reduce((sum, p) => sum + p.mrp, 0);

  const handleSelectVariant = (productId, variant) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: variant }));
  };

  const handleAddSingle = (product) => {
    const variant = selectedVariants[product.id] || product.variants[0];
    addToCart(product, variant, 1);
    showToast(`Added ${product.name} (${variant.name}) to bag`);
  };

  const handleAddBoth = () => {
    pairProducts.forEach((product) => {
      const variant = selectedVariants[product.id] || product.variants[0];
      addToCart(product, variant, 1);
    });
    showToast('Added Collector Series 01 pair to bag');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-pair-title"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-primary-navy)]/50"
      />

      <div className="relative z-10 w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto bg-[var(--color-white)] border border-[var(--color-border)] rounded-t-[8px] sm:rounded-[6px] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-5 py-4 bg-[var(--color-warm-bg)] border-b border-[var(--color-border)]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-racing-red)]">
              COLLECTOR SERIES 01
            </p>
            <h2
              id="shop-pair-title"
              className="text-2xl font-extrabold text-[var(--color-primary-navy)] leading-tight"
            >
              Then &amp; Now — Featured Pair
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close featured pair modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Pair Cards */}
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pairProducts.map((product) => {
            const variants = getAvailableVariants(product);
            const activeVariant = selectedVariants[product.id] || variants[0];
            const discount = getDiscountPercentage(product.mrp, product.price);
            return (
              <div
                key={product.id}
                className="border border-[var(--color-border)] rounded-[4px] overflow-hidden flex flex-col bg-[var(--color-white)]"
              >
                <div className="aspect-[4/3] bg-[#EAE8E4] overflow-hidden">
                  <img
                    src={activeVariant?.image || product.image}
                    alt={`${product.name} in ${activeVariant?.name || 'Standard'} 1:64 diecast model`}
                    className="w-full h-full object-cover transition-opacity duration-150"
                  />
                </div>
                <div className="p-3.5 flex-1 flex flex-col gap-2.5">
                  <div>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {product.diecastManufacturer} &nbsp;|&nbsp; {product.scale}
                    </p>
                    <h3 className="text-lg font-bold text-[var(--color-primary-navy)] leading-snug">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-base font-bold text-[var(--color-racing-red)]">
                        {formatINR(product.price)}
                      </span>
                      <span className="text-xs text-[var(--color-text-secondary)] line-through">
                        {formatINR(product.mrp)}
                      </span>
                      {discount > 0 && (
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-[#FCE8E8] text-[var(--color-racing-red)]">
                          {discount}% OFF
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Colour Variant Picker */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Colour:{' '}
                      <span className="font-semibold text-[var(--color-primary-navy)]">
                        {activeVariant?.name}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {variants.map((variant) => {
                        const isSelected = activeVariant?.id
                          ? activeVariant.id === variant.id
                          : activeVariant?.name === variant.name;
                        return (
                          <button
                            key={variant.id || variant.name}
                            type="button"
                            onClick={() => handleSelectVariant(product.id, variant)}
                            aria-label={`Select ${variant.name} for ${product.name}`}
                            aria-pressed={isSelected}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer ${
                              isSelected
                                ? 'border-[var(--color-racing-red)] scale-110'
                                : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)]'
                            }`}
                            style={{ backgroundColor: variant.hex }}
                          >
                            {isSelected && (
                              <Check
                                className="w-3.5 h-3.5 drop-shadow"
                                style={{
                                  color:
                                    variant.colorFamily === 'White' ||
                                    variant.colorFamily === 'Silver' ||
                                    variant.colorFamily === 'Yellow'
                                      ? '#08172D'
                                      : '#FFFFFF',
                                }}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddSingle(product)}
                    className="mt-auto w-full h-10 inline-flex items-center justify-center gap-1.5 border border-[var(--color-primary-navy)] text-[var(--color-primary-navy)] hover:bg-[var(--color-primary-navy)] hover:text-[var(--color-white)] text-xs font-semibold rounded-[4px] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add model to bag</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Confirm Action */}
        <div className="sticky bottom-0 px-5 py-4 bg-[var(--color-warm-bg)] border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--color-text-secondary)]">Combined pair total</p>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[var(--color-racing-red)]">
                {formatINR(pairTotal)}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)] line-through">
                {formatINR(pairMrp)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddBoth}
            className="w-full sm:w-auto px-5 h-11 inline-flex items-center justify-center gap-2 bg-[var(--color-racing-red)] hover:bg-[#A60D12] text-[var(--color-white)] text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Add both to bag</span>
          </button>
        </div>
      </div>
    </div>
  );
}
