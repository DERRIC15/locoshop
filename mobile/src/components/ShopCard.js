import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function ShopCard({ shop, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: shop.images?.[0] || 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=500' }} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name}>{shop.name}</Text>
        <Text style={styles.meta}>{shop.category} • {shop.address?.city}</Text>
        <Text style={styles.rating}>★ {shop.ratingAverage?.toFixed?.(1) || 'New'} ({shop.ratingCount || 0})</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12
  },
  image: {
    width: 96,
    height: 96,
    backgroundColor: colors.border
  },
  body: {
    flex: 1,
    padding: 12,
    justifyContent: 'center'
  },
  name: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '900'
  },
  meta: {
    color: colors.muted,
    marginTop: 4,
    textTransform: 'capitalize'
  },
  rating: {
    color: colors.primaryDark,
    marginTop: 9,
    fontWeight: '800'
  }
});
