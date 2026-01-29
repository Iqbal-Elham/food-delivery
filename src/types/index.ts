/**
 * TypeScript types for the Food Delivery App
 * Following the data models specified in the project requirements
 */

// Restaurant model
export interface Restaurant {
  id: string;
  name: string;
  image: string;
  cuisine: string;
  rating?: number;
  deliveryTime?: string;
  description?: string;
}

// Menu item model
export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  description?: string;
}

// Order item model (cart item with quantity)
export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

// Order status enum
export enum OrderStatus {
  PLACED = 'PLACED',
  ACCEPTED = 'ACCEPTED',
  PREPARING = 'PREPARING',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
}

// Order model
export interface Order {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: 'CASH';
  createdAt: string;
  customerName?: string;
  customerAddress?: string;
  customerPhone?: string;
}

// Navigation param types for type-safe navigation
export type RootStackParamList = {
  index: undefined;
  'restaurant/[id]': { id: string };
  cart: undefined;
  checkout: undefined;
  'order/[id]': { id: string };
  admin: undefined;
};

// Cart context type
export interface CartContextType {
  items: OrderItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  addToCart: (item: MenuItem, restaurantId: string, restaurantName: string) => void;
  removeFromCart: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  totalPrice: number;
  itemCount: number;
}

