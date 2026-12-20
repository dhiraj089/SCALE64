import productsData from '../data/products.json';

export function getPublishedProducts(products = productsData) {
  return products.filter(
    (product) =>
      product.published !== false &&
      Array.isArray(product.variants) &&
      product.variants.some((variant) => Boolean(variant?.image))
  );
}

export function getProductById(productId, products = productsData) {
  return products.find((product) => product.id === productId) || null;
}

export function getAvailableVariants(product) {
  if (!product || !Array.isArray(product.variants)) return [];
  return product.variants.filter((variant) => Boolean(variant?.image));
}

export function getDefaultVariant(product) {
  const available = getAvailableVariants(product);
  return available[0] || product?.variants?.[0] || null;
}

export function resolveProductVariant(product, variantIdOrName) {
  const available = getAvailableVariants(product);
  const pool = available.length > 0 ? available : product?.variants || [];
  if (!pool.length) return null;

  if (variantIdOrName) {
    const byId = pool.find((variant) => variant.id === variantIdOrName);
    if (byId) return byId;

    const byName = pool.find((variant) => variant.name === variantIdOrName);
    if (byName) return byName;
  }

  return pool[0];
}

export function resolveVariantImage(productId, variantIdOrName, fallbackImage = '') {
  const product = getProductById(productId);
  if (!product) return fallbackImage;
  const variant = resolveProductVariant(product, variantIdOrName);
  return variant?.image || product.image || fallbackImage;
}

export function getVariantStock(productId, variantIdOrName) {
  const product = getProductById(productId);
  if (!product) return 10;
  const variant = resolveProductVariant(product, variantIdOrName);
  const stock = Number(variant?.stock ?? product.stockCount ?? 10);
  return Number.isFinite(stock) && stock > 0 ? stock : 1;
}
