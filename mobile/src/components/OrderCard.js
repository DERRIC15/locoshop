import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { Button } from './Button';

export function OrderCard({ order, onTrack, onAccept, onReject, onOutForDelivery, onDelivered }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.number}>{order.orderNumber}</Text>
        <Text style={styles.status}>{order.status.replaceAll('_', ' ')}</Text>
      </View>
      <Text style={styles.meta}>{order.shop?.name || 'Shop'} • {order.items?.length || 0} items</Text>
      <Text style={styles.total}>₹{order.total}</Text>
      <View style={styles.actions}>
        {onTrack ? <Button title="Track" variant="secondary" onPress={onTrack} style={styles.actionButton} /> : null}
        {order.status === 'pending' && onAccept ? <Button title="Accept" onPress={onAccept} style={styles.actionButton} /> : null}
        {order.status === 'pending' && onReject ? <Button title="Reject" variant="secondary" onPress={onReject} style={styles.actionButton} /> : null}
        {order.status === 'accepted' && onOutForDelivery ? <Button title="Dispatch" onPress={onOutForDelivery} style={styles.actionButton} /> : null}
        {order.status === 'out_for_delivery' && onDelivered ? <Button title="Delivered" onPress={onDelivered} style={styles.actionButton} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 12
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  number: {
    flex: 1,
    color: colors.ink,
    fontWeight: '900'
  },
  status: {
    color: colors.primaryDark,
    fontWeight: '900',
    textTransform: 'capitalize'
  },
  meta: {
    color: colors.muted,
    marginTop: 8
  },
  total: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 10
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12
  },
  actionButton: {
    flexGrow: 1,
    minHeight: 42
  }
});
