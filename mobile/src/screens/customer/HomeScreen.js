import { useEffect, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { useDispatch } from 'react-redux';
import { shopApi } from '../../api/shopApi';
import { productApi } from '../../api/productApi';
import { EmptyState } from '../../components/EmptyState';
import { ProductCard } from '../../components/ProductCard';
import { Screen } from '../../components/Screen';
import { ShopCard } from '../../components/ShopCard';
import { MapUnavailable } from '../../components/MapUnavailable';
import { addToCart } from '../../store/cartSlice';
import { DEFAULT_LOCATION, HAS_GOOGLE_MAPS } from '../../config/env';
import { colors } from '../../theme/colors';

let Maps;
if (HAS_GOOGLE_MAPS) {
  Maps = require('react-native-maps');
}

export function HomeScreen() {
  const dispatch = useDispatch();
  const maps = HAS_GOOGLE_MAPS ? Maps : null;
  const MapView = maps?.default;
  const Marker = maps?.Marker;
  const PROVIDER_GOOGLE = maps?.PROVIDER_GOOGLE;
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
      setShops(data.shops || []);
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
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={loadNearby} />}>
      <Text style={styles.title}>Nearby shops</Text>
      {MapView ? (
        <MapView provider={PROVIDER_GOOGLE} style={styles.map} initialRegion={location} region={location} showsUserLocation>
          {shops.map((shop) => (
            <Marker
              key={shop._id}
              coordinate={{
                latitude: shop.location.coordinates[1],
                longitude: shop.location.coordinates[0]
              }}
              title={shop.name}
              description={shop.category}
            />
          ))}
        </MapView>
      ) : (
        <MapUnavailable style={styles.map} />
      )}
      {shops.length ? shops.map((shop) => <ShopCard key={shop._id} shop={shop} onPress={() => selectShop(shop)} />) : <EmptyState title="No approved shops nearby" message="Try again after shop owners register and admins approve them." />}
      {selectedShop ? (
        <View style={styles.section}>
          <Text style={styles.subtitle}>{selectedShop.name} products</Text>
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onAdd={() => dispatch(addToCart({ ...product, shop: selectedShop }))} />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 14
  },
  subtitle: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 12
  },
  map: {
    height: 220,
    borderRadius: 8,
    marginBottom: 14
  },
  section: {
    marginTop: 12
  }
});
