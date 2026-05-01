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
