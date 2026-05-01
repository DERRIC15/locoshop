import { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { orderApi } from '../../api/orderApi';
import { EmptyState } from '../../components/EmptyState';
import { OrderCard } from '../../components/OrderCard';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';

export function OwnerOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const load = async () => {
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

  const changeStatus = async (order, status) => {
    try {
      await orderApi.updateStatus(order._id, { status });
      load();
    } catch (error) {
      Alert.alert('Could not update order', error.message);
    }
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Text style={styles.title}>Shop orders</Text>
      {orders.length ? (
        orders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            onAccept={() => changeStatus(order, 'accepted')}
            onReject={() => changeStatus(order, 'rejected')}
            onOutForDelivery={() => changeStatus(order, 'out_for_delivery')}
            onDelivered={() => changeStatus(order, 'delivered')}
          />
        ))
      ) : (
        <EmptyState title="No orders" message="Incoming orders from customers will appear here." />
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
  }
});
