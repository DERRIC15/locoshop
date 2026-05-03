import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, RefreshControl, StyleSheet, Text, View, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { orderApi } from '../../api/orderApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { OrderCard } from '../../components/OrderCard';
import { Screen } from '../../components/Screen';
import { TrackingMap } from '../../components/TrackingMap';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function CustomerOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState(null);
  const [trackingOrderId, setTrackingOrderId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderApi.mine();
      setOrders(data.items || []);
    } catch (error) {
      Alert.alert('Could not load orders', error.message);
    } finally {
      setLoading(false);
    }
  };

  const track = async (order) => {
    try {
      const data = await orderApi.tracking(order._id);
      setTrackingOrderId(order._id);
      setTracking(data);
    } catch (error) {
      Alert.alert('Tracking unavailable', error.message);
    }
  };

  useEffect(() => {
    if (!trackingOrderId) return undefined;

    const timer = setInterval(async () => {
      try {
        const data = await orderApi.tracking(trackingOrderId);
        setTracking(data);
      } catch {
        clearInterval(timer);
      }
    }, 8000);

    return () => clearInterval(timer);
  }, [trackingOrderId]);

  const closeTracking = () => {
    setTracking(null);
    setTrackingOrderId(null);
  };

  return (
    <Screen
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadOrders} colors={[colors.primary]} />
      }
      withPadding={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.subtitle}>{orders.length} orders total</Text>
      </View>

      <View style={styles.content}>
        {orders.length ? (
          orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onTrack={() => track(order)}
            />
          ))
        ) : (
          <EmptyState
            title="No orders yet"
            message="Your order history will appear here once you place your first order."
            icon="receipt-outline"
          />
        )}
      </View>

      <Modal visible={Boolean(tracking)} animationType="slide">
        <Screen scroll={false} withPadding={false}>
          <View style={styles.modalHeader}>
            <Pressable onPress={closeTracking} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={colors.ink} />
            </Pressable>
            <Text style={styles.modalTitle}>Order Tracking</Text>
            <View style={{ width: 44 }} />
          </View>

          <TrackingMap
            tracking={tracking?.tracking}
            shop={tracking?.shop}
            deliveryAddress={tracking?.deliveryAddress}
            style={styles.map}
          />

          <View style={styles.trackingInfo}>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: colors.secondary }]} />
              <Text style={styles.statusText}>{tracking?.status?.replaceAll('_', ' ')}</Text>
            </View>
            <Text style={styles.trackingMeta}>Live updates every 8 seconds</Text>

            <View style={styles.trackingCard}>
              <View style={styles.trackingStep}>
                <Ionicons name="checkmark-circle" size={20} color={colors.secondary} />
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>Order Placed</Text>
                  <Text style={styles.stepTime}>Confirmed by system</Text>
                </View>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.trackingStep}>
                <Ionicons name="radio-button-on" size={20} color={colors.primary} />
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>On the way</Text>
                  <Text style={styles.stepTime}>Delivery partner assigned</Text>
                </View>
              </View>
            </View>

            <Button title="Back to Orders" onPress={closeTracking} variant="outline" />
          </View>
        </Screen>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.gutter,
    paddingTop: 12,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: '600',
    marginTop: 4,
  },
  content: {
    padding: spacing.gutter,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.background,
  },
  map: {
    flex: 1,
  },
  trackingInfo: {
    backgroundColor: colors.surface,
    padding: spacing.gutter,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -32,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: colors.secondary,
    fontWeight: '800',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  trackingMeta: {
    fontSize: 12,
    color: colors.muted,
    marginBottom: 20,
  },
  trackingCard: {
    marginBottom: 24,
  },
  trackingStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepContent: {
    marginLeft: 16,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  stepTime: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  stepLine: {
    width: 2,
    height: 24,
    backgroundColor: colors.border,
    marginLeft: 9,
    marginVertical: 4,
  }
});
