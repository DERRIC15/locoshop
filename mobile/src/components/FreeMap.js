import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function getShopCoordinate(shop, fallback) {
  const coords = shop?.location?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) {
    return fallback;
  }

  return {
    latitude: coords[1],
    longitude: coords[0]
  };
}

function createBounds(points) {
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const latSpan = Math.max(maxLat - minLat, 0.01);
  const lngSpan = Math.max(maxLng - minLng, 0.01);

  return { minLat, maxLat, minLng, maxLng, latSpan, lngSpan };
}

function positionFor(point, bounds) {
  return {
    left: `${clamp(((point.longitude - bounds.minLng) / bounds.lngSpan) * 76 + 12, 8, 88)}%`,
    top: `${clamp(((bounds.maxLat - point.latitude) / bounds.latSpan) * 68 + 14, 10, 82)}%`
  };
}

export function FreeMap({ location, shops = [], onSelectShop, style }) {
  const markers = useMemo(() => {
    const center = {
      latitude: location?.latitude ?? 15.8267,
      longitude: location?.longitude ?? 78.0373
    };

    const shopMarkers = shops.map((shop) => ({
      id: shop._id,
      name: shop.name,
      coordinate: getShopCoordinate(shop, center)
    }));

    const bounds = createBounds([center, ...shopMarkers.map((shop) => shop.coordinate)]);

    return {
      center,
      shops: shopMarkers.map((shop) => ({
        ...shop,
        position: positionFor(shop.coordinate, bounds)
      })),
      userPosition: positionFor(center, bounds)
    };
  }, [location, shops]);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.gridLayer} />
      <View style={styles.routeLine} />
      <View style={[styles.userMarker, markers.userPosition]}>
        <Ionicons name="navigate" size={14} color={colors.surface} />
      </View>

      {markers.shops.map((shop, index) => (
        <Pressable
          key={shop.id || `${shop.name}-${index}`}
          accessibilityRole="button"
          accessibilityLabel={`Open ${shop.name}`}
          onPress={() => onSelectShop?.(shop.id)}
          style={[styles.shopMarker, shop.position]}
        >
          <Ionicons name="storefront" size={15} color={colors.surface} />
          <Text style={styles.markerLabel} numberOfLines={1}>{shop.name}</Text>
        </Pressable>
      ))}

      <View style={styles.mapBadge}>
        <Ionicons name="map" size={14} color={colors.primary} />
        <Text style={styles.mapBadgeText}>{shops.length ? `${shops.length} nearby` : 'Scanning nearby'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#eef5f1',
    overflow: 'hidden',
    borderRadius: 18,
  },
  gridLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.42,
    backgroundColor: '#e8f0eb',
    borderWidth: 1,
    borderColor: '#d5e2dc',
  },
  routeLine: {
    position: 'absolute',
    left: '18%',
    right: '18%',
    top: '50%',
    height: 3,
    borderRadius: 3,
    backgroundColor: colors.primary,
    opacity: 0.22,
    transform: [{ rotate: '-14deg' }],
  },
  userMarker: {
    position: 'absolute',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 3,
  },
  shopMarker: {
    position: 'absolute',
    minWidth: 38,
    maxWidth: 132,
    minHeight: 34,
    marginLeft: -17,
    marginTop: -17,
    borderRadius: 17,
    paddingLeft: 9,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  markerLabel: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '800',
    maxWidth: 82,
  },
  mapBadge: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mapBadgeText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
});
