# LocalMarket Mobile

Expo React Native Android app for the LocalMarket backend.

## Setup

```bash
cd mobile
npm install
copy .env.example .env
npm run android
```

Default API URL:

```bash
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api/v1
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=replace-with-google-maps-android-key
```

Use `10.0.2.2` for Android emulator access to your host machine. For a physical Android device, replace it with your computer LAN IP, for example `http://192.168.1.20:5000/api/v1`.

For production Android builds, add a Google Maps Android SDK key to `.env`. The app reads it from `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` in `app.config.js`.

To avoid the Expo Go launcher screen, create/run the native Android app:

```bash
npm run prebuild:android
npm run run:android
```

## Implemented

- OTP login using phone or email
- Customer, shop-owner, and delivery-partner role login
- JWT persistence with AsyncStorage
- Role-based navigation
- Nearby shops with Android location permission and Google/React Native Maps
- Product search and category filtering
- Single-shop cart and mock checkout
- Customer order history and live tracking map
- Delivery partner live location updates to the backend
- Shop registration and location capture
- Owner product management
- Owner order accept/reject/dispatch/delivered flow
- Owner sales/revenue/commission dashboard
