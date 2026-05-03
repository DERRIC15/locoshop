import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors } from '../theme/colors';
import { pointToCoordinate, addressToCoordinate, distanceKm } from '../utils/mapUtils';

export function TrackingMap({ tracking, shop, deliveryAddress, style }) {
  const deliveryCoord = pointToCoordinate(tracking?.currentLocation);
  const shopCoord = pointToCoordinate(shop?.location, deliveryCoord);
  const customerCoord = addressToCoordinate(deliveryAddress, deliveryCoord);

  const remainingKm = distanceKm(deliveryCoord, customerCoord);

  const mapHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          body { margin: 0; padding: 0; }
          #map { height: 100vh; width: 100vw; }
          .leaflet-control-attribution { display: none; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map');

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

          const points = [
            [${shopCoord.latitude}, ${shopCoord.longitude}],
            [${deliveryCoord.latitude}, ${deliveryCoord.longitude}],
            [${customerCoord.latitude}, ${customerCoord.longitude}]
          ];

          L.marker(points[0]).addTo(map).bindPopup('Shop');
          L.marker(points[1]).addTo(map).bindPopup('Delivery');
          L.marker(points[2]).addTo(map).bindPopup('Customer');

          const polyline = L.polyline(points, {color: '${colors.primary}'}).addTo(map);
          map.fitBounds(polyline.getBounds(), { padding: [20, 20] });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={[styles.container, style]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: mapHtml }}
        style={StyleSheet.absoluteFill}
      />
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
    backgroundColor: '#eee'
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
    backgroundColor: 'rgba(255,255,255,0.9)'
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
