import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { Button } from './Button';

export function OrderCard({ order, onTrack, onAccept, onReject, onOutForDelivery, onDelivered }) {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'delivered':
        return { color: colors.secondary, label: 'Delivered', icon: 'checkmark-done-circle' };
      case 'pending':
        return { color: colors.primary, label: 'Pending Approval', icon: 'time-outline' };
      case 'accepted':
        return { color: colors.info, label: 'Accepted', icon: 'checkbox-outline' };
      case 'out_for_delivery':
        return { color: colors.accent, label: 'Out for Delivery', icon: 'bicycle-outline' };
      case 'rejected':
        return { color: colors.danger, label: 'Rejected', icon: 'close-circle-outline' };
      default:
        return { color: colors.muted, label: status.replaceAll('_', ' '), icon: 'help-circle-outline' };
    }
  };

  const statusConfig = getStatusConfig(order.status);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.number}>Order #{order.orderNumber}</Text>
          <Text style={styles.shopName}>{order.shop?.name || 'Local Market'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '15' }]}>
          <Ionicons name={statusConfig.icon} size={14} color={statusConfig.color} />
          <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.body}>
        <View style={styles.itemRow}>
          <Ionicons name="basket-outline" size={16} color={colors.slate} />
          <Text style={styles.meta}>{order.items?.length || 0} Items</Text>
        </View>
        <Text style={styles.total}>₹{order.total}</Text>
      </View>

      <View style={styles.actions}>
        {onTrack && order.status !== 'delivered' && order.status !== 'rejected' && (
          <Button
            title="Track Order"
            variant="outline"
            onPress={onTrack}
            style={styles.actionButton}
            iconLeft={<Ionicons name="location-outline" size={18} color={colors.ink} />}
          />
        )}
        {order.status === 'pending' && onAccept && (
          <Button title="Accept" onPress={onAccept} style={styles.actionButton} />
        )}
        {order.status === 'pending' && onReject && (
          <Button title="Reject" variant="secondary" onPress={onReject} style={styles.actionButton} />
        )}
        {order.status === 'accepted' && onOutForDelivery && (
          <Button title="Dispatch" onPress={onOutForDelivery} style={styles.actionButton} />
        )}
        {order.status === 'out_for_delivery' && onDelivered && (
          <Button title="Delivered" onPress={onDelivered} style={styles.actionButton} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  number: {
    color: colors.ink,
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: -0.2,
  },
  shopName: {
    color: colors.slate,
    fontSize: 13,
    marginTop: 2,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontWeight: '800',
    fontSize: 10,
    textTransform: 'uppercase',
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  body: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meta: {
    color: colors.slate,
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  total: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    minHeight: 44,
  }
});
