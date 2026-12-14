# Trash in Classroom

A React Native mobile app for tracking and reporting trash / litter in classrooms,
so students and teachers can keep rooms clean and see the impact of their clean-up
habits.

> This repository was bootstrapped with the React Native Community CLI
> (`@react-native-community/cli`), React Native 0.89.0.

## Status

Early scaffold — the default React Native starter screen is still in `App.tsx`.
Feature work (reporting, photos, leaderboard, etc.) has not started yet.

## Tech stack

| Item | Version / note |
| --- | --- |
| React Native | 0.89.0 (bare, TypeScript) |
| React | 19.3.0 |
| Node.js | >= 22.11.0 (tested with 22.14.0) |
| JDK | 17 recommended (21 may work with the bundled Gradle) |
| Package manager | npm (`package-lock.json`) |
| Platforms | Android (`android/`), iOS (`ios/`) |

## Getting started

```bash
npm install          # install JS dependencies
npm start            # start Metro bundler
npm run android      # build & run on Android device/emulator
npm run ios          # build & run on iOS (macOS only)
npm run lint         # ESLint
npm test             # Jest
```

### Android environment notes (this machine)

- Android SDK is installed at `C:\Users\wasin\AppData\Local\Android\Sdk`.
  `android/local.properties` already points Gradle at it.
- `ANDROID_HOME` is **not** set globally; add it if you use other tooling:
  `setx ANDROID_HOME "%LOCALAPPDATA%\Android\Sdk"`.
- Installed SDK platforms: `android-34`. React Native 0.89 needs `android-36`;
  install it with:
  `"%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat" "platforms;android-36" "build-tools;36.0.0"`
- `adb` is not on `PATH`; use `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`.

### PowerShell gotcha

`npm.ps1` / `npx.ps1` are blocked by the machine's execution policy. Use
`npm.cmd` / `npx.cmd`, or run commands through `cmd /c`, e.g.
`cmd /c "npm run android"`.

## Project structure

```
android/          Android native project (Gradle)
ios/              iOS native project (Xcode / CocoaPods)
__tests__/        Jest tests
App.tsx           Root React component
index.js          App registration entry point
app.json          App name / display name
AGENTS.md         Project memory for AI coding agents
```

## Roadmap ideas

- Report a trash spot with photo + location (camera / image picker)
- Classroom cleanliness scoreboard & history
- Clean-up event scheduling and reminders
- Offline-first storage, then sync

See `AGENTS.md` for the project memory that AI agents should read before
changing code.

## Repository

<https://github.com/wasinsang/trash-in-classroom> (remote `origin`, branch `main`).
