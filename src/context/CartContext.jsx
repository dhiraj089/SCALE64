import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import {
  getProductById,
  resolveProductVariant,
  resolveVariantImage,
} from '../utils/productVariants';

const CartContext = createContext(null);

function normalizeStoredCartItem(item) {
  if (!item || !item.productId) return null;

  const product = getProductById(item.productId);
  const resolvedVariant = product
    ? resolveProductVariant(product, item.variantId || item.variantName)
    : null;

  const variantId =
    resolvedVariant?.id ||
    item.variantId ||
    String(item.variantName || 'standard')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
  const variantName = resolvedVariant?.name || item.variantName || 'Standard';
  const variantHex = resolvedVariant?.hex || item.variantHex || '#08172D';
  const image = resolveVariantImage(item.productId, variantId, item.image || '');
  const cartKey = `${item.productId}::${variantId}`;

  return {
    cartKey,
    productId: item.productId,
    variantId,
    name: product?.name || item.name,
    diecastManufacturer: product?.diecastManufacturer || item.diecastManufacturer,
    scale: product?.scale || item.scale || '1:64',
    image,
    variantName,
    variantHex,
    price: product?.price ?? item.price,
    mrp: product?.mrp ?? item.mrp,
    quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
  };
}

function hydrateCartItems(saved) {
  if (!Array.isArray(saved)) return [];
  const mergedByKey = new Map();

  saved.forEach((rawItem) => {
    const normalized = normalizeStoredCartItem(rawItem);
    if (!normalized) return;

    const existing = mergedByKey.get(normalized.cartKey);
    if (existing) {
      mergedByKey.set(normalized.cartKey, {
        ...existing,
        quantity: Math.min(99, existing.quantity + normalized.quantity),
      });
    } else {
      mergedByKey.set(normalized.cartKey, normalized);
    }
  });

  return Array.from(mergedByKey.values());
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.CART, []);
    return hydrateCartItems(saved);
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, items);
  }, [items]);

  const addToCart = useCallback((product, variant, quantity = 1) => {
    const safeQty = Math.max(1, Math.min(99, Number(quantity) || 1));
    const resolvedVariant = resolveProductVariant(
      product,
      variant?.id || variant?.name
    );
    const variantId = resolvedVariant?.id || 'standard';
    const variantName = resolvedVariant?.name || 'Standard';
    const variantHex = resolvedVariant?.hex || '#08172D';
    const variantImage = resolvedVariant?.image || product.image;
    const cartKey = `${product.id}::${variantId}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartKey === cartKey);
      if (existingIndex !== -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                image: variantImage,
                variantName,
                variantHex,
                quantity: Math.min(99, item.quantity + safeQty),
              }
            : item
        );
      }

      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          variantId,
          name: product.name,
          diecastManufacturer: product.diecastManufacturer,
          scale: product.scale,
          image: variantImage,
          variantName,
          variantHex,
          price: product.price,
          mrp: product.mrp,
          quantity: safeQty,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((cartKey, nextQty) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: Math.min(99, nextQty) } : item
      )
    );
  }, []);

  const updateItemVariant = useCallback((cartKey, nextVariantId) => {
    setItems((prev) => {
      const target = prev.find((item) => item.cartKey === cartKey);
      if (!target) return prev;

      const product = getProductById(target.productId);
      const nextVariant = resolveProductVariant(product, nextVariantId);
      if (!nextVariant) return prev;

      const nextCartKey = `${target.productId}::${nextVariant.id}`;
      if (nextCartKey === cartKey) return prev;

      const withoutCurrent = prev.filter((item) => item.cartKey !== cartKey);
      const existingTargetIdx = withoutCurrent.findIndex(
        (item) => item.cartKey === nextCartKey
      );

      if (existingTargetIdx !== -1) {
        return withoutCurrent.map((item, idx) =>
          idx === existingTargetIdx
            ? { ...item, quantity: Math.min(99, item.quantity + target.quantity) }
            : item
        );
      }

      return [
        ...withoutCurrent,
        {
          ...target,
          cartKey: nextCartKey,
          variantId: nextVariant.id,
          variantName: nextVariant.name,
          variantHex: nextVariant.hex,
          image: nextVariant.image || product?.image || target.image,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItemCount,
      subtotal,
      addToCart,
      updateQuantity,
      updateItemVariant,
      removeFromCart,
      clearCart,
    }),
    [
      items,
      totalItemCount,
      subtotal,
      addToCart,
      updateQuantity,
      updateItemVariant,
      removeFromCart,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
