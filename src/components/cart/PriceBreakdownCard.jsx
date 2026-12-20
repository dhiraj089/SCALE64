import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Tag, Truck, X } from 'lucide-react';
import { formatINR } from '../../utils/currency';

export default function PriceBreakdownCard({
  pricing,
  onRemoveCoupon,
}) {
  const {
    itemCount,
    totalMrp,
    productDiscount,
    sellingSubtotal,
    appliedCoupon,
    couponDiscount,
    deliveryFee,
    isFreeDelivery,
    amountForFreeDelivery,
    finalPayable,
    totalSavings,
  } = pricing;

  return (
    <aside
      aria-label="Price Breakdown"
      className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-5 sm:p-6 lg:sticky lg:top-24"
    >
      <h2 className="font-[var(--font-sans)] text-xl sm:text-[22px] font-bold text-[var(--color-primary-navy)] mb-4">
        Price Breakdown
      </h2>

      {/* Dynamic Free Delivery Prompt */}
      {amountForFreeDelivery > 0 && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 px-3.5 py-2.5 rounded-md bg-[#FFF5F5] border border-[var(--color-racing-red)]/25 text-xs sm:text-[13px] text-[var(--color-primary-navy)]"
        >
          <Truck
            className="w-4 h-4 text-[var(--color-racing-red)] shrink-0"
            aria-hidden="true"
          />
          <span>
            Add <strong className="text-[var(--color-racing-red)]">{formatINR(amountForFreeDelivery)}</strong> more for free delivery.
          </span>
        </div>
      )}

      {isFreeDelivery && (
        <div className="mb-4 flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#ECFDF3] border border-[#16803C]/25 text-xs font-medium text-[#16803C]">
          <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Your order qualifies for FREE collector delivery!</span>
        </div>
      )}

      <dl className="space-y-3 text-sm sm:text-[15px]">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--color-text-secondary)]">
            MRP ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-semibold text-[var(--color-primary-navy)]">
            {formatINR(totalMrp)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--color-text-secondary)]">Product discounts</dt>
          <dd className="font-semibold text-[var(--color-racing-red)]">
            {productDiscount > 0 ? `−${formatINR(productDiscount)}` : formatINR(0)}
          </dd>
        </div>

        <div className="border-t border-[var(--color-border)] pt-3 flex items-center justify-between gap-2">
          <dt className="font-bold text-[var(--color-primary-navy)]">Subtotal</dt>
          <dd className="font-bold text-[var(--color-primary-navy)]">
            {formatINR(sellingSubtotal)}
          </dd>
        </div>

        {/* Applied Coupon Row */}
        {appliedCoupon && couponDiscount > 0 && (
          <div className="flex items-center justify-between gap-2 py-1 flex-wrap">
            <dt className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#FCE8E9] text-[var(--color-racing-red)] text-xs sm:text-[13px] font-bold tracking-wide">
              <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{appliedCoupon.code}</span>
            </dt>
            <dd className="flex items-center gap-2.5">
              <span className="font-semibold text-[var(--color-racing-red)]">
                −{formatINR(couponDiscount)}
              </span>
              <button
                type="button"
                onClick={onRemoveCoupon}
                aria-label={`Remove coupon ${appliedCoupon.code}`}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--color-racing-red)] hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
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

      {/* Total Payable */}
      <div className="border-t border-[var(--color-border)] mt-4 pt-4 flex items-baseline justify-between gap-2">
        <span className="text-lg sm:text-xl font-bold text-[var(--color-primary-navy)]">
          Total
        </span>
        <span className="text-2xl sm:text-[28px] font-extrabold text-[var(--color-racing-red)] leading-none">
          {formatINR(finalPayable)}
        </span>
      </div>

      {/* Total Savings */}
      {totalSavings > 0 && (
        <p className="mt-2.5 text-xs sm:text-[13px] font-semibold text-[var(--color-success-green)] bg-[#ECFDF3] px-3 py-1.5 rounded-[4px] text-center">
          You save {formatINR(totalSavings)} on this order
        </p>
      )}

      {/* Coupon Link */}
      <div className="mt-4">
        <Link
          to="/coupons"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-racing-red)] hover:text-[#A40D12] underline underline-offset-4 transition-colors"
        >
          <Tag className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{appliedCoupon ? 'Change coupon' : 'Apply coupon'}</span>
        </Link>
      </div>

      {/* Primary Checkout CTA */}
      <div className="mt-5 space-y-2.5">
        <Link
          to="/checkout"
          className="w-full h-12 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-[var(--color-white)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>Checkout</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>

        <Link
          to="/"
          className="w-full h-10 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary-navy)] bg-[var(--color-warm-bg)] text-[var(--color-primary-navy)] font-semibold text-sm inline-flex items-center justify-center transition-colors"
        >
          Continue shopping
        </Link>
      </div>
    </aside>
  );
}
