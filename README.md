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

Base URL: `http://localhost:5000/api/v1`

## Sample Accounts

- Admin: `admin@localmarket.test` / `Password@123`
- Shop owner: `owner@localmarket.test` / `Password@123`
- Customer: `customer@localmarket.test` / `Password@123`

## Main Endpoints

- `POST /auth/register`
- `POST /auth/login`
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
