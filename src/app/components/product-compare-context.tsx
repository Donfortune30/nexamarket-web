'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'nexamarket:product-compare:v1';
export const MAX_COMPARE_PRODUCTS = 4;

type ProductCompareContextValue = {
  productIds: string[];
  hydrated: boolean;
  addProduct: (id: string) => void;
  removeProduct: (id: string) => void;
  clearProducts: () => void;
};

const ProductCompareContext = createContext<ProductCompareContextValue | null>(null);

export function ProductCompareProvider({ children }: { children: React.ReactNode }) {
  const [productIds, setProductIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) {
        setProductIds([...new Set(saved.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 128))].slice(0, MAX_COMPARE_PRODUCTS));
      }
    } catch {
      setProductIds([]);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(productIds));
    } catch {
      // Comparison remains usable for the current session if storage is unavailable.
    }
  }, [productIds, hydrated]);

  const addProduct = useCallback((id: string) => {
    if (!id || id.length > 128) return;
    setProductIds(current => current.includes(id) || current.length >= MAX_COMPARE_PRODUCTS ? current : [...current, id]);
  }, []);
  const removeProduct = useCallback((id: string) => setProductIds(current => current.filter(item => item !== id)), []);
  const clearProducts = useCallback(() => setProductIds([]), []);

  const value = useMemo(() => ({ productIds, hydrated, addProduct, removeProduct, clearProducts }), [productIds, hydrated, addProduct, removeProduct, clearProducts]);
  return <ProductCompareContext.Provider value={value}>{children}</ProductCompareContext.Provider>;
}

export function useProductCompare() {
  const value = useContext(ProductCompareContext);
  if (!value) throw new Error('useProductCompare must be used within ProductCompareProvider');
  return value;
}
