# AgriSphere Backend

Self-hosted Node/Express API backed by PostgreSQL + Prisma. It exposes auth, farmer, dealer, and order endpoints for the Expo mobile app.

## Stack

- Node 20 + Express 5
- Prisma ORM + PostgreSQL
- JWT-based email/password authentication
- Zod for validation, Helmet/CORS for hardening

## Getting started

1. Install dependencies:

   ```bash
   cd agri_sphere/backend
   npm install
   ```

2. Copy `env.sample` to `.env` and fill in real secrets:

   - `DATABASE_URL` – connection string to PostgreSQL
   - `JWT_SECRET` – random 32+ character string
   - `PORT` (optional) – defaults to `4000`

3. Run database migrations (requires a reachable `DATABASE_URL`):

   ```bash
   npx prisma migrate dev --name init
   ```

4. Start the dev server with live reload:

   ```bash
   npm run dev
   ```

   The API listens on `http://localhost:4000/api` by default.

## Deployment

1. Build the project and run migrations:

   ```bash
   npm run build
   npm run migrate:deploy
   ```

2. Start the compiled server (`node dist/index.js`). On Render/Fly/other platforms, set the same environment variables and ensure the service can reach Postgres.

## Available routes

Base URL: `/api`

| Method | Path | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/health` | Liveness probe | none |
| `POST` | `/auth/register` | Email/password signup (`role` = `FARMER`/`DEALER`) | none |
| `POST` | `/auth/login` | Sign in and receive JWT | none |
| `GET` | `/auth/me` | Current user profile | Bearer |
| `GET` | `/farmers/fields` | Farmer fields list | Bearer (FARMER) |
| `POST` | `/farmers/fields` | Create field | Bearer (FARMER) |
| `PATCH` | `/farmers/fields/:id` | Update field | Bearer (FARMER) |
| `GET` | `/farmers/advisories` | Crop advisory catalog | Bearer |
| `GET` | `/farmers/orders` | Farmer order history | Bearer (FARMER) |
| `GET` | `/dealers/nearby?lat&lng` | Rank dealers by distance | Bearer |
| `GET` | `/dealers/profile` | Dealer profile | Bearer (DEALER) |
| `PUT` | `/dealers/profile` | Upsert dealer profile | Bearer (DEALER) |
| `GET` | `/dealers/products` | Dealer inventory | Bearer (DEALER) |
| `POST` | `/dealers/products` | Create product | Bearer (DEALER) |
| `PATCH` | `/dealers/products/:id` | Update product | Bearer (DEALER) |
| `GET` | `/dealers/orders` | Dealer order queue | Bearer (DEALER) |
| `GET` | `/dealers/dashboard` | Dealer stats snapshot | Bearer (DEALER) |
| `POST` | `/orders` | Farmer places order | Bearer (FARMER) |
| `PATCH` | `/orders/:id/status` | Dealer updates order status | Bearer (DEALER) |

## Next steps

- Wire Expo mobile app to these endpoints via Axios/React Query.
- Add disease report uploads + storage provider integration.
- Schedule Expo push notifications via background worker.
- Add automated tests (Jest or Supertest) and CI.
# AgriSphere Backend

Self-hosted Node/Express API powered by Prisma + PostgreSQL. It provides auth, farmer field management, dealer inventory, orders, and disease reports for the Expo mobile app.

## Quick start

```bash
cd agri_sphere/backend
npm install
cp env.example .env # set DATABASE_URL, JWT_SECRET, etc.
npx prisma migrate dev --name init
npm run dev
```

## Scripts

- `npm run dev` – start Express with hot reload
- `npm run build` – compile TypeScript to `dist`
- `npm start` – run compiled server
- `npm run migrate:dev` / `npm run migrate:deploy` – apply Prisma migrations
- `npm run prisma:generate` – regenerate Prisma client

## API surface

- `POST /api/auth/register` – email + password sign up (dealer role requires profile payload)
- `POST /api/auth/login` – obtain JWT
- `GET /api/auth/me` – current user profile
- Farmer endpoints under `/api/farmers/*` (fields, advisories)
- Dealer endpoints under `/api/dealers/*` (profile, products, orders, nearby search)
- Orders under `/api/orders/*`
- Disease reports under `/api/diseases/*`

Use the `Authorization: Bearer <token>` header after login.

## Deployment notes

1. Provision managed Postgres (Render, Railway, Neon, etc.).
2. Set environment variables (`DATABASE_URL`, `PORT`, `JWT_SECRET`, `CLIENT_ORIGIN`).
3. Run `npm run build` and start the server (`npm start`) or deploy via Docker.
4. Expose the API URL to the Expo app via `.env` (e.g., `EXPO_PUBLIC_API_URL=http://localhost:4000`).

