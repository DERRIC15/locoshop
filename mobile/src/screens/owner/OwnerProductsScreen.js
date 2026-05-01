import { useCallback, useState } from 'react';
import { Alert, Modal, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productApi } from '../../api/productApi';
import { shopApi } from '../../api/shopApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { ProductCard } from '../../components/ProductCard';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';

export function OwnerProductsScreen() {
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'grocery', description: '', price: '', stock: '', unit: 'piece' });

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const load = async () => {
    setLoading(true);
    try {
      const shopData = await shopApi.mine();
      setShop(shopData.shop);
      if (shopData.shop?._id) {
        const productData = await productApi.search({ shop: shopData.shop._id, limit: 100 });
        setProducts(productData.items || []);
      }
    } catch (error) {
      Alert.alert('Could not load products', error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveProduct = async () => {
    if (!shop?._id) {
      Alert.alert('Shop required', 'Create your shop before adding products.');
      return;
    }
    try {
      await productApi.create({
        shop: shop._id,
        name: form.name,
        category: form.category,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        unit: form.unit
      });
      setModalOpen(false);
      setForm({ name: '', category: 'grocery', description: '', price: '', stock: '', unit: 'piece' });
      load();
    } catch (error) {
      Alert.alert('Could not save product', error.message);
    }
  };

  const remove = async (product) => {
    try {
      await productApi.remove(product._id);
      load();
    } catch (error) {
      Alert.alert('Could not delete product', error.message);
    }
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Products</Text>
        <Button title="Add" onPress={() => setModalOpen(true)} style={styles.add} />
      </View>
      {products.length ? (
        products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            ownerActions={<Button title="Remove" variant="secondary" onPress={() => remove(product)} style={styles.removeButton} />}
          />
        ))
      ) : (
        <EmptyState title="No products" message="Add inventory with price, stock, and description." />
      )}
      <Modal visible={modalOpen} animationType="slide">
        <Screen>
          <Text style={styles.title}>Add product</Text>
          <Input label="Name" value={form.name} onChangeText={(value) => setForm({ ...form, name: value })} />
          <Input label="Category" value={form.category} onChangeText={(value) => setForm({ ...form, category: value })} />
          <Input label="Description" value={form.description} onChangeText={(value) => setForm({ ...form, description: value })} multiline />
          <Input label="Price" value={form.price} onChangeText={(value) => setForm({ ...form, price: value })} keyboardType="decimal-pad" />
          <Input label="Stock" value={form.stock} onChangeText={(value) => setForm({ ...form, stock: value })} keyboardType="number-pad" />
          <Input label="Unit" value={form.unit} onChangeText={(value) => setForm({ ...form, unit: value })} />
          <Button title="Save product" onPress={saveProduct} />
          <Button title="Cancel" variant="secondary" onPress={() => setModalOpen(false)} style={styles.cancel} />
        </Screen>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900'
  },
  add: {
    minHeight: 42,
    minWidth: 86
  },
  removeButton: {
    marginTop: 12,
    minHeight: 42
  },
  cancel: {
    marginTop: 12
  }
});
