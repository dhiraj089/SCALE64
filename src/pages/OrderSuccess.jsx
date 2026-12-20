import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Check,
  FileText,
  MapPin,
  ShoppingBag,
  Truck,
  Wallet,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';
import ProductThumbnail from '../components/common/ProductThumbnail';

export default function OrderSuccess() {
  const { lastOrder, clearCart } = useCart();
  const navigate = useNavigate();

  const handleContinueShopping = () => {
    clearCart();
    navigate('/');
  };

  if (!lastOrder) {
    return (
      <section
        aria-labelledby="no-order-heading"
        className="max-w-lg mx-auto my-12 sm:my-16 text-center bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg px-6 py-12"
      >
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FCE8E9] flex items-center justify-center mb-4">
          <ShoppingBag className="w-8 h-8 text-[var(--color-racing-red)]" aria-hidden="true" />
        </div>
        <h1
          id="no-order-heading"
          className="text-2xl sm:text-3xl font-bold text-[var(--color-primary-navy)]"
        >
          No recent order found
        </h1>
        <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2">
          Complete a checkout from your shopping bag to see your order confirmation here.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-white text-sm font-semibold transition-colors"
        >
          <span>Continue shopping</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const { orderId, orderedAtLabel, estimatedDeliveryLabel, payment, address, items, pricing } =
    lastOrder;

  const paymentValueText = payment?.isCod
    ? `${formatINR(pricing.finalPayable)} payable on delivery`
    : `${formatINR(pricing.finalPayable)} via ${payment?.methodLabel || 'UPI'}`;

  return (
    <section
      aria-labelledby="order-confirmed-heading"
      className="max-w-4xl mx-auto w-full space-y-6 sm:space-y-8"
    >
      {/* Celebratory Animated Checkmark Header */}
      <div className="text-center pt-2 sm:pt-4">
        <div className="inline-flex items-center justify-center relative mb-4">
          {/* Speed lines on the left matching SCALE64 reference */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="flex flex-col items-end gap-2 mr-2.5"
            aria-hidden="true"
          >
            <span className="block h-[3px] w-7 rounded-full bg-[var(--color-racing-red)]" />
            <span className="block h-[3px] w-11 rounded-full bg-[var(--color-racing-red)]" />
            <span className="block h-[3px] w-6 rounded-full bg-[var(--color-racing-red)]" />
          </motion.div>

          {/* Animated Green Checkmark Circle */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full border-[4px] border-[var(--color-success-green)] bg-[#ECFDF3] flex items-center justify-center shadow-sm"
          >
            <motion.div
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.18 }}
            >
              <Check
                className="w-8 h-8 sm:w-9 sm:h-9 text-[var(--color-success-green)]"
                strokeWidth={3}
                aria-hidden="true"
              />
            </motion.div>
          </motion.div>
        </div>

        <h1
          id="order-confirmed-heading"
          className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--color-primary-navy)] leading-none"
        >
          Order Confirmed
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-text-secondary)] mt-2">
          Thank you for your order!
        </p>
      </div>

      {/* 4-Column Order Metadata Strip */}
      <div className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg overflow-hidden">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--color-border)]">
          <div className="p-4 sm:p-5 flex items-center gap-3">
            <FileText
              className="w-5 h-5 text-[var(--color-racing-red)] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-[var(--color-text-secondary)]">Order #</dt>
              <dd className="text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)] mt-0.5">
                {orderId}
              </dd>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-center gap-3 sm:border-l lg:border-l-0 border-[var(--color-border)]">
            <Calendar
              className="w-5 h-5 text-[var(--color-racing-red)] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                Ordered on
              </dt>
              <dd className="text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)] mt-0.5">
                {orderedAtLabel}
              </dd>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-center gap-3 sm:border-t lg:border-t-0 border-[var(--color-border)]">
            <Wallet
              className="w-5 h-5 text-[var(--color-racing-red)] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                {payment?.isCod ? 'Cash on Delivery' : 'Paid'}
              </dt>
              <dd className="text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)] mt-0.5">
                {paymentValueText}
              </dd>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-center gap-3 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0 border-[var(--color-border)]">
            <Truck
              className="w-5 h-5 text-[var(--color-racing-red)] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-[var(--color-text-secondary)]">
                Estimated delivery
              </dt>
              <dd className="text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)] mt-0.5">
                {estimatedDeliveryLabel}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      {/* Order Items */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <h2 className="font-[var(--font-sans)] text-xl sm:text-2xl font-bold text-[var(--color-primary-navy)] shrink-0">
            Order items ({pricing.itemCount})
          </h2>
          <div
            className="h-[2px] flex-1 bg-[var(--color-racing-red)]/85 rounded-full"
            aria-hidden="true"
          />
        </div>

        <ul className="space-y-3.5">
          {items.map((item) => (
            <li
              key={item.cartKey}
              className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-5"
            >
              <ProductThumbnail
                productId={item.productId}
                variantId={item.variantId}
                fallbackImage={item.image}
                alt={`${item.name} — ${item.variantName}`}
                className="w-[92px] h-[68px] sm:w-[152px] sm:h-[100px] rounded-md border border-[var(--color-border)]/60 p-1.5"
              />

              <div className="flex-1 min-w-0">
                <h3 className="font-[var(--font-sans)] text-base sm:text-lg font-bold text-[var(--color-primary-navy)] leading-snug">
                  {item.name}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-0.5">
                  {item.diecastManufacturer} | Scale: {item.scale}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span
                    className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: item.variantHex || '#08172D' }}
                    aria-hidden="true"
                  />
                  <span className="text-xs sm:text-sm font-medium text-[var(--color-primary-navy)]">
                    {item.variantName}
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <p className="text-xs sm:text-sm font-semibold text-[var(--color-text-secondary)]">
                  Qty: {item.quantity}
                </p>
                <p className="text-base sm:text-xl font-extrabold text-[var(--color-racing-red)]">
                  {formatINR(item.price * item.quantity)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Delivery & Payment Recap */}
      {address && (
        <div className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5">
            <MapPin
              className="w-4 h-4 text-[var(--color-racing-red)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold text-[var(--color-primary-navy)]">
                Delivering to {address.fullName}
              </p>
              <p className="text-[var(--color-text-secondary)] mt-0.5">
                {address.addressLine}, {address.city}, {address.state} {address.pincode}
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0 space-y-0.5">
            {pricing.couponCode && pricing.couponDiscount > 0 && (
              <p className="text-[var(--color-success-green)] font-semibold">
                Coupon {pricing.couponCode}: −{formatINR(pricing.couponDiscount)}
              </p>
            )}
            <p className="font-semibold text-[var(--color-primary-navy)]">
              Delivery: {pricing.isFreeDelivery ? 'Free' : formatINR(pricing.deliveryFee)}
            </p>
            {pricing.totalSavings > 0 && (
              <p className="text-[var(--color-success-green)] font-bold">
                Total saved: {formatINR(pricing.totalSavings)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Continue Shopping CTA */}
      <div className="pt-2 pb-4 flex flex-col items-center gap-3 text-center">
        <button
          type="button"
          onClick={handleContinueShopping}
          className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-[var(--color-white)] font-semibold text-[15px] transition-colors shadow-sm cursor-pointer"
        >
          <span>Continue shopping</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <p className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>Your bag is empty.</span>
        </p>
      </div>
    </section>
  );
}
