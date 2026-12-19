const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Format a numeric amount in Indian Rupees (e.g. ₹1,199).
 */
export function formatINR(amount) {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return INR_FORMATTER.format(Math.round(safeAmount));
}

/**
 * Calculate integer discount percentage dynamically from MRP and selling price.
 */
export function getDiscountPercentage(mrp, sellingPrice) {
  const validMrp = Number(mrp);
  const validPrice = Number(sellingPrice);
  if (!Number.isFinite(validMrp) || !Number.isFinite(validPrice) || validMrp <= 0 || validPrice >= validMrp) {
    return 0;
  }
  return Math.round(((validMrp - validPrice) / validMrp) * 100);
}
