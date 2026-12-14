# AGENTS.md — Project memory

Read this first. It records what this project is, why it exists, and how it is
set up, so any AI agent can continue work without re-discovering everything.
Update it whenever architecture, commands, or environment details change.

## What this project is

**Trash in Classroom** — a React Native mobile app for reporting and tracking
trash / litter in classrooms, aimed at students and teachers who want to keep
rooms clean and see progress over time.

- Repository: https://github.com/wasinsang/trash-in-classroom (public)
- Local path: `E:\openbotsetup`
- Remote: `origin` → the URL above; default branch `main`
- Owner: `wasinsang` (GitHub CLI active account: `wasinsang`; `wasinTU` also
  logged in but has read-only access)

## Current state

- Scaffolded with `@react-native-community/cli` — React Native **0.89.0**,
  TypeScript, bare workflow (no Expo).
- `App.tsx` is still the stock starter screen (`@react-native/new-app-screen`).
  No product features implemented yet.
- No navigation, state management, backend, or storage libraries added yet.
  Pick deliberately and document the choice here when you do.

## Commands

```bash
npm install        # deps
npm start          # Metro
npm run android    # build + run Android
npm run ios        # build + run iOS (macOS only)
npm run lint
npm test
```

Always run `npm run lint` and `npm test` after code changes.

## Environment facts (Windows)

- Node 22.14.0 (engine requires >= 22.11.0), npm 10.9.2.
- **PowerShell blocks `npm.ps1` / `npx.ps1`** (execution policy). Use
  `npm.cmd` / `npx.cmd` or wrap in `cmd /c "..."`.
- Android SDK: `C:\Users\wasin\AppData\Local\Android\Sdk`;
  `android/local.properties` already sets `sdk.dir`. `ANDROID_HOME` is unset,
  and `adb` is not on `PATH`.
- SDK has platform `android-34`; RN 0.89 expects `android-36` — install before
  attempting an Android build.
- JDK 21 is on `PATH`; JDK 17 is the safest choice for React Native.
- Git and GitHub CLI (`gh`) are installed and authenticated.

## Conventions

- TypeScript everywhere (`tsconfig.json` extends `@react-native/typescript-config`).
- ESLint config: `@react-native/eslint-config`; Prettier 2.8.8.
- Keep components in `src/` once more than a couple exist (create `src/` with
  `components/`, `screens/`, `hooks/`, `lib/`), and keep `App.tsx` thin.
- Tests live in `__tests__/` (Jest + `react-test-renderer`).

## Notes / gotchas

- `android/local.properties` is git-ignored on purpose (machine-specific path).
- Do not commit `node_modules/`, build outputs, keystores, or `Pods/`.
- The repo was empty except a placeholder `README.md` before scaffolding; the
  current `README.md` documents the app, while this file is the agent memory.

## Suggested next steps

1. Add navigation (React Navigation) and an `src/screens` split.
2. Implement "report trash" flow: photo capture + classroom/room picker.
3. Add local persistence (MMKV / SQLite) before any backend sync.
4. Add a classroom cleanliness scoreboard.
5. Wire CI (lint + test) via GitHub Actions.
