import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem, CouponResult } from '../types';

interface CartState {
  items: CartItem[];
  coupon: string | null;
  discountPercent: number;
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, size: number) => void;
  updateQuantity: (productId: string, size: number, quantity: number) => void;
  clear: () => void;
  applyCoupon: (result: CouponResult) => void;
  clearCoupon: () => void;
}

const CartContext = createContext<CartState | undefined>(undefined);
const STORAGE_KEY = 'vs-sneakers-cart';

function loadItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadItems);
  const [coupon, setCoupon] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === item.productId && i.size === item.size,
      );
      if (idx >= 0) {
        const next = [...prev];
        const merged = Math.min(next[idx].quantity + item.quantity, item.stock);
        next[idx] = { ...next[idx], quantity: merged };
        return next;
      }
      return [...prev, item];
    });
  };

  const removeItem = (productId: string, size: number) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  };

  const updateQuantity = (productId: string, size: number, quantity: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
          : i,
      ),
    );
  };

  const clear = () => {
    setItems([]);
    setCoupon(null);
    setDiscountPercent(0);
  };

  const applyCoupon = (result: CouponResult) => {
    if (result.valid && result.code) {
      setCoupon(result.code);
      setDiscountPercent(result.discountPercent || 0);
    }
  };

  const clearCoupon = () => {
    setCoupon(null);
    setDiscountPercent(0);
  };

  const count = useMemo(() => items.reduce((acc, i) => acc + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    [items],
  );
  const discount = useMemo(
    () => Math.round(subtotal * (discountPercent / 100) * 100) / 100,
    [subtotal, discountPercent],
  );
  const total = useMemo(
    () => Math.round((subtotal - discount) * 100) / 100,
    [subtotal, discount],
  );

  const value: CartState = {
    items,
    coupon,
    discountPercent,
    count,
    subtotal,
    discount,
    total,
    addItem,
    removeItem,
    updateQuantity,
    clear,
    applyCoupon,
    clearCoupon,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
  return ctx;
}
