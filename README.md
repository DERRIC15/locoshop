# LocalMarket Backend

Express + MongoDB backend for the LocalMarket Android MVP.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   copy .env.example .env
   ```
3. Start MongoDB locally, then seed sample data:
   ```bash
   npm run seed
   ```
4. Start the API:
   ```bash
   npm run dev
   ```

No MongoDB installed yet? Use the in-memory dev database:

```bash
npm run dev:memory
```

This auto-seeds sample accounts each time the server starts. Data is temporary and resets when the server stops.

Base URL: `http://localhost:5000/api/v1`

## Sample Accounts

- Admin: `admin@localmarket.test`
- Shop owner: `owner@localmarket.test`
- Customer: `customer@localmarket.test`
- Delivery partner: `delivery@localmarket.test`

The mobile app uses OTP login. In development, `POST /auth/otp/request` returns `devOtp` so you can test without SMS/email delivery.

## Main Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/otp/request`
- `POST /auth/otp/verify`
- `GET /auth/me`
- `POST /shops`
- `GET /shops/nearby?lat=15.8267&lng=78.0373&radiusKm=10`
- `GET /shops/dashboard/summary`
- `POST /products`
- `GET /products/search?q=rice&category=grocery`
- `POST /cart/checkout`
- `GET /orders/my`
- `PATCH /orders/:id/status`
- `GET /orders/:id/tracking`
- `POST /reviews`
- `GET /admin/transactions`
- `GET /admin/commission`

## Notes

- Payments and delivery assignment are mock-friendly but shaped like production services.
- Uploads default to local disk under `uploads/`. Switch `STORAGE_DRIVER=s3` for S3.
- Role-based access is enforced for customer, shop owner, admin, and delivery partner flows.

## Mobile App

The Expo Android app lives in `mobile/`.

```bash
cd mobile
copy .env.example .env
npm run android
```

For Android emulator, keep `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api/v1`.
For Google Maps Android builds, set `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` in `mobile/.env`.

If Expo Go opens its own home screen, run the native Android app from `mobile/android` or use:

```bash
cd mobile
npm run prebuild:android
npm run run:android
```
