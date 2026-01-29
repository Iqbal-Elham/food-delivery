/**
 * Menu Item Card Component
 * Displays a menu item with image, name, price, and add to cart button
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuItem } from '../types';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '../constants/theme';

interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart: () => void;
  quantity?: number;
}

export function MenuItemCard({ item, onAddToCart, quantity = 0 }: MenuItemCardProps) {
  return (
    <View style={styles.container}>
      {/* Item Image */}
      {item.image && (
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          resizeMode="cover"
        />
      )}

      {/* Item Content */}
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          
          {item.description && (
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
          )}
          
          <Text style={styles.price}>
            ${item.price.toFixed(2)}
          </Text>
        </View>

        {/* Add to Cart Button */}
        <TouchableOpacity
          style={[styles.addButton, quantity > 0 && styles.addButtonActive]}
          onPress={onAddToCart}
          activeOpacity={0.8}
        >
          {quantity > 0 ? (
            <View style={styles.quantityContainer}>
              <Text style={styles.quantityText}>{quantity}</Text>
              <Ionicons name="add" size={18} color={Colors.textInverse} />
            </View>
          ) : (
            <Ionicons name="add" size={22} color={Colors.textInverse} />
          )}
        </TouchableOpacity>
      </View>

      {/* Quantity Badge */}
      {quantity > 0 && (
        <View style={styles.quantityBadge}>
          <Text style={styles.badgeText}>In Cart</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  image: {
    width: '100%',
    height: 140,
  },
  content: {
    flexDirection: 'row',
    padding: Spacing.md,
    alignItems: 'flex-end',
  },
  textContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  name: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * 1.5,
    marginBottom: Spacing.sm,
  },
  price: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.sm,
  },
  addButtonActive: {
    backgroundColor: Colors.success,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  quantityText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textInverse,
  },
  quantityBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.textInverse,
  },
});

