import { useEffect, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View, Pressable } from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { shopApi } from '../../api/shopApi';
import { productApi } from '../../api/productApi';
import { EmptyState } from '../../components/EmptyState';
import { ProductCard } from '../../components/ProductCard';
import { Screen } from '../../components/Screen';
import { ShopCard } from '../../components/ShopCard';
import { FreeMap } from '../../components/FreeMap';
import { addToCart } from '../../store/cartSlice';
import { DEFAULT_LOCATION, HAS_GOOGLE_MAPS } from '../../config/env';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

// Removed Google Maps requirement for free OSM platform

export function HomeScreen() {
  const dispatch = useDispatch();
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNearby();
  }, []);

  const loadNearby = async () => {
    setLoading(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      let coords = DEFAULT_LOCATION;
      if (permission.status === 'granted') {
        const current = await Location.getCurrentPositionAsync({});
        coords = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          latitudeDelta: 0.045,
          longitudeDelta: 0.045
        };
      }
      setLocation(coords);
      const data = await shopApi.nearby(coords);
      if (data.shops?.length) {
        setShops(data.shops);
      } else if (coords.latitude !== DEFAULT_LOCATION.latitude || coords.longitude !== DEFAULT_LOCATION.longitude) {
        const fallbackData = await shopApi.nearby({ ...DEFAULT_LOCATION, radiusKm: 50 });
        setShops(fallbackData.shops || []);
      } else {
        setShops([]);
      }
    } catch (error) {
      Alert.alert('Could not load nearby shops', error.message);
    } finally {
      setLoading(false);
    }
  };

  const selectShop = async (shop) => {
    setSelectedShop(shop);
    try {
      const data = await productApi.search({ shop: shop._id, limit: 20 });
      setProducts(data.items || []);
    } catch (error) {
      Alert.alert('Could not load products', error.message);
    }
  };

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadNearby} colors={[colors.primary]} />}
      withPadding={false}
    >
      {/* Modern Header: Delivery Location Section */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <View style={styles.trustBadge}>
              <Ionicons name="shield-checkmark" size={12} color={colors.secondary} />
              <Text style={styles.trustText}>VERIFIED LOCAL MARKET</Text>
            </View>
            <Text style={styles.deliveryLabel}>DELIVERING TO</Text>
            <Pressable style={styles.locationSelector}>
              <Ionicons name="location" size={18} color={colors.primary} />
              <Text style={styles.locationText} numberOfLines={1}>
                {location.latitude === DEFAULT_LOCATION.latitude ? 'Default Location' : 'Current Location'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={colors.slate} />
            </Pressable>
          </View>
          <Pressable style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color={colors.ink} />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.sectionHeader}>
          <Text style={styles.title}>Explore Shops</Text>
          <Ionicons name="map-outline" size={20} color={colors.primary} />
        </View>

        <View style={styles.mapContainer}>
          <FreeMap
            location={location}
            shops={shops}
            onSelectShop={(id) => {
              const shop = shops.find(s => s._id === id);
              if (shop) selectShop(shop);
            }}
            style={styles.map}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.subtitle}>Nearby for you</Text>
          <Pressable><Text style={styles.seeAll}>See All</Text></Pressable>
        </View>

        {shops.length ? (
          shops.map((shop) => (
            <ShopCard
              key={shop._id}
              shop={shop}
              onPress={() => selectShop(shop)}
            />
          ))
        ) : (
          <EmptyState
            title="No shops found"
            message="There are no approved shops in your immediate area right now."
          />
        )}

        {selectedShop ? (
          <View style={styles.productSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.subtitle}>{selectedShop.name}</Text>
              <Text style={styles.productCount}>{products.length} Items</Text>
            </View>
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAdd={() => dispatch(addToCart({ ...product, shop: selectedShop }))}
              />
            ))}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const mapStyle = [
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "visibility": "off" }] },
  { "featureType": "poi", "stylers": [{ "visibility": "off" }] },
  { "featureType": "road", "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "featureType": "transit", "stylers": [{ "visibility": "off" }] }
];

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.gutter,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deliveryLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.muted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  locationSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    marginHorizontal: 4,
    maxWidth: 200,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
    alignSelf: 'flex-start',
  },
  trustText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.secondary,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  body: {
    padding: spacing.gutter,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '700',
  },
  seeAll: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  mapContainer: {
    borderRadius: spacing.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  map: {
    height: 200,
    width: '100%',
  },
  customMarker: {
    backgroundColor: colors.primary,
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  productSection: {
    marginTop: 12,
    backgroundColor: colors.primaryLight + '10',
    marginHorizontal: -spacing.gutter,
    padding: spacing.gutter,
    borderRadius: 32,
  },
  productCount: {
    color: colors.slate,
    fontSize: 14,
    fontWeight: '600',
  }
});
