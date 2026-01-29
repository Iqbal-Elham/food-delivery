/**
 * Restaurant Menu Screen
 * Displays menu items grouped by category for a specific restaurant
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Restaurant, MenuItem } from '../../src/types';
import { getRestaurantById, getMenuByRestaurant } from '../../src/services/database';
import { MenuItemCard, CategoryHeader, EmptyState, Button } from '../../src/components';
import { useCart } from '../../src/context/CartContext';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../../src/constants/theme';

export default function RestaurantMenuScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { items: cartItems, addToCart, itemCount, totalPrice } = useCart();

  // Load restaurant and menu data
  useEffect(() => {
    async function loadData() {
      if (!id) return;
      
      try {
        const [restaurantData, menuData] = await Promise.all([
          getRestaurantById(id),
          getMenuByRestaurant(id),
        ]);
        setRestaurant(restaurantData);
        setMenuItems(menuData);
      } catch (error) {
        console.error('Failed to load menu:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  // Group menu items by category
  const sections = useMemo(() => {
    const grouped: { [key: string]: MenuItem[] } = {};
    
    menuItems.forEach((item) => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });
    
    return Object.entries(grouped).map(([category, data]) => ({
      title: category,
      data,
    }));
  }, [menuItems]);

  // Get quantity of item in cart
  const getItemQuantity = (menuItemId: string): number => {
    const cartItem = cartItems.find((item) => item.menuItemId === menuItemId);
    return cartItem ? cartItem.quantity : 0;
  };

  // Handle adding item to cart
  const handleAddToCart = (item: MenuItem) => {
    if (restaurant) {
      addToCart(item, restaurant.id, restaurant.name);
    }
  };

  // Navigate to cart
  const handleCartPress = () => {
    router.push('/cart');
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading menu...</Text>
      </View>
    );
  }

  // Error state
  if (!restaurant) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          icon="alert-circle-outline"
          title="Restaurant Not Found"
          message="We couldn't find this restaurant. Please try again."
          action={
            <Button title="Go Back" onPress={() => router.back()} variant="primary" />
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      
      {/* Header Image with Overlay */}
      <View style={styles.headerImageContainer}>
        <Image
          source={{ uri: restaurant.image }}
          style={styles.headerImage}
          resizeMode="cover"
        />
        <View style={styles.headerOverlay} />
        
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>

        {/* Restaurant Info */}
        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <View style={styles.restaurantMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="star" size={16} color={Colors.warning} />
              <Text style={styles.metaText}>{restaurant.rating?.toFixed(1) || 'N/A'}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color={Colors.textInverse} />
              <Text style={styles.metaText}>{restaurant.deliveryTime || '30-40 min'}</Text>
            </View>
            <View style={styles.metaDivider} />
            <Text style={styles.cuisineText}>{restaurant.cuisine}</Text>
          </View>
          {restaurant.description && (
            <Text style={styles.description} numberOfLines={2}>
              {restaurant.description}
            </Text>
          )}
        </View>
      </View>

      {/* Menu List */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MenuItemCard
            item={item}
            onAddToCart={() => handleAddToCart(item)}
            quantity={getItemQuantity(item.id)}
          />
        )}
        renderSectionHeader={({ section }) => (
          <CategoryHeader title={section.title} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <EmptyState
            icon="restaurant-outline"
            title="No Menu Items"
            message="This restaurant hasn't added any menu items yet."
          />
        }
      />

      {/* Cart Footer */}
      {itemCount > 0 && (
        <View style={styles.cartFooter}>
          <View style={styles.cartInfo}>
            <Text style={styles.cartItemCount}>{itemCount} items</Text>
            <Text style={styles.cartTotal}>${totalPrice.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={styles.cartButton}
            onPress={handleCartPress}
            activeOpacity={0.9}
          >
            <Text style={styles.cartButtonText}>View Cart</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  headerImageContainer: {
    position: 'relative',
    height: 280,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backButton: {
    position: 'absolute',
    top: Spacing.lg,
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.md,
  },
  restaurantInfo: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  restaurantName: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
    marginBottom: Spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  restaurantMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  metaDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: Spacing.sm,
  },
  cuisineText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  description: {
    fontSize: FontSize.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: FontSize.sm * 1.5,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  cartFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadow.lg,
  },
  cartInfo: {
    flex: 1,
  },
  cartItemCount: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  cartTotal: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    ...Shadow.sm,
  },
  cartButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textInverse,
  },
});

