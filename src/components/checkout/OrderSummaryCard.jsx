import { ArrowRight, Loader2, Zap } from 'lucide-react';
import { formatINR } from '../../utils/currency';
import ProductThumbnail from '../common/ProductThumbnail';

export default function OrderSummaryCard({
  items,
  pricing,
  paymentMethod,
  canSubmit,
  isProcessing,
  onPay,
  onDemoPay,
}) {
  const {
    itemCount,
    productDiscount,
    sellingSubtotal,
    appliedCoupon,
    couponDiscount,
    deliveryFee,
    isFreeDelivery,
    finalPayable,
  } = pricing;

  const isCod = paymentMethod === 'cod';
  const primaryLabel = isCod
    ? `Place order • ${formatINR(finalPayable)}`
    : `Pay ${formatINR(finalPayable)}`;

  return (
    <aside
      aria-label="Order summary"
      className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-5 sm:p-6 lg:sticky lg:top-24"
    >
      <h2 className="font-[var(--font-sans)] text-xl sm:text-[22px] font-bold text-[var(--color-primary-navy)] mb-4">
        Order summary
      </h2>

      {/* Selected Products */}
      <ul className="space-y-3.5 pb-4 border-b border-[var(--color-border)]">
        {items.map((item) => (
          <li key={item.cartKey} className="flex items-start gap-3">
            <ProductThumbnail
              productId={item.productId}
              variantId={item.variantId}
              fallbackImage={item.image}
              alt={`${item.name} — ${item.variantName}`}
              className="w-[88px] h-[64px] sm:w-[100px] sm:h-[72px] rounded-md border border-[var(--color-border)]/60 p-1"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-[var(--color-text-secondary)] truncate">
                {item.diecastManufacturer} | {item.scale}
              </p>
              <p className="text-sm font-bold text-[var(--color-primary-navy)] leading-snug">
                {item.name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: item.variantHex || '#08172D' }}
                  aria-hidden="true"
                />
                <span className="text-xs text-[var(--color-text-secondary)] truncate">
                  {item.variantName} • Qty {item.quantity}
                </span>
              </div>
              <p className="text-sm sm:text-[15px] font-bold text-[var(--color-racing-red)] mt-1">
                {formatINR(item.price * item.quantity)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {/* Price Breakdown */}
      <dl className="space-y-2.5 text-sm sm:text-[15px] pt-4">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--color-text-secondary)]">
            Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-semibold text-[var(--color-primary-navy)]">
            {formatINR(sellingSubtotal)}
          </dd>
        </div>

        {productDiscount > 0 && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--color-text-secondary)]">Product savings</dt>
            <dd className="font-semibold text-[var(--color-success-green)]">
              −{formatINR(productDiscount)}
            </dd>
          </div>
        )}

        {appliedCoupon && couponDiscount > 0 && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--color-text-secondary)]">
              Discount (<span className="font-semibold text-[var(--color-racing-red)]">{appliedCoupon.code}</span>)
            </dt>
            <dd className="font-semibold text-[var(--color-success-green)]">
              −{formatINR(couponDiscount)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--color-text-secondary)]">Delivery</dt>
          <dd
            className={`font-semibold ${
              isFreeDelivery
                ? 'text-[var(--color-success-green)]'
                : 'text-[var(--color-primary-navy)]'
            }`}
          >
            {isFreeDelivery ? 'Free' : formatINR(deliveryFee)}
          </dd>
        </div>
      </dl>

      {/* Final Total */}
      <div className="border-t border-[var(--color-border)] mt-4 pt-4 flex items-baseline justify-between gap-2">
        <span className="text-lg sm:text-xl font-bold text-[var(--color-primary-navy)]">
          Total
        </span>
        <span className="text-2xl sm:text-[26px] font-extrabold text-[var(--color-racing-red)] leading-none">
          {formatINR(finalPayable)}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          disabled={!canSubmit || isProcessing}
          onClick={onPay}
          className="w-full h-12 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] disabled:bg-[#D5D1CC] disabled:text-[#6B7280] disabled:cursor-not-allowed text-[var(--color-white)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Processing payment...</span>
            </>
          ) : (
            <>
              <span>{primaryLabel}</span>
              {!isCod && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isProcessing}
          onClick={onDemoPay}
          className="w-full h-10 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary-navy)] bg-[var(--color-white)] text-[var(--color-primary-navy)] font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Zap className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
          <span>Demo payment</span>
        </button>
      </div>
    </aside>
  );
}
