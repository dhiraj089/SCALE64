import { useState } from 'react';
import { CarFront } from 'lucide-react';
import { resolveVariantImage } from '../../utils/productVariants';

export default function ProductThumbnail({
  productId,
  variantId,
  fallbackImage = '',
  alt = 'Diecast model',
  className = '',
  imgClassName = '',
}) {
  const src = resolveVariantImage(productId, variantId, fallbackImage);
  const [failedSrc, setFailedSrc] = useState(null);
  const isError = !src || failedSrc === src;

  return (
    <div
      className={`relative overflow-hidden bg-[#F1EEEA] flex items-center justify-center shrink-0 ${className}`}
    >
      {!isError ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className={`w-full h-full object-contain select-none ${imgClassName}`}
        />
      ) : (
        <div
          className="flex flex-col items-center justify-center gap-1 text-[var(--color-text-secondary)] p-2 text-center"
          role="img"
          aria-label={alt}
        >
          <CarFront className="w-7 h-7 opacity-50" aria-hidden="true" />
          <span className="text-[10px] font-medium uppercase tracking-wider opacity-70">
            1:64 Model
          </span>
        </div>
      )}
    </div>
  );
}
