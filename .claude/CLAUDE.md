# PawSenior - Claude Instructions

## Overview

Senior pet health tracker mobile app. Expo 55 + React Native 0.83 + TypeScript.
Maubaron method: 2-week build → TikTok 100K view test → pivot or scale.

## Tech Stack

- **Framework**: Expo 55 + React Native 0.83
- **Language**: TypeScript 5.9 (strict)
- **Routing**: Expo Router 55 (file-based, typed routes)
- **Local DB**: expo-sqlite (WAL mode, FK ON)
- **Notifications**: expo-notifications (local only)
- **Charts**: react-native-gifted-charts + react-native-svg
- **Payments**: RevenueCat (react-native-purchases)
- **Validation**: zod
- **Dates**: date-fns

## Project Structure

```
app/                    # Expo Router screens
  (tabs)/               # Tab navigation (Home, Meds, Health, Timeline, Settings)
  pet/                  # Pet CRUD screens
  med/                  # Medication screens
  vet/                  # Vet visit screens
  paywall.tsx           # RevenueCat paywall
src/
  db/database.ts        # SQLite init (WAL + FK)
  db/schema.ts          # Migration-based schema (5 tables)
  db/repositories/      # Repository pattern (petRepo, medRepo, etc.)
  components/           # Domain-organized UI components
  hooks/                # Custom React hooks
  services/             # Business logic (notifications, export, subscription)
  types/index.ts        # All domain types
  constants/            # colors.ts, config.ts
```

## Database

5 tables: pets, medications, dose_logs, health_checks, vet_visits.
UUID primary keys (future cloud sync). Migration-based schema versioning.

## Conventions

- Repository Pattern for all DB access (`src/db/repositories/`)
- Colors from `src/constants/colors.ts` (warm amber theme)
- No dark mode in MVP (light only, `userInterfaceStyle: "light"`)
- All forms use controlled inputs with useState
- Navigation: `expo-router` Link + router.back()
- JSON arrays stored as TEXT in SQLite, parsed in repos

## Key Patterns

- `useFocusEffect` for data loading on screen focus
- `generateId()` for UUID v4 primary keys
- `getDatabase()` singleton with lazy init
- "Same as yesterday" button for health checks (copy previous day's values)

## Don'ts

- No server/backend — local-only MVP
- No dark mode — design for light only
- No monthly subscription option — annual ($29.99) + lifetime ($79.99) only
- No cloud sync in v1 — local SQLite only
- Don't hold data hostage — export always free
