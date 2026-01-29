/**
 * Admin Orders Screen
 * Restaurant admin view to manage orders and update statuses
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Order, OrderStatus } from '../src/types';
import { getOrders, updateOrderStatus } from '../src/services/database';
import { sendOrderStatusNotification } from '../src/services/notifications';
import { EmptyState, Button } from '../src/components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../src/constants/theme';

// Status progression order
const STATUS_ORDER = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
];

// Status display config
const STATUS_CONFIG = {
  [OrderStatus.PLACED]: { label: 'Placed', color: Colors.info, icon: 'receipt-outline' },
  [OrderStatus.ACCEPTED]: { label: 'Accepted', color: Colors.success, icon: 'checkmark-circle-outline' },
  [OrderStatus.PREPARING]: { label: 'Preparing', color: Colors.warning, icon: 'restaurant-outline' },
  [OrderStatus.OUT_FOR_DELIVERY]: { label: 'Out for Delivery', color: Colors.primary, icon: 'bicycle-outline' },
  [OrderStatus.DELIVERED]: { label: 'Delivered', color: Colors.success, icon: 'home-outline' },
};

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Load orders
  const loadOrders = useCallback(async () => {
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  }, [loadOrders]);

  // Navigate back
  const handleBack = () => {
    router.back();
  };

  // Get next status
  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const currentIndex = STATUS_ORDER.indexOf(currentStatus);
    if (currentIndex === -1 || currentIndex >= STATUS_ORDER.length - 1) {
      return null;
    }
    return STATUS_ORDER[currentIndex + 1];
  };

  // Update order status
  const handleUpdateStatus = async (order: Order) => {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;

    const statusConfig = STATUS_CONFIG[nextStatus];

    Alert.alert(
      'Update Order Status',
      `Change order status to "${statusConfig.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: async () => {
            setUpdatingOrderId(order.id);
            try {
              await updateOrderStatus(order.id, nextStatus);
              await sendOrderStatusNotification(order.id, nextStatus);
              
              // Update local state
              setOrders((currentOrders) =>
                currentOrders.map((o) =>
                  o.id === order.id ? { ...o, status: nextStatus } : o
                )
              );
            } catch (error) {
              console.error('Failed to update order:', error);
              Alert.alert('Error', 'Failed to update order status');
            } finally {
              setUpdatingOrderId(null);
            }
          },
        },
      ]
    );
  };

  // Render order item
  const renderOrderItem = ({ item: order }: { item: Order }) => {
    const statusConfig = STATUS_CONFIG[order.status];
    const nextStatus = getNextStatus(order.status);
    const nextStatusConfig = nextStatus ? STATUS_CONFIG[nextStatus] : null;
    const orderDate = new Date(order.createdAt);
    const isUpdating = updatingOrderId === order.id;

    return (
      <View style={styles.orderCard}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderId}>#{order.id.slice(-8).toUpperCase()}</Text>
            <Text style={styles.orderTime}>
              {orderDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })} at {orderDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '20' }]}>
            <Ionicons name={statusConfig.icon as any} size={16} color={statusConfig.color} />
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Customer Info */}
        {order.customerName && (
          <View style={styles.customerInfo}>
            <Ionicons name="person-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.customerName}>{order.customerName}</Text>
            {order.customerPhone && (
              <>
                <Text style={styles.customerDivider}>•</Text>
                <Ionicons name="call-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.customerPhone}>{order.customerPhone}</Text>
              </>
            )}
          </View>
        )}

        {/* Restaurant */}
        {order.restaurantName && (
          <View style={styles.restaurantRow}>
            <Ionicons name="restaurant" size={16} color={Colors.primary} />
            <Text style={styles.restaurantName}>{order.restaurantName}</Text>
          </View>
        )}

        {/* Order Items */}
        <View style={styles.itemsContainer}>
          {order.items.map((item) => (
            <View key={item.menuItemId} style={styles.itemRow}>
              <Text style={styles.itemQuantity}>{item.quantity}x</Text>
              <Text style={styles.itemName}>{item.name}</Text>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        {order.customerAddress && (
          <View style={styles.addressContainer}>
            <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.addressText}>{order.customerAddress}</Text>
          </View>
        )}

        {/* Order Total & Action */}
        <View style={styles.orderFooter}>
          <View>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${order.total.toFixed(2)}</Text>
          </View>
          
          {nextStatusConfig && (
            <TouchableOpacity
              style={[styles.actionButton, isUpdating && styles.actionButtonDisabled]}
              onPress={() => handleUpdateStatus(order)}
              disabled={isUpdating}
              activeOpacity={0.8}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color={Colors.textInverse} />
              ) : (
                <>
                  <Ionicons name={nextStatusConfig.icon as any} size={18} color={Colors.textInverse} />
                  <Text style={styles.actionButtonText}>
                    Mark {nextStatusConfig.label}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}
          
          {!nextStatusConfig && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Management</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Stats Summary */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{orders.length}</Text>
          <Text style={styles.statLabel}>Total Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: Colors.warning }]}>
            {orders.filter((o) => o.status === OrderStatus.PLACED || o.status === OrderStatus.ACCEPTED).length}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: Colors.success }]}>
            {orders.filter((o) => o.status === OrderStatus.DELIVERED).length}
          </Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
      </View>

      {/* Orders List */}
      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title="No Orders Yet"
            message="Orders will appear here when customers place them."
          />
        }
      />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.sm,
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  placeholder: {
    width: 44,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadow.sm,
  },
  statValue: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  orderCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  orderId: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  orderTime: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
  },
  customerName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
  },
  customerDivider: {
    color: Colors.textLight,
    marginHorizontal: Spacing.xs,
  },
  customerPhone: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  restaurantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  restaurantName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.primary,
  },
  itemsContainer: {
    backgroundColor: Colors.backgroundDark,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  itemQuantity: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
    marginRight: Spacing.sm,
    minWidth: 24,
  },
  itemName: {
    fontSize: FontSize.sm,
    color: Colors.text,
    flex: 1,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  addressText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * 1.4,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  totalLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  totalValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    ...Shadow.sm,
  },
  actionButtonDisabled: {
    opacity: 0.7,
  },
  actionButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textInverse,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.successLight,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  completedText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.success,
  },
});

