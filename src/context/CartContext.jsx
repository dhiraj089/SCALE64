import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.CART, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, items);
  }, [items]);

  const addToCart = (product, variant, quantity = 1) => {
    const safeQty = Math.max(1, Math.min(99, Number(quantity) || 1));
    const variantName = variant?.name || product.variants?.[0]?.name || 'Standard';
    const variantHex = variant?.hex || product.variants?.[0]?.hex || '#08172D';
    const cartKey = `${product.id}::${variantName}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartKey === cartKey);
      if (existingIndex !== -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: Math.min(99, item.quantity + safeQty) }
            : item
        );
      }

      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          diecastManufacturer: product.diecastManufacturer,
          scale: product.scale,
          image: product.image,
          variantName,
          variantHex,
          price: product.price,
          mrp: product.mrp,
          quantity: safeQty,
        },
      ];
    });
  };

  const updateQuantity = (cartKey, nextQty) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: Math.min(99, nextQty) } : item
      )
    );
  };

  const removeFromCart = (cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setItems([]);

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
      removeFromCart,
      clearCart,
    }),
    [items, totalItemCount, subtotal]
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
