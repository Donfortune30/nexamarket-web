'use client';

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type CartProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string | null;
  vendorName: string;
  vendorSlug: string;
};
export type CartLine = { product: CartProduct; quantity: number };
type CartContextValue = {
  items: CartLine[];
  ready: boolean;
  count: number;
  add: (product: CartProduct, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};
const STORAGE_KEY = 'nexamarket_cart_v1';
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.filter((line): line is CartLine =>
            line && line.product && typeof line.product.id === 'string' &&
            typeof line.product.name === 'string' && Number.isFinite(Number(line.product.price)) &&
            Number.isInteger(line.quantity) && line.quantity > 0 &&
            Number.isInteger(line.product.stock) && line.product.stock >= 0
          ).map(line => ({ ...line, product: { ...line.product, price: Number(line.product.price) } })));
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally { setReady(true); }
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((product: CartProduct, quantity = 1) => {
    if (product.stock < 1 || quantity < 1) return;
    setItems(current => {
      const existing = current.find(line => line.product.id === product.id);
      if (!existing) return [...current, { product, quantity: Math.min(quantity, product.stock) }];
      return current.map(line => line.product.id === product.id
        ? { product, quantity: Math.min(line.quantity + quantity, product.stock) }
        : line);
    });
  }, []);
  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems(current => current.flatMap(line => {
      if (line.product.id !== productId) return [line];
      if (quantity <= 0) return [];
      return [{ ...line, quantity: Math.min(Math.floor(quantity), line.product.stock) }];
    }));
  }, []);
  const remove = useCallback((productId: string) => setItems(current => current.filter(line => line.product.id !== productId)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({
    items, ready, count: items.reduce((sum, line) => sum + line.quantity, 0),
    add, setQuantity, remove, clear,
  }), [items, ready, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider.');
  return value;
}
