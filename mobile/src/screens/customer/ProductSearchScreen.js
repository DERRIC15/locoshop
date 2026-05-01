import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useDispatch } from 'react-redux';
import { productApi } from '../../api/productApi';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { ProductCard } from '../../components/ProductCard';
import { Screen } from '../../components/Screen';
import { addToCart } from '../../store/cartSlice';
import { colors } from '../../theme/colors';

export function ProductSearchScreen() {
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const timer = setTimeout(search, 350);
    return () => clearTimeout(timer);
  }, [query, category]);

  const search = async () => {
    try {
      const data = await productApi.search({ q: query, category, limit: 50 });
      setProducts(data.items || []);
    } catch (error) {
      Alert.alert('Search failed', error.message);
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>Search products</Text>
      <Input label="Product name" value={query} onChangeText={setQuery} placeholder="Rice, oil, medicine..." />
      <Input label="Category" value={category} onChangeText={setCategory} placeholder="grocery, pharmacy..." />
      {products.length ? (
        products.map((product) => (
          <ProductCard key={product._id} product={product} onAdd={() => dispatch(addToCart(product))} />
        ))
      ) : (
        <EmptyState title="No products found" message="Search local inventory by product name or category." />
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
