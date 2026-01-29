/**
 * Root Layout
 * Wraps the entire app with providers and configures navigation
 */

import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { CartProvider } from '../src/context/CartContext';
import { Colors } from '../src/constants/theme';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // Hide splash screen after a short delay
    const hideSplash = async () => {
      await SplashScreen.hideAsync();
    };
    
    // Small delay to ensure smooth transition
    const timer = setTimeout(hideSplash, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <CartProvider>
      <StatusBar style="dark" backgroundColor={Colors.background} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{
            title: 'Restaurants',
          }}
        />
        <Stack.Screen 
          name="restaurant/[id]" 
          options={{
            title: 'Menu',
          }}
        />
        <Stack.Screen 
          name="cart" 
          options={{
            title: 'Cart',
            presentation: 'card',
          }}
        />
        <Stack.Screen 
          name="checkout" 
          options={{
            title: 'Checkout',
          }}
        />
        <Stack.Screen 
          name="order/[id]" 
          options={{
            title: 'Order Status',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="admin" 
          options={{
            title: 'Admin Orders',
          }}
        />
      </Stack>
    </CartProvider>
  );
}
