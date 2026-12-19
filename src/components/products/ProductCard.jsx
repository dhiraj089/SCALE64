import { useState } from 'react';
import { Car, Heart, ShoppingBag } from 'lucide-react';
import { formatINR, getDiscountPercentage } from '../../utils/currency';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

export default function ProductCard({ product, onOpenVariant }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const saved = isWishlisted(product.id);
  const discount = getDiscountPercentage(product.mrp, product.price);

  const handleToggleWishlist = (event) => {
    event.stopPropagation();
    toggleWishlist(product.id);
    showToast(
      saved ? `Removed ${product.name} from wishlist` : `Saved ${product.name} to wishlist`,
      saved ? 'info' : 'success'
    );
  };

  return (
    <article className="group bg-[var(--color-white)] border border-[var(--color-border)] hover:border-[var(--color-primary-navy)]/45 rounded-[6px] overflow-hidden flex flex-col transition-colors duration-200">
      {/* Studio Image Area */}
      <div className="relative aspect-[4/3] bg-[#E5E3E0] overflow-hidden">
        {!imageLoaded && !imageError && (
          <div
            className="absolute inset-0 bg-[#E5E3E0] animate-pulse"
            aria-hidden="true"
          />
        )}

        {imageError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-[var(--color-text-secondary)] p-4 text-center">
            <Car className="w-8 h-8 opacity-50" aria-hidden="true" />
            <span className="text-xs font-medium">{product.name}</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={`${product.name} ${product.scale} diecast model by ${product.diecastManufacturer}`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageError(true);
              setImageLoaded(true);
            }}
            className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Wishlist Heart Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute top-2 right-2 w-9 h-9 inline-flex items-center justify-center rounded-full bg-white/75 hover:bg-white text-[var(--color-primary-navy)] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-[18px] h-[18px] transition-colors ${
              saved
                ? 'fill-[var(--color-racing-red)] text-[var(--color-racing-red)]'
                : 'text-[var(--color-primary-navy)]'
            }`}
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Product Info */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
        <p className="text-[11px] sm:text-xs text-[var(--color-text-secondary)] flex items-center gap-1.5 truncate">
          <span className="truncate">{product.diecastManufacturer}</span>
          <span className="text-[var(--color-border)]" aria-hidden="true">
            |
          </span>
          <span className="shrink-0">{product.scale}</span>
        </p>

        <h3 className="mt-1 font-sans text-[13.5px] sm:text-[15px] font-bold text-[var(--color-primary-navy)] leading-snug line-clamp-2 min-h-[2.45rem]">
          {product.name}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[15px] sm:text-[17px] font-bold text-[var(--color-racing-red)] tabular-nums">
            {formatINR(product.price)}
          </span>
          <span className="text-xs text-[var(--color-text-secondary)] line-through tabular-nums">
            {formatINR(product.mrp)}
          </span>
          {discount > 0 && (
            <span className="text-[10px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#FCE8E8] text-[var(--color-racing-red)] tracking-tight">
              {discount}% OFF
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenVariant(product)}
          disabled={!product.inStock}
          className="mt-auto pt-3 w-full"
        >
          <span className="w-full h-9 sm:h-10 inline-flex items-center justify-center gap-1.5 border border-[#BDB8B2] hover:border-[var(--color-primary-navy)] hover:bg-[var(--color-primary-navy)] hover:text-[var(--color-white)] text-[var(--color-primary-navy)] text-xs sm:text-[13px] font-semibold rounded-[4px] transition-colors cursor-pointer">
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.8} aria-hidden="true" />
            <span>{product.inStock ? 'Add to bag' : 'Out of stock'}</span>
          </span>
        </button>
      </div>
    </article>
  );
}
