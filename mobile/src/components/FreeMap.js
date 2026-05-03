import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

export function FreeMap({ location, shops, onSelectShop, style }) {
  // Create HTML for Leaflet + OpenStreetMap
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
          const map = L.map('map').setView([${location.latitude}, ${location.longitude}], 13);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
          }).addTo(map);

          const markers = ${JSON.stringify(shops.map(s => ({
            id: s._id,
            name: s.name,
            lat: s.location.coordinates[1],
            lng: s.location.coordinates[0]
          })))};

          markers.forEach(shop => {
            const marker = L.marker([shop.lat, shop.lng]).addTo(map);
            marker.bindPopup("<b>" + shop.name + "</b>");
            marker.on('click', () => {
              window.ReactNativeWebView.postMessage(shop.id);
            });
          });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={[styles.container, style]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: mapHtml }}
        onMessage={(event) => onSelectShop(event.nativeEvent.data)}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e5e5e5',
    overflow: 'hidden',
  },
});
