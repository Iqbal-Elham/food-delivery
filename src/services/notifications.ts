/**
 * Notification Service using Expo Notifications
 * Handles local notifications for order updates
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { OrderStatus } from '../types';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions from the user
 * Should be called on app startup
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Only ask for permission if not already granted
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permissions not granted');
    return false;
  }

  // Android requires a notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Order Updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#C75B39',
    });
  }

  return true;
}

/**
 * Send local notification when a new order is placed
 */
export async function sendOrderPlacedNotification(orderId: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🍽️ Order Placed!',
      body: 'Your order has been placed successfully. We\'ll notify you when it\'s accepted.',
      data: { orderId, type: 'order_placed' },
      sound: true,
    },
    trigger: null, // Show immediately
  });
}

/**
 * Get human-readable status message
 */
function getStatusMessage(status: OrderStatus): { title: string; body: string; emoji: string } {
  switch (status) {
    case OrderStatus.ACCEPTED:
      return {
        emoji: '✅',
        title: 'Order Accepted!',
        body: 'Great news! The restaurant has accepted your order and will start preparing it soon.',
      };
    case OrderStatus.PREPARING:
      return {
        emoji: '👨‍🍳',
        title: 'Preparing Your Order',
        body: 'The chef is now preparing your delicious meal. Won\'t be long!',
      };
    case OrderStatus.OUT_FOR_DELIVERY:
      return {
        emoji: '🚴',
        title: 'Out for Delivery!',
        body: 'Your order is on its way! Get ready to enjoy your meal.',
      };
    case OrderStatus.DELIVERED:
      return {
        emoji: '🎉',
        title: 'Order Delivered!',
        body: 'Your order has been delivered. Enjoy your meal! Thank you for ordering.',
      };
    default:
      return {
        emoji: '📋',
        title: 'Order Update',
        body: 'Your order status has been updated.',
      };
  }
}

/**
 * Send local notification when order status changes
 */
export async function sendOrderStatusNotification(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const { title, body, emoji } = getStatusMessage(status);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${emoji} ${title}`,
      body,
      data: { orderId, type: 'status_update', status },
      sound: true,
    },
    trigger: null, // Show immediately
  });
}

/**
 * Send notification to restaurant admin for new order
 */
export async function sendNewOrderNotificationToAdmin(
  orderId: string,
  restaurantName: string
): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔔 New Order Received!',
      body: `A new order has been placed at ${restaurantName}. Tap to view details.`,
      data: { orderId, type: 'new_order_admin' },
      sound: true,
    },
    trigger: null,
  });
}

