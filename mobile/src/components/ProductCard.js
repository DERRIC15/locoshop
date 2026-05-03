import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { Button } from './Button';

export function ProductCard({ product, onPress, onAdd, ownerActions }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [
      styles.card,
      pressed && styles.pressed
    ]}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500' }}
          style={styles.image}
          resizeMode="cover"
        />
        {product.stock <= 3 && product.stock > 0 && (
          <View style={styles.stockBadge}>
            <Text style={styles.stockText}>Only {product.stock} left</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View>
          <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {product.category} • {product.unit || 'piece'}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            <Text style={styles.currency}>₹</Text>
            <Text style={styles.price}>{product.price}</Text>
          </View>

          {ownerActions || (onAdd ? (
            <Button
              title="Add"
              onPress={onAdd}
              size="sm"
              iconLeft={<Ionicons name="add" size={18} color={colors.surface} />}
              style={styles.addButton}
            />
          ) : null)}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.xl,
    padding: 10,
    marginBottom: 16,
    // International standard shadow
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 100,
    height: 110,
    borderRadius: spacing.borderRadius.lg,
    backgroundColor: colors.background,
  },
  stockBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: colors.danger,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    paddingLeft: 14,
    paddingVertical: 4,
    justifyContent: 'space-between',
  },
  name: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  meta: {
    color: colors.slate,
    fontSize: 13,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currency: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
    marginRight: 1,
  },
  price: {
    color: colors.ink,
    fontWeight: '800',
    fontSize: 20,
  },
  addButton: {
    paddingHorizontal: 16,
    minHeight: 38,
  }
});
