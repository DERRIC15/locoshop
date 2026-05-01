import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { orderApi } from '../../api/orderApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { OrderCard } from '../../components/OrderCard';
import { Screen } from '../../components/Screen';
import { TrackingMap } from '../../components/TrackingMap';
import { colors } from '../../theme/colors';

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
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={loadOrders} />}>
      <Text style={styles.title}>Orders</Text>
      {orders.length ? orders.map((order) => <OrderCard key={order._id} order={order} onTrack={() => track(order)} />) : <EmptyState title="No orders yet" message="Place your first order from a nearby shop." />}
      <Modal visible={Boolean(tracking)} animationType="slide">
        <Screen scroll={false}>
          <Text style={styles.title}>Live tracking</Text>
          <TrackingMap tracking={tracking?.tracking} shop={tracking?.shop} deliveryAddress={tracking?.deliveryAddress} style={styles.map} />
          <View style={styles.trackingCard}>
            <Text style={styles.status}>{tracking?.status?.replaceAll('_', ' ')}</Text>
            <Text style={styles.meta}>Auto-refreshes every 8 seconds while this screen is open.</Text>
          </View>
          <Button title="Close" onPress={closeTracking} />
        </Screen>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 14
  },
  map: {
    flex: 1,
    marginBottom: 14
  },
  trackingCard: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 14
  },
  status: {
    color: colors.primaryDark,
    fontWeight: '900',
    textTransform: 'capitalize'
  },
  meta: {
    color: colors.muted,
    marginTop: 5
  }
});
