import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export function ShopCard({ shop, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [
      styles.card,
      pressed && styles.pressed
    ]}>
      <Image
        source={{ uri: shop.images?.[0] || 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=500' }}
        style={styles.image}
      />
      <View style={styles.body}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={styles.badgeRow}>
              <Text style={styles.name} numberOfLines={1}>{shop.name}</Text>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color={colors.secondary} />
              </View>
            </View>
            <Text style={styles.meta} numberOfLines={1}>
              <Ionicons name="pricetag-outline" size={12} color={colors.slate} /> {shop.category} • {shop.address?.city}
            </Text>
          </View>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={colors.accent} />
            <Text style={styles.ratingText}>
              {shop.ratingAverage?.toFixed?.(1) || 'New'}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.deliveryInfo}>
            <Ionicons name="time-outline" size={14} color={colors.secondary} />
            <Text style={styles.deliveryText}>20-35 min</Text>
          </View>
          <Text style={styles.reviews}>({shop.ratingCount || 0} reviews)</Text>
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
    padding: 12,
    marginBottom: 16,
    // Modern soft shadow
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: spacing.borderRadius.lg,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    paddingLeft: 16,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
    marginRight: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedBadge: {
    marginTop: 2,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  meta: {
    color: colors.slate,
    fontSize: 13,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  deliveryText: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  reviews: {
    color: colors.muted,
    fontSize: 12,
  }
});
