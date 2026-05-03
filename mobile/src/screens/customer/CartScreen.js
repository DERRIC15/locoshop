import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { orderApi } from '../../api/orderApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { Screen } from '../../components/Screen';
import { clearCart, removeFromCart, updateQuantity } from '../../store/cartSlice';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function CartScreen() {
  const dispatch = useDispatch();
  const { items, shop } = useSelector((state) => state.cart);
  const [line1, setLine1] = useState('House 12, Market Road');
  const [city, setCity] = useState('Kurnool');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [pincode, setPincode] = useState('518001');
  const [loading, setLoading] = useState(false);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [items]);
  const deliveryFee = 25;
  const total = subtotal + deliveryFee;

  const checkout = async () => {
    if (!shop?._id) {
      Alert.alert('Cart error', 'Products must belong to a registered shop.');
      return;
    }

    setLoading(true);
    try {
      await orderApi.checkout({
        shop: shop._id,
        items: items.map((item) => ({ product: item.product._id, quantity: item.quantity })),
        paymentProvider: 'mock',
        deliveryAddress: {
          line1,
          city,
          state: stateName,
          pincode,
          location: { lat: 15.8267, lng: 78.0373 }
        }
      });
      dispatch(clearCart());
      Alert.alert('Order placed', 'The shop owner can now accept or reject your order.');
    } catch (error) {
      Alert.alert('Checkout failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) {
    return (
      <Screen>
        <EmptyState
          title="Your cart is empty"
          message="Add fresh products from verified local markets to start your order."
          icon="cart-outline"
        />
      </Screen>
    );
  }

  return (
    <Screen withPadding={false}>
      <View style={styles.header}>
        <Text style={styles.title}>My Cart</Text>
        <View style={styles.shopBadge}>
          <Ionicons name="storefront-outline" size={14} color={colors.primary} />
          <Text style={styles.shopName} numberOfLines={1}>{shop?.name || 'Selected Shop'}</Text>
          <View style={styles.verifiedTag}>
            <Ionicons name="checkmark-circle" size={12} color={colors.secondary} />
            <Text style={styles.verifiedText}>VERIFIED</Text>
          </View>
        </View>
      </View>

      <View style={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {items.map((item) => (
            <View key={item.product._id} style={styles.itemCard}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.product.name}</Text>
                <Text style={styles.itemPrice}>₹{item.product.price} / unit</Text>
              </View>

              <View style={styles.itemActions}>
                <View style={styles.qtyContainer}>
                  <Pressable
                    onPress={() => dispatch(updateQuantity({ productId: item.product._id, quantity: item.quantity - 1 }))}
                    style={styles.qtyBtn}
                  >
                    <Ionicons name="remove" size={16} color={colors.ink} />
                  </Pressable>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <Pressable
                    onPress={() => dispatch(updateQuantity({ productId: item.product._id, quantity: item.quantity + 1 }))}
                    style={styles.qtyBtn}
                  >
                    <Ionicons name="add" size={16} color={colors.ink} />
                  </Pressable>
                </View>

                <Pressable onPress={() => dispatch(removeFromCart(item.product._id))} style={styles.removeBtn}>
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Details</Text>
          <View style={styles.addressCard}>
            <Input label="Address Line" value={line1} onChangeText={setLine1} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}><Input label="City" value={city} onChangeText={setCity} /></View>
              <View style={{ flex: 1 }}><Input label="Pincode" value={pincode} onChangeText={setPincode} keyboardType="number-pad" /></View>
            </View>
            <Input label="State" value={stateName} onChangeText={setStateName} />
          </View>
        </View>

        <View style={styles.billContainer}>
          <Text style={styles.sectionTitle}>Bill Details</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>₹{subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={[styles.billValue, { color: colors.secondary }]}>₹{deliveryFee}</Text>
          </View>
          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{total}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            title={`Place Order • ₹${total}`}
            onPress={checkout}
            loading={loading}
            iconRight={<Ionicons name="arrow-forward" size={20} color={colors.surface} />}
          />
          <Text style={styles.trustFooter}>
            <Ionicons name="shield-checkmark" size={12} color={colors.muted} />
            {" "}Secure checkout powered by LocalMarket Trust
          </Text>
        </View>
      </View>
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
  shopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  shopName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 6,
    marginRight: 8,
    maxWidth: '60%',
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedText: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.secondary,
    marginLeft: 2,
  },
  container: {
    padding: spacing.gutter,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
    marginLeft: 4,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  itemPrice: {
    fontSize: 14,
    color: colors.slate,
    marginTop: 2,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 4,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  qtyText: {
    paddingHorizontal: 12,
    fontWeight: '800',
    color: colors.ink,
    fontSize: 14,
  },
  removeBtn: {
    padding: 4,
  },
  addressCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  billContainer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billLabel: {
    fontSize: 15,
    color: colors.slate,
    fontWeight: '500',
  },
  billValue: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: '700',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
  },
  footer: {
    marginBottom: 40,
  },
  trustFooter: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.muted,
    marginTop: 12,
    fontWeight: '500',
  }
});
