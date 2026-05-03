import { useCallback, useState } from 'react';
import { Alert, Modal, RefreshControl, StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { productApi } from '../../api/productApi';
import { shopApi } from '../../api/shopApi';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { ProductCard } from '../../components/ProductCard';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function OwnerProductsScreen() {
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Grocery',
    description: '',
    price: '',
    stock: '',
    unit: 'kg'
  });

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
      Alert.alert('Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveProduct = async () => {
    if (!shop?._id) return;
    if (!form.name || !form.price) {
      Alert.alert('Required Fields', 'Please enter at least a name and price.');
      return;
    }

    try {
      await productApi.create({
        shop: shop._id,
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setModalOpen(false);
      setForm({ name: '', category: 'Grocery', description: '', price: '', stock: '', unit: 'kg' });
      load();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const remove = async (product) => {
    Alert.alert('Delete Product', `Are you sure you want to remove ${product.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await productApi.remove(product._id);
            load();
          } catch (error) {
            Alert.alert('Error', error.message);
          }
      }}
    ]);
  };

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[colors.primary]} />}
      withPadding={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>My Inventory</Text>
        <Text style={styles.subtitle}>{products.length} Products listed</Text>
      </View>

      <View style={styles.listContainer}>
        {products.length ? (
          products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              ownerActions={
                <Pressable onPress={() => remove(product)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </Pressable>
              }
            />
          ))
        ) : (
          <EmptyState
            title="No Products Yet"
            message="Start by adding items you want to sell in your shop."
            icon="cube-outline"
          />
        )}
      </View>

      {/* Modern Floating Action Button */}
      <Pressable style={styles.fab} onPress={() => setModalOpen(true)}>
        <Ionicons name="add" size={32} color={colors.surface} />
      </Pressable>

      <Modal visible={modalOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Product</Text>
            <Pressable onPress={() => setModalOpen(false)}>
              <Ionicons name="close" size={24} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formScroll}>
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={40} color={colors.slate} />
              <Text style={styles.imageText}>Upload Product Photo</Text>
            </View>

            <Input label="Product Name" placeholder="e.g. Fresh Organic Tomatoes" value={form.name} onChangeText={(v) => setForm({...form, name: v})} />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Input label="Price (₹)" keyboardType="decimal-pad" placeholder="0.00" value={form.price} onChangeText={(v) => setForm({...form, price: v})} />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Input label="Unit" placeholder="kg, piece, pkt" value={form.unit} onChangeText={(v) => setForm({...form, unit: v})} />
              </View>
            </View>

            <Input label="Stock Quantity" keyboardType="number-pad" placeholder="0" value={form.stock} onChangeText={(v) => setForm({...form, stock: v})} />
            <Input label="Category" placeholder="Grocery, Dairy, etc." value={form.category} onChangeText={(v) => setForm({...form, category: v})} />
            <Input label="Description" multiline numberOfLines={3} placeholder="Tell customers about this product..." value={form.description} onChangeText={(v) => setForm({...form, description: v})} />

            <View style={styles.formActions}>
              <Button title="Save Product" onPress={saveProduct} />
              <Button title="Cancel" variant="secondary" onPress={() => setModalOpen(false)} style={styles.cancel} />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: spacing.gutter,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.slate,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  listContainer: {
    padding: spacing.gutter,
  },
  deleteBtn: {
    padding: 8,
    backgroundColor: colors.danger + '10',
    borderRadius: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  modalContent: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.gutter,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
  formScroll: {
    padding: spacing.gutter,
  },
  imagePlaceholder: {
    height: 160,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  imageText: {
    marginTop: 12,
    color: colors.slate,
    fontWeight: '700',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
  },
  formActions: {
    marginTop: 20,
    paddingBottom: 40,
    gap: 12,
  }
});
