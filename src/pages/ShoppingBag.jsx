import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import BagItemCard from '../components/cart/BagItemCard';
import PriceBreakdownCard from '../components/cart/PriceBreakdownCard';

export default function ShoppingBagPage() {
  const {
    items,
    totalItemCount,
    pricing,
    updateQuantity,
    updateItemVariant,
    removeFromCart,
    restoreCartItem,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();

  const [removedItem, setRemovedItem] = useState(null);
  const undoTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const handleRemove = (item) => {
    removeFromCart(item.cartKey);
    setRemovedItem(item);
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = setTimeout(() => {
      setRemovedItem(null);
    }, 6500);
  };

  const handleUndoRemove = () => {
    if (!removedItem) return;
    restoreCartItem(removedItem);
    showToast(`Restored ${removedItem.name} (${removedItem.variantName}) to your bag.`, 'success');
    setRemovedItem(null);
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
    }
  };

  const handleVariantChange = (cartKey, nextVariantId) => {
    const result = updateItemVariant(cartKey, nextVariantId);
    if (result?.merged && result?.capped) {
      showToast(
        `Merged with existing ${result.variantName} in your bag (capped at available stock).`,
        'info'
      );
    } else if (result?.merged) {
      showToast(`Merged quantities for ${result.variantName}.`, 'info');
    } else if (result?.capped) {
      showToast(`Quantity adjusted to available stock for ${result.variantName}.`, 'info');
    }
  };

  const handleRemoveCoupon = () => {
    const code = pricing.appliedCoupon?.code;
    removeCoupon();
    if (code) {
      showToast(`Coupon ${code} removed.`, 'info');
    }
  };

  return (
    <section aria-labelledby="shopping-bag-heading" className="w-full">
      {/* Page Title Row with Racing-Red Divider Rule */}
      <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <ShoppingBag
            className="w-6 h-6 sm:w-8 sm:h-8 text-[var(--color-racing-red)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <h1
            id="shopping-bag-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--color-primary-navy)] leading-none"
          >
            Shopping Bag {totalItemCount > 0 ? `(${totalItemCount})` : ''}
          </h1>
        </div>
        <div
          className="h-[2px] flex-1 bg-[var(--color-racing-red)]/85 rounded-full"
          aria-hidden="true"
        />
      </div>

      {/* Undo Removal Banner */}
      {removedItem && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-md bg-[var(--color-primary-navy)] text-[var(--color-white)] text-sm shadow-sm"
        >
          <p className="leading-snug">
            Removed <strong>{removedItem.name}</strong> ({removedItem.variantName}) from your bag.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoRemove}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setRemovedItem(null)}
              aria-label="Dismiss undo banner"
              className="p-1 text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="max-w-lg mx-auto my-10 sm:my-16 bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg px-6 py-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#FCE8E9] flex items-center justify-center mb-4">
            <ShoppingBag
              className="w-8 h-8 text-[var(--color-racing-red)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-primary-navy)]">
            Your bag is empty
          </h2>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2 max-w-sm mx-auto">
            Explore our curated 1:64 diecast collection and pick your favourite livery to get started.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-[var(--color-white)] text-sm font-semibold transition-colors"
          >
            <span>Continue shopping</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        /* Active Bag: Desktop 2-column / Mobile stacked */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <BagItemCard
                key={item.cartKey}
                item={item}
                onQuantityChange={updateQuantity}
                onVariantChange={handleVariantChange}
                onRemove={handleRemove}
              />
            ))}
          </div>

          <div className="lg:col-span-4">
            <PriceBreakdownCard
              pricing={pricing}
              onRemoveCoupon={handleRemoveCoupon}
            />
          </div>
        </div>
      )}
    </section>
  );
}
