import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ChevronRight, ShoppingBag, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';
import { getCouponBuckets } from '../utils/pricing';
import CouponCard from '../components/coupons/CouponCard';
import ProductThumbnail from '../components/common/ProductThumbnail';

export default function Coupons() {
  const { items, pricing, appliedCouponCode, applyCoupon, removeCoupon } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { available, unavailable, bestCouponCode } = useMemo(
    () => getCouponBuckets(pricing.sellingSubtotal),
    [pricing.sellingSubtotal]
  );

  const handleApplyCode = (rawCode) => {
    setErrorMsg('');
    const result = applyCoupon(rawCode);
    if (!result.ok) {
      setErrorMsg(result.message);
      return;
    }

    showToast(result.message, 'success');
    navigate('/bag');
  };

  const handleManualSubmit = (event) => {
    event.preventDefault();
    handleApplyCode(codeInput);
  };

  const handleRemoveApplied = () => {
    const code = appliedCouponCode;
    removeCoupon();
    if (code) {
      showToast(`Coupon ${code} removed.`, 'info');
    }
  };

  return (
    <section aria-labelledby="coupons-heading" className="w-full">
      {/* Breadcrumb Back to Bag */}
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1.5 text-sm font-medium">
          <li>
            <Link
              to="/bag"
              className="inline-flex items-center gap-1.5 text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Bag</span>
            </Link>
          </li>
          <li aria-hidden="true" className="text-[var(--color-text-secondary)]">
            <ChevronRight className="w-4 h-4" />
          </li>
          <li aria-current="page" className="font-semibold text-[var(--color-racing-red)]">
            Coupons
          </li>
        </ol>
      </nav>

      {/* Page Header */}
      <div className="flex items-start gap-3.5 sm:gap-4 mb-6 sm:mb-8">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-[#FCE8E9] border border-[var(--color-racing-red)]/15 flex items-center justify-center shrink-0">
          <Tag
            className="w-6 h-6 sm:w-7 sm:h-7 text-[var(--color-racing-red)]"
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>
        <div>
          <h1
            id="coupons-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--color-primary-navy)] leading-none"
          >
            Coupons
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-1.5">
            Apply a coupon code to get a discount on your order.
          </p>
        </div>
      </div>

      {/* Empty Bag Notice */}
      {items.length === 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-lg bg-[var(--color-white)] border border-[var(--color-border)]">
          <div className="flex items-center gap-2.5 text-sm text-[var(--color-primary-navy)]">
            <ShoppingBag className="w-4 h-4 text-[var(--color-racing-red)] shrink-0" aria-hidden="true" />
            <span>Your shopping bag is currently empty. Add diecast models to unlock offers.</span>
          </div>
          <Link
            to="/"
            className="inline-flex items-center h-9 px-4 rounded-[4px] bg-[var(--color-racing-red)] text-white text-xs font-semibold hover:bg-[#AA0D12] transition-colors"
          >
            Browse models
          </Link>
        </div>
      )}

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Manual Entry + Available + Unavailable */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-7">
          {/* Manual Coupon Entry Card */}
          <form
            onSubmit={handleManualSubmit}
            noValidate
            className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-4 sm:p-5"
          >
            <label
              htmlFor="manual-coupon-input"
              className="block text-sm sm:text-base font-bold text-[var(--color-primary-navy)] mb-3"
            >
              Have a coupon code?
            </label>
            <div className="flex gap-2.5">
              <input
                id="manual-coupon-input"
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter coupon code (e.g. SAVE200)"
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? 'manual-coupon-error' : undefined}
                className="flex-1 min-w-0 h-11 px-3.5 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)] placeholder:text-[var(--color-text-secondary)] uppercase focus:border-[var(--color-primary-navy)]"
              />
              <button
                type="submit"
                className="h-11 px-5 sm:px-7 rounded-[4px] bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-[var(--color-white)] text-sm font-semibold shrink-0 transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>

            {errorMsg && (
              <p
                id="manual-coupon-error"
                role="alert"
                className="mt-2.5 flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--color-racing-red)]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </p>
            )}
          </form>

          {/* Available Coupons */}
          <section aria-labelledby="available-coupons-heading">
            <div className="flex items-center gap-3 mb-3.5">
              <h2
                id="available-coupons-heading"
                className="font-[var(--font-sans)] text-lg sm:text-xl font-bold text-[var(--color-primary-navy)] shrink-0"
              >
                Available coupons ({available.length})
              </h2>
              <div
                className="h-[2px] flex-1 bg-[var(--color-racing-red)]/80 rounded-full"
                aria-hidden="true"
              />
            </div>

            {available.length === 0 ? (
              <div className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-5 text-sm text-[var(--color-text-secondary)]">
                No coupons are unlocked for your current bag subtotal yet. Add more models to unlock collector discounts below.
              </div>
            ) : (
              <div className="space-y-3">
                {available.map(({ coupon, evaluation }) => (
                  <CouponCard
                    key={coupon.code}
                    coupon={coupon}
                    evaluation={evaluation}
                    isBestOffer={coupon.code === bestCouponCode}
                    isApplied={coupon.code === appliedCouponCode}
                    onApply={handleApplyCode}
                    onRemove={handleRemoveApplied}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Unavailable Coupons */}
          {unavailable.length > 0 && (
            <section aria-labelledby="unavailable-coupons-heading">
              <div className="flex items-center gap-3 mb-3.5">
                <h2
                  id="unavailable-coupons-heading"
                  className="font-[var(--font-sans)] text-lg sm:text-xl font-bold text-[var(--color-primary-navy)] shrink-0"
                >
                  Unavailable coupons ({unavailable.length})
                </h2>
                <div
                  className="h-[2px] flex-1 bg-[var(--color-racing-red)]/80 rounded-full"
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-3">
                {unavailable.map(({ coupon, evaluation }) => (
                  <CouponCard
                    key={coupon.code}
                    coupon={coupon}
                    evaluation={evaluation}
                    isBestOffer={false}
                    isApplied={false}
                    onApply={handleApplyCode}
                    onRemove={handleRemoveApplied}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right: Current Bag Summary */}
        <aside
          aria-label="Current bag summary"
          className="lg:col-span-5 xl:col-span-4 bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-4 sm:p-5 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
            <h2 className="font-[var(--font-sans)] text-lg sm:text-xl font-bold text-[var(--color-primary-navy)]">
              Your bag ({pricing.itemCount})
            </h2>
            <Link
              to="/bag"
              className="text-sm font-semibold text-[var(--color-racing-red)] hover:underline"
            >
              Edit
            </Link>
          </div>

          {items.length > 0 ? (
            <>
              <ul className="divide-y divide-[var(--color-border)]/70 my-2">
                {items.map((item) => (
                  <li key={item.cartKey} className="py-3 flex items-center gap-3">
                    <ProductThumbnail
                      productId={item.productId}
                      variantId={item.variantId}
                      fallbackImage={item.image}
                      alt={`${item.name} — ${item.variantName}`}
                      className="w-[82px] h-[60px] rounded-md border border-[var(--color-border)]/60 p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium text-[var(--color-text-secondary)] truncate">
                        {item.diecastManufacturer} | {item.scale}
                      </p>
                      <p className="text-sm font-bold text-[var(--color-primary-navy)] leading-snug truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                        {item.variantName}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-sm font-bold text-[var(--color-racing-red)]">
                          {formatINR(item.price)}
                        </span>
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-[4px] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-primary-navy)]">
                          ×{item.quantity}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="border-t border-[var(--color-border)] pt-3.5 mt-2 space-y-2">
                <div className="flex items-center justify-between text-sm sm:text-[15px]">
                  <span className="font-semibold text-[var(--color-primary-navy)]">
                    Subtotal ({pricing.itemCount}{' '}
                    {pricing.itemCount === 1 ? 'item' : 'items'})
                  </span>
                  <span className="text-lg font-extrabold text-[var(--color-racing-red)]">
                    {formatINR(pricing.sellingSubtotal)}
                  </span>
                </div>

                {pricing.appliedCoupon && pricing.couponDiscount > 0 ? (
                  <div className="mt-3 flex items-center justify-between gap-2 px-3 py-2.5 rounded-md bg-[#ECFDF3] border border-[#16803C]/25 text-xs sm:text-[13px] font-semibold text-[var(--color-success-green)]">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {pricing.appliedCoupon.code} applied (−{formatINR(pricing.couponDiscount)})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveApplied}
                      className="text-[var(--color-racing-red)] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center gap-2 px-3 py-2.5 rounded-md bg-[#FFF5F5] border border-[var(--color-racing-red)]/20 text-xs sm:text-[13px] font-medium text-[var(--color-racing-red)]">
                    <Tag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Apply a coupon to save more on this order!</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="py-6 text-sm text-[var(--color-text-secondary)] text-center">
              No items in your bag yet.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
