import 'dotenv/config';

export default {
  expo: {
    name: 'LocalMarket',
    slug: 'localmarket',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#F6F8F7'
    },
    ios: {
      supportsTablet: true
    },
    android: {
      package: 'com.localmarket.app',
      permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'],
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ''
        }
      },
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#00A86B'
      },
      edgeToEdgeEnabled: true
    },
    web: {
      favicon: './assets/favicon.png'
    }
  }
};
