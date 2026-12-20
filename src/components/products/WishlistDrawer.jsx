import { useEffect, useRef } from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import productsData from '../../data/products.json';
import { formatINR, getDiscountPercentage } from '../../utils/currency';
import { resolveProductVariant } from '../../utils/productVariants';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useStorefront } from '../../context/StorefrontContext';

export default function WishlistDrawer({ isOpen, onClose, onSelectProductForBag }) {
  const { wishlistIds, removeFromWishlist } = useWishlist();
  const { showToast } = useToast();
  const { selectedVariantsByProduct } = useStorefront();
  const closeBtnRef = useRef(null);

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

  if (!isOpen) return null;

  const savedProducts = wishlistIds
    .map((id) => productsData.find((p) => p.id === id))
    .filter(Boolean);

  const handleRemove = (product) => {
    removeFromWishlist(product.id);
    showToast(`Removed ${product.name} from wishlist`, 'info');
  };

  const handleMoveToBag = (product) => {
    onClose();
    onSelectProductForBag(product);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
    >
      <button
        type="button"
        aria-label="Close wishlist"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-primary-navy)]/45"
      />

      <div className="relative z-10 w-full max-w-md h-full bg-[var(--color-white)] border-l border-[var(--color-border)] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-15 bg-[var(--color-warm-bg)] border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2">
            <Heart
              className="w-4 h-4 fill-[var(--color-racing-red)] text-[var(--color-racing-red)]"
              aria-hidden="true"
            />
            <h2
              id="wishlist-drawer-title"
              className="text-xl font-extrabold uppercase tracking-tight text-[var(--color-primary-navy)]"
            >
              Saved Models ({savedProducts.length})
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close wishlist drawer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[var(--color-warm-bg)] border border-[var(--color-border)] flex items-center justify-center">
                <Heart className="w-5 h-5 text-[var(--color-text-secondary)]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-[var(--color-primary-navy)]">
                Your wishlist is empty
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] max-w-xs">
                Tap the heart icon on any 1:64 diecast model to save it here for later.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 h-10 rounded-[4px] bg-[var(--color-primary-navy)] text-[var(--color-white)] text-sm font-semibold hover:bg-[var(--color-primary-navy)]/90 transition-colors cursor-pointer"
              >
                Explore collection
              </button>
            </div>
          ) : (
            <ul className="space-y-3.5" aria-label="Wishlisted diecast models">
              {savedProducts.map((product) => {
                const discount = getDiscountPercentage(product.mrp, product.price);
                const activeVariant = resolveProductVariant(
                  product,
                  selectedVariantsByProduct[product.id]
                );
                return (
                  <li
                    key={product.id}
                    className="flex gap-3.5 p-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-warm-bg)]/45"
                  >
                    <button
                      type="button"
                      onClick={() => handleMoveToBag(product)}
                      className="w-24 aspect-[4/3] shrink-0 rounded-[4px] overflow-hidden bg-[#E5E3E0] border border-[var(--color-border)] cursor-pointer"
                    >
                      <img
                        src={activeVariant?.image || product.image}
                        alt={`${product.name} 1:64 diecast model`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                            {product.diecastManufacturer} | {product.scale}
                          </p>
                          <h3 className="font-sans text-sm font-bold text-[var(--color-primary-navy)] leading-snug truncate">
                            {product.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(product)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-racing-red)] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--color-racing-red)] tabular-nums">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-xs text-[var(--color-text-secondary)] line-through tabular-nums">
                          {formatINR(product.mrp)}
                        </span>
                        {discount > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] bg-[#FCE8E8] text-[var(--color-racing-red)]">
                            {discount}% OFF
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleMoveToBag(product)}
                        className="mt-2.5 w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-[var(--color-primary-navy)] text-[var(--color-primary-navy)] hover:bg-[var(--color-primary-navy)] hover:text-[var(--color-white)] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to bag</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
