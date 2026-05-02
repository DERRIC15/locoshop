import { StyleSheet, Text, View } from 'react-native';
import { HAS_GOOGLE_MAPS } from '../config/env';
import { colors } from '../theme/colors';
import { addressToCoordinate, distanceKm, getRegionForCoordinates, pointToCoordinate } from '../utils/mapUtils';
import { MapUnavailable } from './MapUnavailable';

let Maps;
if (HAS_GOOGLE_MAPS) {
  Maps = require('react-native-maps');
}

export function TrackingMap({ tracking, shop, deliveryAddress, style }) {
  if (!HAS_GOOGLE_MAPS) {
    return <MapUnavailable style={style} />;
  }

  const { default: MapView, Marker, Polyline, PROVIDER_GOOGLE } = Maps;
  const deliveryCoordinate = pointToCoordinate(tracking?.currentLocation);
  const shopCoordinate = pointToCoordinate(shop?.location, deliveryCoordinate);
  const customerCoordinate = addressToCoordinate(deliveryAddress, deliveryCoordinate);
  const route = [shopCoordinate, deliveryCoordinate, customerCoordinate];
  const region = getRegionForCoordinates(route);
  const remainingKm = distanceKm(deliveryCoordinate, customerCoordinate);

  return (
    <View style={[styles.container, style]}>
      <MapView provider={PROVIDER_GOOGLE} style={StyleSheet.absoluteFill} region={region}>
        <Polyline coordinates={route} strokeColor={colors.primary} strokeWidth={5} lineDashPattern={[1]} />
        <Marker coordinate={shopCoordinate} title={shop?.name || 'Shop'} pinColor={colors.primaryDark} />
        <Marker coordinate={deliveryCoordinate} title="Delivery partner" description="Current location" pinColor={colors.accent} />
        <Marker coordinate={customerCoordinate} title="Customer" description={deliveryAddress?.line1} pinColor={colors.danger} />
      </MapView>
      <View style={styles.overlay}>
        <Text style={styles.distance}>{remainingKm.toFixed(1)} km away</Text>
        <Text style={styles.eta}>ETA {tracking?.etaMinutes ?? 0} min</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.border
  },
  overlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.94)'
  },
  distance: {
    color: colors.ink,
    fontWeight: '900'
  },
  eta: {
    color: colors.primaryDark,
    fontWeight: '900'
  }
});
