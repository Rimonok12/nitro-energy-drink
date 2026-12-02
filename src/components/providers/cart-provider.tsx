"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { getProduct, products, type ProductId } from "@/lib/products";

export type CartLine = { id: ProductId; qty: number };

/** Most cans of one flavour a single cart line can hold. */
export const MAX_QTY = 24;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (id: ProductId, qty?: number) => void;
  setQty: (id: ProductId, qty: number) => void;
  remove: (id: ProductId) => void;
};

const STORAGE_KEY = "nitro-cart";
const CartContext = createContext<CartContextValue | null>(null);

const clampQty = (qty: number) => Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));

function isProductId(value: unknown): value is ProductId {
  return products.some((product) => product.id === value);
}

// Storage can be blocked (privacy settings, some in-app browsers) or full, so a
// failure here only means the cart lives in memory for this visit.
function readStoredCart(): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];

    const quantities = new Map<ProductId, number>();
    for (const line of parsed) {
      if (isProductId(line?.id) && Number.isFinite(line?.qty)) {
        quantities.set(line.id, clampQty((quantities.get(line.id) ?? 0) + line.qty));
      }
    }
    return [...quantities].filter(([, qty]) => qty > 0).map(([id, qty]) => ({ id, qty }));
  } catch {
    return [];
  }
}

function writeStoredCart(lines: CartLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Keep going with the in-memory cart.
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring client-only storage after hydration
    setLines(readStoredCart());
    setHydrated(true);

    // Keep several open tabs in step instead of letting the last one overwrite the others.
    const syncFromOtherTab = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setLines(readStoredCart());
    };
    window.addEventListener("storage", syncFromOtherTab);
    return () => window.removeEventListener("storage", syncFromOtherTab);
  }, []);

  useEffect(() => {
    if (hydrated) writeStoredCart(lines);
  }, [lines, hydrated]);

  const add = useCallback((id: ProductId, qty = 1) => {
    setLines((current) =>
      current.some((line) => line.id === id)
        ? current.map((line) => (line.id === id ? { ...line, qty: clampQty(line.qty + qty) } : line))
        : [...current, { id, qty: clampQty(qty) }],
    );
  }, []);

  const setQty = useCallback((id: ProductId, qty: number) => {
    const next = clampQty(qty);
    setLines((current) =>
      next === 0
        ? current.filter((line) => line.id !== id)
        : current.map((line) => (line.id === id ? { ...line, qty: next } : line)),
    );
  }, []);

  const remove = useCallback((id: ProductId) => {
    setLines((current) => current.filter((line) => line.id !== id));
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = lines.reduce((sum, line) => sum + getProduct(line.id).price * line.qty, 0);
    return { lines, count, subtotal, add, setQty, remove };
  }, [lines, add, setQty, remove]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
