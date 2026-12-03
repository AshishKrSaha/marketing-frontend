import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'll-basket';
const CartContext = createContext(null);

function readStored() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Basket kept in the browser. Prices shown here are a preview; the server
// recalculates them when the order is placed.
export function CartProvider({ children }) {
  const [items, setItems] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: basket lasts for this visit only */
    }
  }, [items]);

  const value = useMemo(() => {
    const add = (product, qty = 1) =>
      setItems((list) => {
        const existing = list.find((i) => i.product === product._id);
        if (existing) return list.map((i) => (i === existing ? { ...i, qty: Math.min(99, i.qty + qty) } : i));
        return [
          ...list,
          {
            product: product._id,
            slug: product.slug,
            title: product.title,
            price: product.price,
            image: product.images?.[0] || null,
            section: product.section,
            qty,
          },
        ];
      });
    const setQty = (id, qty) =>
      setItems((list) => list.map((i) => (i.product === id ? { ...i, qty: Math.max(1, Math.min(99, qty)) } : i)));
    const remove = (id) => setItems((list) => list.filter((i) => i.product !== id));
    const clear = () => setItems([]);
    const count = items.reduce((n, i) => n + i.qty, 0);
    const total = items.reduce((n, i) => n + i.qty * i.price, 0);
    return { items, add, setQty, remove, clear, count, total };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
