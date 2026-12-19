'use client';

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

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

function fromServer(payload: unknown): CartLine[] {
  if (!payload || typeof payload !== 'object' || !Array.isArray((payload as { items?: unknown }).items)) return [];
  return (payload as { items: Array<Record<string, unknown>> }).items.flatMap(item => {
    const product = item.product as Record<string, unknown> | undefined;
    const vendor = product?.vendor as Record<string, unknown> | undefined;
    const images = product?.images;
    const quantity = Number(item.quantity);
    const price = Number(product?.price);
    const stock = Number(product?.stock);
    if (!product || typeof product.id !== 'string' || typeof product.name !== 'string' ||
      !Number.isFinite(price) || !Number.isInteger(quantity) || quantity < 1 ||
      !Number.isInteger(stock) || stock < 0) return [];
    return [{
      product: {
        id: product.id, name: product.name, price, stock,
        image: Array.isArray(images) && typeof images[0] === 'string' ? images[0] : null,
        vendorName: typeof vendor?.name === 'string' ? vendor.name : 'Marketplace seller',
        vendorSlug: typeof vendor?.slug === 'string' ? vendor.slug : '',
      },
      quantity,
    }];
  });
}

function readLocal(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((line): line is CartLine =>
      line && line.product && typeof line.product.id === 'string' &&
      typeof line.product.name === 'string' && Number.isFinite(Number(line.product.price)) &&
      Number.isInteger(line.quantity) && line.quantity > 0 &&
      Number.isInteger(line.product.stock) && line.product.stock >= 0
    ).map(line => ({ ...line, product: { ...line.product, price: Number(line.product.price) } }));
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const mutationQueue = useRef<Promise<void>>(Promise.resolve());
  const mutationVersion = useRef(0);

  const refreshFromServer = useCallback(async (expectedVersion: number) => {
    const response = await fetch('/api/cart', { cache: 'no-store' });
    if (!response.ok) return;
    const remote = await response.json();
    // Do not let an older response overwrite a newer optimistic cart mutation.
    if (mutationVersion.current === expectedVersion) setItems(fromServer(remote));
  }, []);

  const queueServerMutation = useCallback((operation: () => Promise<Response>) => {
    const version = ++mutationVersion.current;
    mutationQueue.current = mutationQueue.current.then(async () => {
      try {
        await operation();
      } finally {
        if (mutationVersion.current === version) {
          try { await refreshFromServer(version); } catch { /* retain the optimistic local cart while offline */ }
        }
      }
    }).catch(() => undefined);
  }, [refreshFromServer]);

  useEffect(() => {
    let cancelled = false;
    async function initialise() {
      const localItems = readLocal();
      if (!cancelled) setItems(localItems);
      try {
        const response = await fetch('/api/cart', { cache: 'no-store' });
        if (response.status === 401 || !response.ok) return;
        let remote = await response.json();
        // Merge only products not already saved remotely; never add quantities twice on repeat visits.
        const existingIds = new Set(fromServer(remote).map(line => line.product.id));
        for (const line of localItems) {
          if (existingIds.has(line.product.id)) continue;
          const added = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: line.product.id, quantity: line.quantity }),
          });
          if (!added.ok) continue;
        }
        const refreshed = await fetch('/api/cart', { cache: 'no-store' });
        if (refreshed.ok) remote = await refreshed.json();
        if (!cancelled) {
          setAuthenticated(true);
          setItems(fromServer(remote));
        }
      } catch {
        // Keep the local cart available when the API is temporarily unreachable.
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    void initialise();
    return () => { cancelled = true; };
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
    if (authenticated) queueServerMutation(() => fetch('/api/cart', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, quantity }),
    }));
  }, [authenticated, queueServerMutation]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems(current => current.flatMap(line => {
      if (line.product.id !== productId) return [line];
      if (quantity <= 0) return [];
      return [{ ...line, quantity: Math.min(Math.floor(quantity), line.product.stock) }];
    }));
    if (authenticated) {
      if (quantity <= 0) queueServerMutation(() => fetch(`/api/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }));
      else queueServerMutation(() => fetch(`/api/cart/items/${encodeURIComponent(productId)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      }));
    }
  }, [authenticated, queueServerMutation]);

  const remove = useCallback((productId: string) => {
    setItems(current => current.filter(line => line.product.id !== productId));
    if (authenticated) queueServerMutation(() => fetch(`/api/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }));
  }, [authenticated, queueServerMutation]);

  const clear = useCallback(() => {
    setItems([]);
    if (authenticated) queueServerMutation(() => fetch('/api/cart', { method: 'DELETE' }));
  }, [authenticated, queueServerMutation]);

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
