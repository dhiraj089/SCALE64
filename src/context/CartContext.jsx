import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import {
  getProductById,
  getVariantStock,
  resolveProductVariant,
  resolveVariantImage,
} from '../utils/productVariants';
import {
  calculateOrderPricing,
  evaluateCoupon,
  findCouponByCode,
  normalizeCouponCode,
} from '../utils/pricing';
import { formatINR } from '../utils/currency';
import { useToast } from './ToastContext';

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
  const maxStock = getVariantStock(item.productId, variantId);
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
    maxStock,
    quantity: Math.max(1, Math.min(maxStock, Number(item.quantity) || 1)),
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
        quantity: Math.min(existing.maxStock, existing.quantity + normalized.quantity),
      });
    } else {
      mergedByKey.set(normalized.cartKey, normalized);
    }
  });

  return Array.from(mergedByKey.values());
}

function computeSubtotal(cartItems) {
  return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function CartProvider({ children }) {
  const { showToast } = useToast();

  const [items, setItems] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.CART, []);
    return hydrateCartItems(saved);
  });

  const [appliedCouponCode, setAppliedCouponCode] = useState(() => {
    const savedCode = readStorage(STORAGE_KEYS.COUPON, null);
    if (!savedCode || typeof savedCode !== 'string') return null;
    const normalized = normalizeCouponCode(savedCode);
    const coupon = findCouponByCode(normalized);
    if (!coupon) return null;
    const initialItems = hydrateCartItems(readStorage(STORAGE_KEYS.CART, []));
    const evaluation = evaluateCoupon(coupon, computeSubtotal(initialItems));
    return evaluation.eligible ? coupon.code : null;
  });

  const [lastOrder, setLastOrder] = useState(() =>
    readStorage(STORAGE_KEYS.LAST_ORDER, null)
  );

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const appliedCouponRef = useRef(appliedCouponCode);
  useEffect(() => {
    appliedCouponRef.current = appliedCouponCode;
  }, [appliedCouponCode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, items);
  }, [items]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.COUPON, appliedCouponCode);
  }, [appliedCouponCode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LAST_ORDER, lastOrder);
  }, [lastOrder]);

  const revalidateCouponForItems = useCallback(
    (nextItems) => {
      const currentCode = appliedCouponRef.current;
      if (!currentCode) return;

      const nextSubtotal = computeSubtotal(nextItems);
      const coupon = findCouponByCode(currentCode);
      const evaluation = evaluateCoupon(coupon, nextSubtotal);

      if (!evaluation.eligible) {
        setAppliedCouponCode(null);
        if (nextSubtotal > 0) {
          if (evaluation.reason === 'min_order' && coupon) {
            showToast(
              `Coupon ${coupon.code} removed — minimum order is ${formatINR(coupon.minOrder)}.`,
              'info'
            );
          } else if (evaluation.message) {
            showToast(evaluation.message, 'info');
          }
        }
      }
    },
    [showToast]
  );

  const pricing = useMemo(
    () => calculateOrderPricing(items, appliedCouponCode),
    [items, appliedCouponCode]
  );

  const addToCart = useCallback((product, variant, quantity = 1) => {
    const resolvedVariant = resolveProductVariant(
      product,
      variant?.id || variant?.name
    );
    const variantId = resolvedVariant?.id || 'standard';
    const variantName = resolvedVariant?.name || 'Standard';
    const variantHex = resolvedVariant?.hex || '#08172D';
    const variantImage = resolvedVariant?.image || product.image;
    const maxStock = getVariantStock(product.id, variantId);
    const safeQty = Math.max(1, Math.min(maxStock, Number(quantity) || 1));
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
                maxStock,
                quantity: Math.min(maxStock, item.quantity + safeQty),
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
          maxStock,
          quantity: safeQty,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback(
    (cartKey, nextQty) => {
      if (nextQty < 1) return;
      const nextItems = itemsRef.current.map((item) => {
        if (item.cartKey !== cartKey) return item;
        const maxStock = item.maxStock || getVariantStock(item.productId, item.variantId);
        return { ...item, maxStock, quantity: Math.max(1, Math.min(maxStock, nextQty)) };
      });
      itemsRef.current = nextItems;
      setItems(nextItems);
      revalidateCouponForItems(nextItems);
    },
    [revalidateCouponForItems]
  );

  const updateItemVariant = useCallback(
    (cartKey, nextVariantId) => {
      const prev = itemsRef.current;
      const mergeResult = { merged: false, capped: false, variantName: '' };

      const targetIndex = prev.findIndex((item) => item.cartKey === cartKey);
      if (targetIndex === -1) return mergeResult;
      const target = prev[targetIndex];

      const product = getProductById(target.productId);
      const nextVariant = resolveProductVariant(product, nextVariantId);
      if (!nextVariant) return mergeResult;

      const nextCartKey = `${target.productId}::${nextVariant.id}`;
      if (nextCartKey === cartKey) return mergeResult;

      const nextMaxStock = getVariantStock(target.productId, nextVariant.id);
      mergeResult.variantName = nextVariant.name;

      const existingTargetIdx = prev.findIndex((item) => item.cartKey === nextCartKey);
      let nextItems;

      if (existingTargetIdx !== -1) {
        mergeResult.merged = true;
        const combined = prev[existingTargetIdx].quantity + target.quantity;
        const clamped = Math.min(nextMaxStock, combined);
        if (combined > nextMaxStock) {
          mergeResult.capped = true;
        }

        nextItems = prev
          .filter((item) => item.cartKey !== cartKey)
          .map((item) =>
            item.cartKey === nextCartKey
              ? {
                  ...item,
                  maxStock: nextMaxStock,
                  image: nextVariant.image || product?.image || item.image,
                  quantity: clamped,
                }
              : item
          );
      } else {
        const clampedQty = Math.min(nextMaxStock, target.quantity);
        if (target.quantity > nextMaxStock) {
          mergeResult.capped = true;
        }

        nextItems = prev.map((item, idx) =>
          idx === targetIndex
            ? {
                ...target,
                cartKey: nextCartKey,
                variantId: nextVariant.id,
                variantName: nextVariant.name,
                variantHex: nextVariant.hex,
                image: nextVariant.image || product?.image || target.image,
                maxStock: nextMaxStock,
                quantity: clampedQty,
              }
            : item
        );
      }

      itemsRef.current = nextItems;
      setItems(nextItems);
      revalidateCouponForItems(nextItems);

      return mergeResult;
    },
    [revalidateCouponForItems]
  );

  const removeFromCart = useCallback(
    (cartKey) => {
      const nextItems = itemsRef.current.filter((item) => item.cartKey !== cartKey);
      itemsRef.current = nextItems;
      setItems(nextItems);
      revalidateCouponForItems(nextItems);
    },
    [revalidateCouponForItems]
  );

  const restoreCartItem = useCallback((itemToRestore) => {
    if (!itemToRestore?.productId) return;
    const normalized = normalizeStoredCartItem(itemToRestore);
    if (!normalized) return;

    setItems((prev) => {
      const existingIdx = prev.findIndex((item) => item.cartKey === normalized.cartKey);
      if (existingIdx !== -1) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                quantity: Math.min(item.maxStock, item.quantity + normalized.quantity),
              }
            : item
        );
      }
      return [normalized, ...prev];
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCouponCode(null);
  }, []);

  const applyCoupon = useCallback(
    (rawCode) => {
      const normalized = normalizeCouponCode(rawCode);
      if (!normalized) {
        return {
          ok: false,
          reason: 'empty',
          message: 'Please enter a coupon code.',
        };
      }

      const coupon = findCouponByCode(normalized);
      const evaluation = evaluateCoupon(coupon, pricing.sellingSubtotal);

      if (!evaluation.eligible) {
        return {
          ok: false,
          reason: evaluation.reason,
          message: evaluation.message,
          remainingAmount: evaluation.remainingAmount,
        };
      }

      setAppliedCouponCode(coupon.code);
      return {
        ok: true,
        coupon,
        discount: evaluation.discount,
        message: evaluation.message,
      };
    },
    [pricing.sellingSubtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
  }, []);

  const completeOrder = useCallback((orderSnapshot) => {
    const immutableSnapshot = JSON.parse(JSON.stringify(orderSnapshot));
    setLastOrder(immutableSnapshot);
    setItems([]);
    setAppliedCouponCode(null);
    return immutableSnapshot;
  }, []);

  const totalItemCount = pricing.itemCount;
  const subtotal = pricing.sellingSubtotal;

  const value = useMemo(
    () => ({
      items,
      totalItemCount,
      subtotal,
      pricing,
      appliedCouponCode: pricing.appliedCoupon?.code || null,
      appliedCoupon: pricing.appliedCoupon,
      lastOrder,
      addToCart,
      updateQuantity,
      updateItemVariant,
      removeFromCart,
      restoreCartItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      completeOrder,
    }),
    [
      items,
      totalItemCount,
      subtotal,
      pricing,
      lastOrder,
      addToCart,
      updateQuantity,
      updateItemVariant,
      removeFromCart,
      restoreCartItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      completeOrder,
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
