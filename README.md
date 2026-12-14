# Trash in Classroom

React Native app for monitoring classroom trash bins: sign in, watch fill
levels, get alerted when a bin passes **80 %**, and see who is responsible for
each bin.

> There is no smart-bin hardware yet. A separate mock API
> ([`trash-in-classroom-api`](https://github.com/wasinsang/trash-in-classroom-api))
> simulates the sensors; this app consumes it like a real backend.

## Features

| Feature | Where |
| --- | --- |
| Username/password sign in, persisted session | `src/screens/LoginScreen.tsx`, `src/auth/AuthContext.tsx` |
| Profile settings: avatar upload, name, email, phone, class/unit | `src/screens/AccountScreen.tsx` |
| Trash status per bin: empty → % of capacity → full | `src/screens/DashboardScreen.tsx`, `src/screens/TrashDetailScreen.tsx` |
| Alert to admins when a bin reaches 80 % (in-app inbox + device notification) | `src/monitoring.tsx`, `src/notifications.ts`, `src/screens/NotificationsScreen.tsx` |
| Role gating — admin only | `App.tsx`, `src/screens/AccessDeniedScreen.tsx` |
| Dashboard with all bins, location and PIC | `src/screens/DashboardScreen.tsx` |

Status thresholds match the API: `empty` ≤ 5 %, `ok` < 80 %, `almost_full`
80 – 94.9 %, `full` ≥ 95 %.

## Architecture

```
┌──────────────────────────┐      REST + JWT      ┌───────────────────────────┐
│  React Native app        │ ───────────────────► │  trash-in-classroom-api   │
│  (this repo, RN 0.89)    │ ◄─────────────────── │  Express + JSON storage   │
│  polling every 15 s      │                      │  simulated fill levels    │
└──────────────────────────┘                      └───────────────────────────┘
```

- `MonitoringProvider` polls `/api/trash/dashboard` + `/api/notifications`
  every 15 s and when the app returns to the foreground.
- New unread alerts are shown as local notifications via Notifee. This stands
  in for push notifications until a real backend exists.
- Admin role is enforced in the app (`App.tsx` gate) and by the API (`403`).

## Quick start

**1. Start the mock API**

```bash
cd ../trash-in-classroom-api   # or clone it
npm install
npm start                      # http://localhost:4000
```

`npm run smoke` in that repo runs an end-to-end check.

**2. Run the app**

```bash
npm install
npm start                      # Metro
npm run android                # or: npm run ios (macOS)
```

**Demo accounts**

| username | password | role |
| --- | --- | --- |
| `admin` | `admin123` | admin (full app) |
| `teacher` | `teacher123` | teacher (shows the admin-only gate) |

**Demo tip:** open Account → "Advance sensors +15%" a couple of times, then
wait for the 15 s poll (or pull to refresh) to see the 80 % alert arrive in the
Alerts tab and as a device notification.

## Connecting to the API

The base URL lives in `src/config.ts`:

- Android emulator: `http://10.0.2.2:4000` (default)
- iOS simulator: `http://localhost:4000` (default)
- Physical device: set `LAN_IP` in `src/config.ts` to the LAN IP printed by the
  API on startup, e.g. `const LAN_IP = '192.168.1.20';`

## Project layout

```
src/
  api.ts                 typed REST client
  auth/AuthContext.tsx   login, session persistence (AsyncStorage)
  monitoring.tsx         polling, alert detection, admin actions
  notifications.ts       Notifee local notifications
  components/            Avatar, Button, Field, FillBar, StatusPill, EmptyState
  screens/               Login, Dashboard, TrashDetail, Notifications, Account, AccessDenied
  navigation/            bottom tabs + native stack
  theme.ts, utils.ts, types.ts, config.ts
App.tsx                  providers + auth/role gate
AGENTS.md                project memory for AI agents
```

## Quality checks

```bash
npx tsc --noEmit     # types
npm run lint         # ESLint
npm test             # Jest
```

## Android environment notes (this machine)

- Android SDK: `C:\Users\wasin\AppData\Local\Android\Sdk`;
  `android/local.properties` already points Gradle at it.
- Only platform `android-34` is installed — RN 0.89 needs `android-36`:
  `"%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat" "platforms;android-36" "build-tools;36.0.0"`
- `adb` is not on `PATH`; use
  `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`.
- PowerShell blocks `npm.ps1` / `npx.ps1`; use `cmd /c "npm …"` or `npm.cmd`.
- JDK 21 is installed; JDK 17 is the safer choice for React Native tooling.

## Repositories

- App: <https://github.com/wasinsang/trash-in-classroom>
- Mock API: <https://github.com/wasinsang/trash-in-classroom-api>

See `AGENTS.md` for the deeper project memory.
