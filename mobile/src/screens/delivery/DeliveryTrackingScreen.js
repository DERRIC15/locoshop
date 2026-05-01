import { useCallback, useRef, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { orderApi } from '../../api/orderApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { OrderCard } from '../../components/OrderCard';
import { Screen } from '../../components/Screen';
import { TrackingMap } from '../../components/TrackingMap';
import { colors } from '../../theme/colors';

export function DeliveryTrackingScreen() {
  const watcherRef = useRef(null);
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
      return () => stopSharing();
    }, [])
  );

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderApi.mine();
      setOrders((data.items || []).filter((order) => !['delivered', 'cancelled', 'rejected'].includes(order.status)));
    } catch (error) {
      Alert.alert('Could not load deliveries', error.message);
    } finally {
      setLoading(false);
    }
  };

  const openOrder = async (order) => {
    setActiveOrder(order);
    try {
      const data = await orderApi.tracking(order._id);
      setTracking(data);
    } catch (error) {
      Alert.alert('Tracking unavailable', error.message);
    }
  };

  const startSharing = async () => {
    if (!activeOrder?._id) return;
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Location permission required', 'Enable location to share delivery tracking.');
      return;
    }

    setSharing(true);
    watcherRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 15,
        timeInterval: 6000
      },
      async (position) => {
        try {
          const payload = {
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            },
            etaMinutes: Math.max(3, tracking?.tracking?.etaMinutes ? tracking.tracking.etaMinutes - 1 : 25)
          };
          const update = await orderApi.updateTracking(activeOrder._id, payload);
          setTracking((current) => ({
            ...current,
            tracking: update.tracking
          }));
        } catch (error) {
          Alert.alert('Tracking update failed', error.message);
          stopSharing();
        }
      }
    );
  };

  const stopSharing = () => {
    if (watcherRef.current) {
      watcherRef.current.remove();
      watcherRef.current = null;
    }
    setSharing(false);
  };

  const changeStatus = async (status) => {
    if (!activeOrder?._id) return;
    try {
      await orderApi.updateStatus(activeOrder._id, { status });
      if (status === 'delivered') stopSharing();
      await loadOrders();
      const updated = await orderApi.tracking(activeOrder._id);
      setTracking(updated);
      setActiveOrder((current) => (current ? { ...current, status } : current));
    } catch (error) {
      Alert.alert('Could not update delivery', error.message);
    }
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={loadOrders} />}>
      <Text style={styles.title}>Delivery tracking</Text>
      {activeOrder && tracking ? (
        <View style={styles.active}>
          <TrackingMap tracking={tracking.tracking} shop={tracking.shop} deliveryAddress={tracking.deliveryAddress} style={styles.map} />
          <Text style={styles.status}>{activeOrder.status.replaceAll('_', ' ')}</Text>
          <View style={styles.actions}>
            <Button title={sharing ? 'Stop sharing' : 'Share live location'} onPress={sharing ? stopSharing : startSharing} style={styles.actionButton} />
            {activeOrder.status === 'accepted' ? <Button title="Out for delivery" variant="secondary" onPress={() => changeStatus('out_for_delivery')} style={styles.actionButton} /> : null}
            {activeOrder.status === 'out_for_delivery' ? <Button title="Mark delivered" variant="secondary" onPress={() => changeStatus('delivered')} style={styles.actionButton} /> : null}
          </View>
        </View>
      ) : null}
      <Text style={styles.subtitle}>Assigned orders</Text>
      {orders.length ? (
        orders.map((order) => <OrderCard key={order._id} order={order} onTrack={() => openOrder(order)} />)
      ) : (
        <EmptyState title="No assigned deliveries" message="Accepted shop orders assigned to this delivery account will show here." />
      )}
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
  subtitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 18,
    marginBottom: 12
  },
  active: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12
  },
  map: {
    height: 300,
    marginBottom: 12
  },
  status: {
    color: colors.primaryDark,
    fontWeight: '900',
    textTransform: 'capitalize'
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12
  },
  actionButton: {
    flexGrow: 1,
    minHeight: 44
  }
});
