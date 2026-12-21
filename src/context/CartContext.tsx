import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { productById } from '../data/products';
import type { CartItem, CartLine, Product } from '../types';

type AddOptions = {
  quantity?: number;
  colorId?: string;
  materialId?: string;
  openDrawer?: boolean;
};

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  subtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, options?: AddOptions) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = 'forma-cart-v1';
const WISHLIST_KEY = 'forma-wishlist-v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readCart(): CartItem[] {
  const raw = readJson<unknown>(CART_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is CartItem => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Partial<CartItem>;
    return (
      typeof candidate.key === 'string' &&
      typeof candidate.productId === 'string' &&
      typeof candidate.quantity === 'number' &&
      candidate.quantity > 0 &&
      !!productById(candidate.productId)
    );
  });
}

function readWishlist(): string[] {
  const raw = readJson<unknown>(WISHLIST_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((id): id is string => typeof id === 'string' && !!productById(id));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);
  const [wishlist, setWishlist] = useState<string[]>(readWishlist);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore unavailable storage.
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore unavailable storage.
    }
  }, [wishlist]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback((product: Product, options: AddOptions = {}) => {
    const quantity = Math.max(1, Math.min(99, Math.round(options.quantity ?? 1)));
    const colorId = options.colorId ?? product.colors[0]?.id ?? 'standard';
    const materialId = options.materialId ?? product.materialOptions?.[0]?.id;
    const key = `${product.id}::${colorId}::${materialId ?? ''}`;
    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        return current.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(99, item.quantity + quantity) } : item,
        );
      }
      return [...current, { key, productId: product.id, quantity, colorId, materialId }];
    });
    if (options.openDrawer !== false) setIsCartOpen(true);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((current) => current.filter((item) => item.key !== key));
      return;
    }
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, quantity: Math.min(99, Math.round(quantity)) } : item)),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
    );
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const lines = useMemo<CartLine[]>(() => {
    return items.flatMap((item) => {
      const product = productById(item.productId);
      if (!product) return [];
      return [{ ...item, product, lineTotal: product.price * item.quantity }];
    });
  }, [items]);

  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => lines.reduce((sum, line) => sum + line.lineTotal, 0), [lines]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      lines,
      count,
      subtotal,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
    }),
    [items, lines, count, subtotal, isCartOpen, openCart, closeCart, addItem, updateQuantity, removeItem, clearCart, wishlist, toggleWishlist, isWishlisted],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
