/**
 * Order Status Indicator Component
 * Displays the current order status with a beautiful step indicator
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { OrderStatus } from '../types';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../constants/theme';

interface OrderStatusIndicatorProps {
  currentStatus: OrderStatus;
}

// Status configuration with icons and labels
const STATUS_STEPS = [
  { status: OrderStatus.PLACED, label: 'Order Placed', icon: 'receipt-outline' as const },
  { status: OrderStatus.ACCEPTED, label: 'Accepted', icon: 'checkmark-circle-outline' as const },
  { status: OrderStatus.PREPARING, label: 'Preparing', icon: 'restaurant-outline' as const },
  { status: OrderStatus.OUT_FOR_DELIVERY, label: 'On the Way', icon: 'bicycle-outline' as const },
  { status: OrderStatus.DELIVERED, label: 'Delivered', icon: 'home-outline' as const },
];

export function OrderStatusIndicator({ currentStatus }: OrderStatusIndicatorProps) {
  // Find the index of the current status
  const currentIndex = STATUS_STEPS.findIndex((step) => step.status === currentStatus);

  return (
    <View style={styles.container}>
      {STATUS_STEPS.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === STATUS_STEPS.length - 1;

        return (
          <View key={step.status} style={styles.stepWrapper}>
            {/* Step Item */}
            <View style={styles.stepContainer}>
              {/* Icon Circle */}
              <View
                style={[
                  styles.iconCircle,
                  isCompleted && styles.iconCircleCompleted,
                  isCurrent && styles.iconCircleCurrent,
                ]}
              >
                {isCompleted && !isCurrent ? (
                  <Ionicons name="checkmark" size={20} color={Colors.textInverse} />
                ) : (
                  <Ionicons
                    name={step.icon}
                    size={20}
                    color={isCurrent ? Colors.textInverse : Colors.textLight}
                  />
                )}
              </View>

              {/* Label */}
              <Text
                style={[
                  styles.label,
                  isCompleted && styles.labelCompleted,
                  isCurrent && styles.labelCurrent,
                ]}
              >
                {step.label}
              </Text>
            </View>

            {/* Connector Line */}
            {!isLast && (
              <View style={styles.connectorWrapper}>
                <View
                  style={[
                    styles.connector,
                    index < currentIndex && styles.connectorCompleted,
                  ]}
                />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.sm,
  },
  stepWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepContainer: {
    alignItems: 'center',
    width: 60,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  iconCircleCompleted: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  iconCircleCurrent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    transform: [{ scale: 1.1 }],
  },
  label: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    textAlign: 'center',
    fontWeight: FontWeight.medium,
  },
  labelCompleted: {
    color: Colors.success,
  },
  labelCurrent: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  connectorWrapper: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
    marginHorizontal: -10,
  },
  connector: {
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
  },
  connectorCompleted: {
    backgroundColor: Colors.success,
  },
});

