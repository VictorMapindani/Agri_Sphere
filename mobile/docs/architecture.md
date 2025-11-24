# AgriSphere Mobile Architecture

## Vision
AgriSphere is a smart farming companion for Zimbabwean potato farmers. The app unifies geolocation-based agro-dealer discovery, crop stage advisories, and AI-powered disease diagnostics. This document maps product goals to technical delivery inside the Expo Router stack.

## Feature Pillars

### 1. Dealer Locator
- Capture farmer GPS (Expo Location).
- Haversine-based distance ranking for agro-input dealers supplied by backend API.
- Map preview (Mapbox / Expo Maps) plus list view with contact shortcuts.

### 2. Crop Advisory Timeline
- Potato growth calendar (pre-planting → harvest) modeled as JSON config.
- Event-driven notifications via Expo Notifications + background tasks.
- Localizable copy (English, Shona, Ndebele) with offline fallback.

### 3. Disease Detection
- Leaf image capture/upload (Expo Camera & ImagePicker).
- On-device inference via TensorFlow Lite or remote CNN endpoint.
- Rule-based recommendations combining agronomist playbooks + dealer CTA.

### 4. Farmer & Dealer Workspaces
- Farmer hub: stage tracking, alerts, multi-field management (location + stage selection), product search (dealer + price + location) with inline dealer ratings, and quick actions (scan leaf, directions).
- Dealer hub: inventory summary (SKUs, units, sold, pending orders), product catalogue with pricing + quantity controls, location management (lat/lng), orders pipeline, inbound farmer leads, and after-transaction farmer ratings.
- Role chosen at onboarding; stored with Zustand + AsyncStorage for persistence.

### 5. Settings & Personalization
- Theme preference (system/light/dark) overriding OS appearance.
- Stage notification toggle bridged to Expo Notifications schedule helper.
- Profile editing + role-aware ratings (farmer ↔︎ dealer feedback); logout / role switch returns to onboarding wizard.

## App Structure (Expo Router)
```
app/
├── (tabs)/
│   ├── index.tsx              # Farmer dashboard
│   ├── dealer-dashboard.tsx   # Agro-dealer dashboard
│   ├── dealers.tsx            # Nearby agro-dealers (finder + directions)
│   ├── advisory.tsx           # Crop stage timeline + notifications
│   ├── disease.tsx            # Leaf scanner & history
│   ├── settings.tsx           # Profile + theme + alerts
│   └── _layout.tsx            # Bottom tabs + theming
├── auth/
│   ├── login.tsx
│   └── register.tsx
└── modal.tsx              # Global announcements / alerts
```

## State & Services
- **Global state:** `store/use-app-store.ts` (Zustand + AsyncStorage) for role, theme preference, profile name, notification state, farmer fields, dealer inventory, and saved coordinates.
- **Notifications:** `utils/notifications.ts` centralizes permission requests + scheduling per crop stage.
- **Data fetching (future):** React Query + typed API client for dealers/advisory/diseases.
- **Domain mappers:** Convert API DTOs to view models (distance formatting, stage labels).

## Roadmap (Phase 1)
1. ✅ Scaffold Expo project, dual dashboards, onboarding + settings.
2. ✅ Wire advisory stage data + local notification scheduling.
3. Integrate Expo Location & dummy dealer dataset.
4. Add advisory timeline JSON + progress tracker.
5. Wire photo capture & mock disease response.
6. Connect to backend endpoints when available (see `docs/backend-integration.md` for live API wiring steps).

This living document should evolve alongside backlog grooming and sprint planning.

