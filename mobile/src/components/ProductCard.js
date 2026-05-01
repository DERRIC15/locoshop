import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { Button } from './Button';

export function ProductCard({ product, onPress, onAdd, ownerActions }) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: product.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500' }} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.meta} numberOfLines={1}>{product.category} • {product.unit || 'piece'}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Text style={[styles.stock, product.stock <= 3 && styles.lowStock]}>{product.stock} left</Text>
        </View>
        {ownerActions || (onAdd ? <Button title="Add to cart" onPress={onAdd} style={styles.button} /> : null)}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    overflow: 'hidden'
  },
  image: {
    width: 96,
    minHeight: 124,
    backgroundColor: colors.border
  },
  body: {
    flex: 1,
    padding: 12
  },
  name: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '800'
  },
  meta: {
    color: colors.muted,
    marginTop: 3,
    textTransform: 'capitalize'
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12
  },
  price: {
    color: colors.primaryDark,
    fontWeight: '900',
    fontSize: 18
  },
  stock: {
    color: colors.muted,
    fontWeight: '700'
  },
  lowStock: {
    color: colors.warning
  },
  button: {
    marginTop: 12,
    minHeight: 42
  }
});
