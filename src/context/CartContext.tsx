import React, { createContext, useEffect, useState, ReactNode } from 'react';
import { CartItem, Product } from '../types';

interface CartContextProps {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  refreshProducts: (latest: Product[], missingIds: number[]) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

export const CartContext = createContext<CartContextProps | undefined>(undefined);

const STORAGE_KEY = 'online-store-cart';
const clamp = (quantity: number, stock: number) => Math.max(1, Math.min(stock, quantity));

const loadCart = (): CartItem[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((item) => item?.product && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    return [];
  }
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  // Kept in localStorage so the cart survives closing the tab and the sign-in redirect.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, quantity: number) =>
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (!existing) return [...current, { product, quantity: clamp(quantity, product.stockQuantity) }];
      return current.map((item) =>
        item === existing ? { product, quantity: clamp(item.quantity + quantity, product.stockQuantity) } : item);
    });

  const removeFromCart = (productId: number) =>
    setItems((current) => current.filter((item) => item.product.id !== productId));

  const updateQuantity = (productId: number, quantity: number) =>
    setItems((current) => current.map((item) =>
      item.product.id === productId ? { ...item, quantity: clamp(quantity, item.product.stockQuantity) } : item));

  // Brings saved prices and stock up to date, and drops products that no longer exist.
  const refreshProducts = React.useCallback((latest: Product[], missingIds: number[]) =>
    setItems((current) => current
      .filter((item) => !missingIds.includes(item.product.id))
      .map((item) => {
        const product = latest.find((p) => p.id === item.product.id) ?? item.product;
        return { product, quantity: Math.min(item.quantity, Math.max(product.stockQuantity, 1)) };
      })), []);

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems: items, addToCart, removeFromCart, updateQuantity, refreshProducts, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};
