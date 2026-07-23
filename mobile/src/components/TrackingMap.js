import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { pointToCoordinate, addressToCoordinate, distanceKm } from '../utils/mapUtils';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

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

function MapPoint({ icon, label, tone, style }) {
  return (
    <View style={[styles.point, { backgroundColor: tone }, style]}>
      <Ionicons name={icon} size={14} color={colors.surface} />
      <Text style={styles.pointLabel} numberOfLines={1}>{label}</Text>
    </View>
  );
}

export function TrackingMap({ tracking, shop, deliveryAddress, style }) {
  const deliveryCoord = pointToCoordinate(tracking?.currentLocation);
  const shopCoord = pointToCoordinate(shop?.location, deliveryCoord);
  const customerCoord = addressToCoordinate(deliveryAddress, deliveryCoord);
  const remainingKm = distanceKm(deliveryCoord, customerCoord);

  const positions = useMemo(() => {
    const bounds = createBounds([shopCoord, deliveryCoord, customerCoord]);
    return {
      shop: positionFor(shopCoord, bounds),
      delivery: positionFor(deliveryCoord, bounds),
      customer: positionFor(customerCoord, bounds)
    };
  }, [
    shopCoord.latitude,
    shopCoord.longitude,
    deliveryCoord.latitude,
    deliveryCoord.longitude,
    customerCoord.latitude,
    customerCoord.longitude
  ]);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.gridLayer} />
      <View style={styles.trafficLineOne} />
      <View style={styles.trafficLineTwo} />
      <View style={styles.routeLine} />

      <View style={[styles.customerPulse, positions.customer]} />
      <MapPoint icon="storefront" label="Shop" tone={colors.primary} style={positions.shop} />
      <MapPoint icon="bicycle" label="Rider" tone={colors.cyan} style={positions.delivery} />
      <MapPoint icon="home" label="You" tone={colors.coral} style={positions.customer} />

      <View style={styles.overlay}>
        <View>
          <Text style={styles.distance}>{remainingKm.toFixed(1)} km away</Text>
          <Text style={styles.caption}>Realtime route optimized by D Shops</Text>
        </View>
        <View style={styles.etaPill}>
          <Ionicons name="time" size={13} color={colors.primary} />
          <Text style={styles.eta}>ETA {tracking?.etaMinutes ?? 0} min</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.35)',
    backgroundColor: colors.midnight
  },
  gridLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.72,
    backgroundColor: '#0B102A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  trafficLineOne: {
    position: 'absolute',
    left: '-10%',
    right: '-10%',
    top: '28%',
    height: 2,
    backgroundColor: 'rgba(6,182,212,0.24)',
    transform: [{ rotate: '18deg' }]
  },
  trafficLineTwo: {
    position: 'absolute',
    left: '-20%',
    right: '8%',
    top: '64%',
    height: 2,
    backgroundColor: 'rgba(245,158,11,0.22)',
    transform: [{ rotate: '-25deg' }]
  },
  routeLine: {
    position: 'absolute',
    left: '14%',
    right: '14%',
    top: '46%',
    height: 6,
    borderRadius: 6,
    backgroundColor: colors.cyan,
    opacity: 0.82,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 14,
    transform: [{ rotate: '-18deg' }]
  },
  customerPulse: {
    position: 'absolute',
    width: 72,
    height: 72,
    marginLeft: -36,
    marginTop: -36,
    borderRadius: 36,
    backgroundColor: 'rgba(251,113,133,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(251,113,133,0.45)'
  },
  point: {
    position: 'absolute',
    minWidth: 62,
    height: 32,
    marginLeft: -31,
    marginTop: -16,
    borderRadius: 16,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.86)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.42,
    shadowRadius: 14,
    elevation: 8
  },
  pointLabel: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '900'
  },
  overlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: colors.border
  },
  distance: {
    color: colors.ink,
    fontWeight: '900'
  },
  caption: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600'
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 13,
    backgroundColor: '#E0F2FE'
  },
  eta: {
    color: colors.primaryDark,
    fontWeight: '900',
    fontSize: 12
  }
});
