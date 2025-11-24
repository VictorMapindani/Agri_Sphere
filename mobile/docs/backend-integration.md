# Backend Integration Plan

The Expo mobile app now targets the self-hosted Node/Express API at `agri_sphere/backend`. Follow these steps to connect each feature pillar.

## 1. Environment setup

- Create `agri_sphere/mobile/.env` (or update Expo config) with:
  - `API_BASE_URL=http://<backend-host>:4000/api`
  - `EXPO_PUBLIC_API_BASE_URL` if you prefer compile-time access.
- Add a simple API client (`lib/api.ts`) that wraps `fetch`/`axios`, reads the token from SecureStore, and sets `Authorization: Bearer <token>`.

## 2. Authentication

Screens: `app/auth/login.tsx`, `app/auth/register.tsx`

- Wire `register` to `POST /api/auth/register` with payload `{ email, password, role, displayName }`.
- Wire `login` to `POST /api/auth/login`.
- Store the returned JWT via `expo-secure-store` and hydrate Zustand with `role`, `displayName`, etc.
- Add `useQuery('/auth/me')` on app launch to refresh the session and load the server profile.

## 3. Farmer experience

Screens: `(tabs)/index.tsx`, `(tabs)/advisory.tsx`, `(tabs)/dealers.tsx`

- Replace hard-coded fields in `use-app-store` with `GET /farmers/fields`.
- Implement field create/update forms that `POST`/`PATCH` to `/farmers/fields`.
- Advisory timeline fetches `/farmers/advisories` and stores locally for offline use.
- Dealer finder calls `/dealers/nearby?lat=...&lng=...` using Expo Location coordinates and displays the sorted list + contact actions.
- Orders tab consumes `GET /farmers/orders` and `POST /orders` for “Request inputs” actions.

## 4. Dealer workspace

Screens: `(tabs)/dealer-dashboard.tsx`, `(tabs)/dealers.tsx` (dealer mode), `(tabs)/settings.tsx`

- On login with role `DEALER`, fetch `/dealers/profile` to display shop info and prompt completion if empty.
- Inventory UI:
  - List -> `GET /dealers/products`
  - Create/edit -> `POST`/`PATCH /dealers/products/:id`
- Dashboard metrics -> `GET /dealers/dashboard`
- Orders queue -> `GET /dealers/orders`; status changes -> `PATCH /orders/:id/status`

## 5. Shared concerns

- Centralize React Query hooks per domain (e.g., `useFields`, `useDealerProducts`).
- Use interceptors to refresh token or redirect to login on `401`.
- Persist critical app state (role, token, last sync timestamps) in `use-app-store` + AsyncStorage, but treat server as source of truth.
- Update notification helpers to call future `/notifications` endpoints when implemented.

## 6. Future enhancements

- Disease detection: add upload screen that hits future `/diseases` endpoint (multer + cloud storage).
- Background sync: use Expo Task Manager to periodically refresh `/farmers/orders` and `/dealers/orders`.
- Multi-language advisories: pass `locale` query param to `/farmers/advisories`.

Wire these steps incrementally—start with authentication, then swap each feature’s data source to the backend to avoid breaking the UX all at once.


