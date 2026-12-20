import { ALL_COUPONS, COUPONS } from '../data/coupons.js';
import { formatINR } from './currency.js';

export const FREE_DELIVERY_THRESHOLD = 999; // Free when sellingSubtotal > 999
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_ORDER_VALUE = 5000; // COD enabled only when finalPayable < 5000

export function normalizeCouponCode(rawCode) {
  return String(rawCode || '').trim().toUpperCase();
}

export function isCouponExpired(coupon, referenceDate = new Date()) {
  if (!coupon?.expiryDate) return false;
  const expiryEnd = new Date(`${coupon.expiryDate}T23:59:59+05:30`);
  if (Number.isNaN(expiryEnd.getTime())) return false;
  return referenceDate.getTime() > expiryEnd.getTime();
}

export function findCouponByCode(rawCode) {
  const normalized = normalizeCouponCode(rawCode);
  if (!normalized) return null;
  return ALL_COUPONS.find((coupon) => coupon.code === normalized) || null;
}

export function evaluateCoupon(coupon, sellingSubtotal, referenceDate = new Date()) {
  const safeSubtotal = Math.max(0, Number(sellingSubtotal) || 0);

  if (!coupon) {
    return {
      eligible: false,
      reason: 'invalid',
      discount: 0,
      remainingAmount: 0,
      message: 'Invalid coupon code. Please check the code and try again.',
    };
  }

  if (isCouponExpired(coupon, referenceDate)) {
    return {
      eligible: false,
      reason: 'expired',
      discount: 0,
      remainingAmount: 0,
      message: `Coupon ${coupon.code} expired on ${coupon.expiryLabel}.`,
    };
  }

  if (safeSubtotal <= 0) {
    return {
      eligible: false,
      reason: 'empty_bag',
      discount: 0,
      remainingAmount: coupon.minOrder,
      message: 'Add items to your bag before applying a coupon.',
    };
  }

  if (safeSubtotal < coupon.minOrder) {
    const remainingAmount = Math.max(0, Math.ceil(coupon.minOrder - safeSubtotal));
    return {
      eligible: false,
      reason: 'min_order',
      discount: 0,
      remainingAmount,
      message: `Add ${formatINR(remainingAmount)} more to unlock ${coupon.code}.`,
    };
  }

  let rawDiscount;
  if (coupon.type === 'percent') {
    rawDiscount = Math.round((safeSubtotal * coupon.value) / 100);
    if (Number.isFinite(coupon.maxDiscount)) {
      rawDiscount = Math.min(rawDiscount, coupon.maxDiscount);
    }
  } else {
    rawDiscount = coupon.value;
  }

  const discount = Math.max(0, Math.min(rawDiscount, safeSubtotal));

  return {
    eligible: true,
    reason: null,
    discount,
    remainingAmount: 0,
    message: `Coupon ${coupon.code} applied! You save ${formatINR(discount)}.`,
  };
}

export function getCouponBuckets(sellingSubtotal, referenceDate = new Date()) {
  const available = [];
  const unavailable = [];

  COUPONS.forEach((coupon) => {
    const evaluation = evaluateCoupon(coupon, sellingSubtotal, referenceDate);
    const entry = { coupon, evaluation };
    if (evaluation.eligible) {
      available.push(entry);
    } else {
      unavailable.push(entry);
    }
  });

  available.sort((a, b) => {
    if (b.evaluation.discount !== a.evaluation.discount) {
      return b.evaluation.discount - a.evaluation.discount;
    }
    return a.coupon.minOrder - b.coupon.minOrder;
  });

  unavailable.sort((a, b) => a.evaluation.remainingAmount - b.evaluation.remainingAmount);

  const bestCouponCode =
    available.length > 0 && available[0].evaluation.discount > 0
      ? available[0].coupon.code
      : null;

  return {
    available,
    unavailable,
    bestCouponCode,
  };
}

/**
 * Single shared pricing calculation used across Shopping Bag, Coupons, Checkout, and Order Confirmation.
 */
export function calculateOrderPricing(items = [], appliedCouponCode = null, referenceDate = new Date()) {
  const safeItems = Array.isArray(items) ? items : [];

  const itemCount = safeItems.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0);

  const totalMrp = safeItems.reduce((sum, item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const mrp = Math.max(Number(item.mrp) || 0, Number(item.price) || 0);
    return sum + mrp * qty;
  }, 0);

  const sellingSubtotal = safeItems.reduce((sum, item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.price) || 0);
    return sum + price * qty;
  }, 0);

  const productDiscount = Math.max(0, totalMrp - sellingSubtotal);

  const appliedCoupon = appliedCouponCode ? findCouponByCode(appliedCouponCode) : null;
  const couponEvaluation = appliedCoupon
    ? evaluateCoupon(appliedCoupon, sellingSubtotal, referenceDate)
    : null;

  const couponDiscount = couponEvaluation?.eligible ? couponEvaluation.discount : 0;

  const deliveryFee =
    itemCount === 0
      ? 0
      : sellingSubtotal > FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;

  const amountForFreeDelivery =
    itemCount > 0 && sellingSubtotal <= FREE_DELIVERY_THRESHOLD
      ? FREE_DELIVERY_THRESHOLD + 1 - sellingSubtotal
      : 0;

  const finalPayable = Math.max(0, sellingSubtotal - couponDiscount + deliveryFee);
  const totalSavings = Math.max(0, productDiscount + couponDiscount);
  const isCodAvailable = finalPayable > 0 && finalPayable < COD_MAX_ORDER_VALUE;

  return {
    itemCount,
    totalMrp,
    sellingSubtotal,
    productDiscount,
    appliedCoupon: couponEvaluation?.eligible ? appliedCoupon : null,
    couponEvaluation,
    couponDiscount,
    deliveryFee,
    isFreeDelivery: itemCount > 0 && deliveryFee === 0,
    amountForFreeDelivery,
    finalPayable,
    totalSavings,
    isCodAvailable,
  };
}
