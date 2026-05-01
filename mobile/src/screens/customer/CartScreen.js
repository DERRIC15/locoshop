import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { orderApi } from '../../api/orderApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { Screen } from '../../components/Screen';
import { clearCart, removeFromCart, updateQuantity } from '../../store/cartSlice';
import { colors } from '../../theme/colors';

export function CartScreen() {
  const dispatch = useDispatch();
  const { items, shop } = useSelector((state) => state.cart);
  const [line1, setLine1] = useState('House 12, Market Road');
  const [city, setCity] = useState('Kurnool');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [pincode, setPincode] = useState('518001');
  const [loading, setLoading] = useState(false);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [items]);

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
        <EmptyState title="Your cart is empty" message="Add products from nearby shops or search results." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Cart</Text>
      <Text style={styles.shop}>{shop?.name || 'Selected shop'}</Text>
      {items.map((item) => (
        <View key={item.product._id} style={styles.item}>
          <View style={{ flex: 1 }}>
            <Text style={styles.itemName}>{item.product.name}</Text>
            <Text style={styles.price}>₹{item.product.price} x {item.quantity}</Text>
          </View>
          <View style={styles.qty}>
            <Pressable onPress={() => dispatch(updateQuantity({ productId: item.product._id, quantity: item.quantity - 1 }))} style={styles.qtyButton}>
              <Text>-</Text>
            </Pressable>
            <Text style={styles.qtyText}>{item.quantity}</Text>
            <Pressable onPress={() => dispatch(updateQuantity({ productId: item.product._id, quantity: item.quantity + 1 }))} style={styles.qtyButton}>
              <Text>+</Text>
            </Pressable>
          </View>
          <Pressable onPress={() => dispatch(removeFromCart(item.product._id))}>
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      ))}
      <Text style={styles.total}>Subtotal ₹{subtotal}</Text>
      <Input label="Address line" value={line1} onChangeText={setLine1} />
      <Input label="City" value={city} onChangeText={setCity} />
      <Input label="State" value={stateName} onChangeText={setStateName} />
      <Input label="Pincode" value={pincode} onChangeText={setPincode} keyboardType="number-pad" />
      <Button title="Place order" onPress={checkout} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900'
  },
  shop: {
    color: colors.muted,
    marginTop: 4,
    marginBottom: 14
  },
  item: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    gap: 8
  },
  itemName: {
    color: colors.ink,
    fontWeight: '800',
    fontSize: 16
  },
  price: {
    color: colors.muted,
    marginTop: 4
  },
  qty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  qtyButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.background
  },
  qtyText: {
    fontWeight: '900'
  },
  remove: {
    color: colors.danger,
    fontWeight: '800'
  },
  total: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
    marginVertical: 16
  }
});
