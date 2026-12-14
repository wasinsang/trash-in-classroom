# AGENTS.md — Project memory

Read this first. It records what this app is, why it exists, how it is wired,
and what is still missing, so any AI agent can continue without rediscovering
everything. Update it whenever behaviour, structure, or environment changes.

## What this project is

**Trash in Classroom** — a React Native app for school admins to monitor
classroom trash bins: live fill level (empty → % → full), location, person in
charge (PIC), and 80 %-full alerts.

- App repo: https://github.com/wasinsang/trash-in-classroom
- Local: `E:\openbotsetup` (branch `main`, remote `origin`)
- Mock API repo: https://github.com/wasinsang/trash-in-classroom-api
  (local: `E:\trash-in-classroom-api`)
- GitHub CLI active account: `wasinsang`

There is **no smart-bin hardware**. The companion API simulates fill levels;
the app must keep talking to it through the documented REST contract so real
hardware can replace the simulator later.

## Stack

React Native **0.89.0** (bare CLI, TypeScript), React 19.3, Node ≥ 22.11.
Libraries chosen deliberately:

| Library | Why |
| --- | --- |
| `@react-navigation/native` + native-stack + bottom-tabs | standard navigation, no Expo |
| `react-native-screens`, `react-native-safe-area-context` | navigation requirements |
| `@react-native-async-storage/async-storage` | persist JWT session |
| `react-native-image-picker` | profile picture upload |
| `@notifee/react-native` | local device notifications for 80 % alerts |

No Redux/Zustand: two React contexts are enough (`AuthProvider`,
`MonitoringProvider`). Do not add a state library without a concrete reason.

## Data flow

1. `AuthProvider` (`src/auth/AuthContext.tsx`): login → JWT + user cached under
   AsyncStorage key `tic.session.v1`; revalidates via `/api/auth/me`, drops the
   session on 401.
2. `App.tsx` gates: splash → `LoginScreen` → if `user.role !== 'admin'` show
   `AccessDeniedScreen` → else `MonitoringProvider` + `AppNavigator`.
3. `MonitoringProvider` (`src/monitoring.tsx`): fetches
   `/api/trash/dashboard` and `/api/notifications` in parallel every 15 s and
   on `AppState` → active. Tracks `seenIds` in a ref and calls
   `showTrashAlert()` only for **new unread** alerts (first load is baseline,
   no notification spam).
4. Admin actions (`markRead`, `markAllRead`, `emptyBin`, `advanceSensors`,
   `resetMock`) hit the API then refresh state.

## API contract (consumed, not implemented here)

Base URL in `src/config.ts` (`API_BASE_URL`): Android emulator `10.0.2.2:4000`,
iOS `localhost:4000`, physical device via `LAN_IP` constant.

- `POST /api/auth/login`, `GET /api/auth/me`
- `PATCH /api/me`, `POST /api/me/avatar` (multipart field `avatar`)
- `GET /api/trash/dashboard` → `{ bins, stats }`
- `GET /api/trash/:id`, `POST /api/trash/:id/empty`
- `GET /api/notifications` → `{ notifications, unreadCount }`
- `POST /api/notifications/:id/read`, `/read-all`
- `POST /api/simulate/tick` `{ amount }`, `POST /api/simulate/reset`

Status thresholds (duplicated in `src/config.ts` and the API): empty ≤ 5,
ok < 80, almost_full 80–94.9, full ≥ 95. Warning = 80 %.

Demo users: `admin/admin123` (admin), `teacher/teacher123` (blocked by the
role gate). Avatar URLs come back as `/uploads/<file>`; always pass them
through `resolveAssetUrl()` before rendering.

## Layout

```
App.tsx                  providers + splash/login/role gate/navigator
src/api.ts               fetch wrapper, ApiError, endpoints, resolveAssetUrl
src/auth/AuthContext.tsx session + profile
src/monitoring.tsx       polling store + alert detection + admin actions
src/notifications.ts     Notifee channel/permission + showTrashAlert
src/components/          Avatar, Button, Field, FillBar, StatusPill, EmptyState
src/screens/             Login, Dashboard, TrashDetail, Notifications, Account, AccessDenied
src/navigation/          TabParamList/RootStackParamList + navigator + theme
src/theme.ts             colors, spacing, radii, statusPalette()
src/utils.ts             statusForFill, formatPercent, formatRelativeTime, initials
src/types.ts             User, TrashBin, DashboardStats, AlertNotification
__tests__/utils.test.ts  unit tests for the pure helpers
```

## Commands / checks

```bash
npm start            # Metro
npm run android      # needs android-36 SDK + JDK 17/21
npm run lint
npm test
npx tsc --noEmit
```

Always run `npx tsc --noEmit`, `npm run lint`, `npm test` before committing.
`npx react-native bundle --platform android --dev false ...` is a useful smoke
test when no device is available.

## Gotchas

- **PowerShell execution policy blocks `npm.ps1`/`npx.ps1`.** Use
  `cmd /c "npm …"` or `npm.cmd`/`npx.cmd`.
- Android toolchain is installed: platform 36, build-tools 36.0.0, NDK
  28.2.13676358, CMake 3.22.1, AVD `TrashTest` (Android 15). RN 0.89's
  template asks for SDK 37 (canary only), so `android/build.gradle` pins
  compile/target SDK and build-tools to 36, and pins `kspVersion = "2.3.15"`
  for AsyncStorage under Kotlin 2.3.21.
- Debug builds set `usesCleartextTraffic=true` via a manifest placeholder in
  `android/app/build.gradle` so the app can call the plain-HTTP mock API.
- `POST_NOTIFICATIONS` is declared in `AndroidManifest.xml`; Notifee posts
  through the `trash-alerts` channel. Verified on the emulator: alerts appear
  in the shade (Android auto-groups them when several arrive at once).
- iOS needs `NSPhotoLibraryUsageDescription` for the picker (added).
- Notifications are only delivered while the app process is alive (local
  notifications triggered by polling), not true push.
- `tabBarStyle` must not hard-code `height`; leave it to React Navigation so
  the bar clears the gesture inset.
- `tabBarIcon` needs the `react/no-unstable-nested-components` disable comment
  — it is a navigation render prop, not a component definition.

## Verified on emulator (Android 15)

Full walkthrough, all confirmed by screenshot on `TrashTest`:

1. Login (demo admin) → dashboard with 6 bins/PIC/location.
2. Alerts inbox → device notifications at 85 % in the Android shade.
3. Bin detail → "Mark as emptied" flow.
4. Account → profile details edit.
5. Account → avatar tap → Android photo picker → `POST /api/me/avatar` →
   new picture rendered + "Profile picture updated".
6. Sign out → login as `teacher` → **"Admin access only"** gate; the same
   token gets `403` from `/api/trash/dashboard` and `/api/simulate/tick`.

`installDebug` builds in ~9 min from clean, ~1 min incremental. If the app
shows "Unable to load script", run `adb reverse tcp:8081 tcp:8081` then
relaunch.

### Shutting everything down

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" emu kill   # emulator
# Ctrl-C the Metro terminal and the mock-API terminal
```

## Current status

All six requested features are implemented: login, profile/avatar, bin status,
80 % alerts (inbox + device notification), admin-only role gate, dashboard with
location and PIC. No real hardware, no push service, no offline cache, no
i18n. Bin "acknowledge/resolve" is only exposed through the empty action.

## Next steps

1. Real push (FCM/APNs) once a backend exists; keep the alert payload shape.
2. Offline cache (MMKV/SQLite) so the dashboard survives network loss.
3. Bin management CRUD + PIC assignment from the app (API only reads seeds).
4. Filter/sort dashboard by building/status; search by code.
5. E2E tests (Detox/Maestro) and CI (lint + test + typecheck on PR).
