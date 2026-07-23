import { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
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
  const [success, setSuccess] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );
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
      setSuccess(true);
    } catch (error) {
      Alert.alert('Checkout failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!items.length && !success) {
    return (
      <Screen backgroundColor="#F6F8FB">
        <EmptyState
          title="Your cart is empty"
          message="Add products from verified local markets to start your order."
          icon="cart-outline"
        />
      </Screen>
    );
  }

  return (
    <Screen withPadding={false} backgroundColor="#F6F8FB">
      <View style={styles.header}>
        <View style={styles.headerGlow} />
        <Text style={styles.kicker}>ONE TAP CHECKOUT</Text>
        <Text style={styles.title}>Secure cart</Text>
        <View style={styles.shopBadge}>
          <Ionicons name="storefront-outline" size={14} color={colors.cyan} />
          <Text style={styles.shopName} numberOfLines={1}>{shop?.name || 'D Shops'}</Text>
          <View style={styles.verifiedTag}>
            <Ionicons name="checkmark-circle" size={12} color={colors.secondary} />
            <Text style={styles.verifiedText}>VERIFIED</Text>
          </View>
        </View>
      </View>

      <View style={styles.container}>
        <View style={styles.deliveryHero}>
          <View>
            <Text style={styles.deliveryHeroTitle}>Arrives in 10-18 min</Text>
            <Text style={styles.deliveryHeroMeta}>Route and inventory locked for checkout</Text>
          </View>
          <View style={styles.deliveryHeroIcon}>
            <Ionicons name="flash" size={20} color={colors.surface} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Stack</Text>
          {items.map((item) => (
            <View key={item.product._id} style={styles.itemCard}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.product.name}</Text>
                <Text style={styles.itemPrice}>Rs {item.product.price} / unit</Text>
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
          <Text style={styles.sectionTitle}>Smart Address</Text>
          <View style={styles.addressCard}>
            <View style={styles.addressSuggestion}>
              <Ionicons name="sparkles" size={16} color={colors.primary} />
              <Text style={styles.addressSuggestionText}>Suggested best drop point based on delivery speed</Text>
            </View>
            <Input label="Address Line" value={line1} onChangeText={setLine1} />
            <View style={styles.inputRow}>
              <View style={styles.inputHalf}><Input label="City" value={city} onChangeText={setCity} /></View>
              <View style={styles.inputHalf}><Input label="Pincode" value={pincode} onChangeText={setPincode} keyboardType="number-pad" /></View>
            </View>
            <Input label="State" value={stateName} onChangeText={setStateName} />
          </View>
        </View>

        <View style={styles.billContainer}>
          <Text style={styles.sectionTitle}>Payment Intelligence</Text>
          <View style={styles.paymentCard}>
            <View style={styles.paymentChip} />
            <View>
              <Text style={styles.paymentTitle}>D Shops Pay</Text>
              <Text style={styles.paymentMeta}>Mock secure payment | instant confirmation</Text>
            </View>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>Rs {subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={[styles.billValue, { color: colors.secondary }]}>Rs {deliveryFee}</Text>
          </View>
          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>Rs {total}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            title={`Place Order | Rs ${total}`}
            onPress={checkout}
            loading={loading}
            iconRight={<Ionicons name="arrow-forward" size={20} color={colors.surface} />}
          />
          <Text style={styles.trustFooter}>
            Secure checkout powered by D Shops Trust
          </Text>
        </View>
      </View>

      <Modal visible={success} transparent animationType="fade" onRequestClose={() => setSuccess(false)}>
        <View style={styles.successBackdrop}>
          <View style={styles.successCard}>
            <View style={styles.successOrb}>
              <Ionicons name="checkmark" size={36} color={colors.surface} />
            </View>
            <Text style={styles.successTitle}>Order placed</Text>
            <Text style={styles.successText}>D Shops routed your order to the shop. Track it from Orders once accepted.</Text>
            <Pressable style={styles.successButton} onPress={() => setSuccess(false)}>
              <Text style={styles.successButtonText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.midnight,
    paddingHorizontal: spacing.gutter,
    paddingTop: 12,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  headerGlow: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(139,92,246,0.30)'
  },
  kicker: {
    color: '#C4B5FD',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  title: {
    color: colors.surface,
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
    color: '#EDE9FE',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 6,
    marginRight: 8,
    maxWidth: '60%',
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.14)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedText: {
    fontSize: 8,
    fontWeight: '900',
    color: colors.secondary,
    marginLeft: 2,
  },
  container: {
    padding: spacing.gutter,
  },
  deliveryHero: {
    minHeight: 86,
    borderRadius: 24,
    padding: 16,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  deliveryHeroTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  deliveryHeroMeta: {
    marginTop: 4,
    color: colors.slate,
    fontSize: 12,
    fontWeight: '700',
  },
  deliveryHeroIcon: {
    width: 46,
    height: 46,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginBottom: 14,
    marginLeft: 4,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.ink,
  },
  itemPrice: {
    fontSize: 13,
    color: colors.slate,
    marginTop: 3,
    fontWeight: '700',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 4,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  qtyText: {
    paddingHorizontal: 12,
    fontWeight: '900',
    color: colors.ink,
    fontSize: 14,
  },
  removeBtn: {
    padding: 4,
  },
  addressCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addressSuggestion: {
    minHeight: 42,
    paddingHorizontal: 12,
    marginBottom: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryLight,
  },
  addressSuggestionText: {
    flex: 1,
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '800',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
  },
  billContainer: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentCard: {
    minHeight: 72,
    padding: 14,
    borderRadius: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.midnight,
  },
  paymentChip: {
    width: 38,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  paymentTitle: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900',
  },
  paymentMeta: {
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billLabel: {
    fontSize: 15,
    color: colors.slate,
    fontWeight: '700',
  },
  billValue: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: '900',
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
    fontWeight: '900',
    color: colors.ink,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '900',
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
    fontWeight: '700',
  },
  successBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
    backgroundColor: 'rgba(8,10,31,0.76)',
  },
  successCard: {
    width: '100%',
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  successOrb: {
    width: 76,
    height: 76,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 18,
    elevation: 10,
  },
  successTitle: {
    marginTop: 18,
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
  },
  successText: {
    marginTop: 8,
    color: colors.slate,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    textAlign: 'center',
  },
  successButton: {
    marginTop: 20,
    minHeight: 52,
    alignSelf: 'stretch',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.midnight,
  },
  successButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900',
  }
});
