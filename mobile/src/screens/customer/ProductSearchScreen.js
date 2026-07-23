import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { productApi } from '../../api/productApi';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { ProductCard } from '../../components/ProductCard';
import { Screen } from '../../components/Screen';
import { addToCart } from '../../store/cartSlice';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const QUICK_CATEGORIES = [
  { id: '', name: 'All', icon: 'apps-outline' },
  { id: 'grocery', name: 'Grocery', icon: 'cart-outline' },
  { id: 'pharmacy', name: 'Pharmacy', icon: 'medical-outline' },
  { id: 'food', name: 'Food', icon: 'fast-food-outline' },
  { id: 'electronics', name: 'Electronics', icon: 'flashlight-outline' },
];

export function ProductSearchScreen({ route }) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState(route?.params?.query || '');
  const [category, setCategory] = useState(route?.params?.category || '');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route?.params?.query !== undefined) setQuery(route.params.query);
    if (route?.params?.category !== undefined) setCategory(route.params.category);
  }, [route?.params?.query, route?.params?.category]);

  useEffect(() => {
    const timer = setTimeout(search, 400);
    return () => clearTimeout(timer);
  }, [query, category]);

  const search = async () => {
    if (!query && !category) {
      setProducts([]);
      return;
    }

    setLoading(true);
    try {
      const data = await productApi.search({ q: query, category, limit: 50 });
      setProducts(data.items || []);
    } catch (error) {
      Alert.alert('Search failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen withPadding={false} backgroundColor="#F6F8FB">
      <View style={styles.header}>
        <View style={styles.headerGlow} />
        <Text style={styles.kicker}>COMMERCE SEARCH</Text>
        <Text style={styles.title}>Find anything nearby</Text>
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="Search D Shops..."
          iconLeft={<Ionicons name="sparkles" size={20} color={colors.primary} />}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {QUICK_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => setCategory(cat.id)}
              style={[
                styles.categoryChip,
                category === cat.id && styles.activeChip
              ]}
            >
              <Ionicons
                name={cat.icon}
                size={16}
                color={category === cat.id ? colors.surface : colors.slate}
              />
              <Text style={[
                styles.chipText,
                category === cat.id && styles.activeChipText
              ]}>
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.resultsContainer}>
        {products.length > 0 ? (
          <>
            <View style={styles.resultsHeader}>
              <View>
                <Text style={styles.resultsTitle}>Found {products.length} live items</Text>
                <Text style={styles.resultsSubtitle}>Ranked by stock, speed and local demand</Text>
              </View>
              <Pressable style={styles.tuneButton}>
                <Ionicons name="options-outline" size={18} color={colors.surface} />
              </Pressable>
            </View>
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAdd={() => dispatch(addToCart(product))}
              />
            ))}
          </>
        ) : query || category ? (
          <EmptyState
            title="No results found"
            message="We couldn't find anything matching your search. Try different keywords."
            icon="search-outline"
          />
        ) : (
          <View style={styles.initialState}>
            <View style={styles.iconCircle}>
              <Ionicons name="flashlight" size={40} color={colors.primary} />
            </View>
            <Text style={styles.initialTitle}>Start searching</Text>
            <Text style={styles.initialText}>Find the best deals from your local neighborhood shops.</Text>

            <View style={styles.recentContainer}>
              <Text style={styles.recentLabel}>SUGGESTED</Text>
              <View style={styles.tagCloud}>
                {['Fresh Milk', 'Organic Rice', 'Detergent', 'Snacks', 'Medication'].map(tag => (
                  <Pressable key={tag} onPress={() => setQuery(tag)} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.midnight,
    paddingTop: 12,
    paddingHorizontal: spacing.gutter,
    paddingBottom: 10,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  headerGlow: {
    position: 'absolute',
    top: -70,
    right: -36,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(139,92,246,0.30)'
  },
  kicker: {
    color: '#C4B5FD',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  title: {
    color: colors.surface,
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  filterContainer: {
    paddingVertical: 12,
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.slate,
    marginLeft: 6,
  },
  activeChipText: {
    color: colors.surface,
  },
  resultsContainer: {
    padding: spacing.gutter,
    flex: 1,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.ink,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  resultsSubtitle: {
    marginTop: 3,
    color: colors.slate,
    fontSize: 12,
    fontWeight: '700',
  },
  tuneButton: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 6,
  },
  initialState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  initialTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: 8,
  },
  initialText: {
    fontSize: 15,
    color: colors.slate,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  recentContainer: {
    marginTop: 40,
    width: '100%',
  },
  recentLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.muted,
    marginBottom: 12,
    letterSpacing: 1,
  },
  tagCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.slate,
  }
});
