import { Calendar, Check } from 'lucide-react';
import { formatINR } from '../../utils/currency';

export default function CouponCard({
  coupon,
  evaluation,
  isBestOffer,
  isApplied,
  onApply,
  onRemove,
}) {
  const isAvailable = evaluation.eligible;

  return (
    <article
      className={`rounded-lg border transition-all ${
        isAvailable
          ? isBestOffer || isApplied
            ? 'bg-[#FFF9F9] border-[var(--color-racing-red)]/50 shadow-xs'
            : 'bg-[var(--color-white)] border-[var(--color-border)] hover:border-[var(--color-primary-navy)]/40'
          : 'bg-[var(--color-white)]/80 border-[var(--color-border)]/80 opacity-85'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3.5 sm:p-4">
        {/* Left Coupon Code Stub */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div
            className={`relative shrink-0 w-[108px] sm:w-[122px] h-12 sm:h-14 rounded-md flex items-center justify-center font-bold tracking-wider text-sm sm:text-[15px] select-all ${
              !isAvailable
                ? 'bg-[#E9E6E1] text-[#6B7280]'
                : isBestOffer || isApplied
                ? 'bg-[var(--color-racing-red)] text-[var(--color-white)]'
                : 'bg-[#F5EFE6] text-[var(--color-primary-navy)] border border-[#E5DACB]'
            }`}
          >
            {/* Subtle ticket punch notches */}
            <span
              className="w-2.5 h-2.5 rounded-full bg-[var(--color-white)] absolute -left-1.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <span
              className="w-2.5 h-2.5 rounded-full bg-[var(--color-white)] absolute -right-1.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <span>{coupon.code}</span>
          </div>

          {/* Dashed ticket divider */}
          <div
            className="hidden sm:block h-11 border-l border-dashed border-[var(--color-border)]"
            aria-hidden="true"
          />

          {/* Details */}
          <div className="flex-1 min-w-0">
            {isAvailable ? (
              <>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h3 className="font-[var(--font-sans)] text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)] leading-snug">
                    {coupon.title}
                  </h3>
                  {isBestOffer && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#FCE8E9] text-[var(--color-racing-red)] text-[11px] font-bold">
                      Best offer
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--color-success-green)] font-semibold mt-0.5">
                  Save {formatINR(evaluation.discount)} on this order
                </p>
              </>
            ) : (
              <>
                <h3 className="font-[var(--font-sans)] text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)] leading-snug">
                  {evaluation.reason === 'min_order'
                    ? `Add ${formatINR(evaluation.remainingAmount)} more to unlock this offer`
                    : coupon.title}
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                  {coupon.title}
                </p>
              </>
            )}

            <p className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[var(--color-text-secondary)] mt-1">
              <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Expires on {coupon.expiryLabel}</span>
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end sm:shrink-0">
          {isApplied ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 h-9 px-3 rounded-[4px] bg-[#ECFDF3] text-[var(--color-success-green)] text-xs font-bold border border-[#16803C]/25">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Applied</span>
              </span>
              <button
                type="button"
                onClick={onRemove}
                className="h-9 px-2.5 text-xs font-semibold text-[var(--color-racing-red)] hover:underline cursor-pointer"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onApply(coupon.code)}
              aria-label={
                isAvailable
                  ? `Apply coupon ${coupon.code}`
                  : `Coupon ${coupon.code} unavailable`
              }
              className={`h-9 sm:h-10 min-w-[84px] px-4 rounded-[4px] text-sm font-semibold transition-colors ${
                !isAvailable
                  ? 'bg-[#E7E4E0] text-[#8A8F99] cursor-not-allowed'
                  : isBestOffer
                  ? 'bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-[var(--color-white)] cursor-pointer'
                  : 'bg-[var(--color-white)] hover:bg-[var(--color-primary-navy)] text-[var(--color-primary-navy)] hover:text-[var(--color-white)] border border-[var(--color-primary-navy)] cursor-pointer'
              }`}
            >
              Apply
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
