/**
 * Cart Context - Global State Management for Shopping Cart
 * Provides cart functionality across the entire app
 */

import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { MenuItem, OrderItem, CartContextType } from '../types';

// Create context with default values
const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

/**
 * Cart Provider Component
 * Wraps the app and provides cart state and functions to all children
 */
export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string | null>(null);

  /**
   * Add item to cart
   * If cart has items from a different restaurant, clear cart first
   */
  const addToCart = useCallback((item: MenuItem, newRestaurantId: string, newRestaurantName: string) => {
    // If adding from a different restaurant, clear the cart
    if (restaurantId && restaurantId !== newRestaurantId) {
      setItems([]);
    }

    setRestaurantId(newRestaurantId);
    setRestaurantName(newRestaurantName);

    setItems((currentItems) => {
      // Check if item already exists in cart
      const existingItem = currentItems.find((i) => i.menuItemId === item.id);
      
      if (existingItem) {
        // Increase quantity if item exists
        return currentItems.map((i) =>
          i.menuItemId === item.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      
      // Add new item to cart
      return [
        ...currentItems,
        {
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          image: item.image,
        },
      ];
    });
  }, [restaurantId]);

  /**
   * Remove item from cart completely
   */
  const removeFromCart = useCallback((menuItemId: string) => {
    setItems((currentItems) => {
      const newItems = currentItems.filter((i) => i.menuItemId !== menuItemId);
      
      // If cart is empty, reset restaurant info
      if (newItems.length === 0) {
        setRestaurantId(null);
        setRestaurantName(null);
      }
      
      return newItems;
    });
  }, []);

  /**
   * Update quantity of an item
   * If quantity becomes 0, remove the item
   */
  const updateQuantity = useCallback((menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(menuItemId);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((i) =>
        i.menuItemId === menuItemId
          ? { ...i, quantity }
          : i
      )
    );
  }, [removeFromCart]);

  /**
   * Clear entire cart
   */
  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurantId(null);
    setRestaurantName(null);
  }, []);

  /**
   * Calculate total price of all items in cart
   */
  const totalPrice = useMemo(() => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [items]);

  /**
   * Calculate total item count in cart
   */
  const itemCount = useMemo(() => {
    return items.reduce((count, item) => count + item.quantity, 0);
  }, [items]);

  const value: CartContextType = {
    items,
    restaurantId,
    restaurantName,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalPrice,
    itemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Custom hook to use cart context
 * Throws error if used outside CartProvider
 */
export function useCart(): CartContextType {
  const context = useContext(CartContext);
  
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  
  return context;
}

