# Budgetit

Budgetit is a React Native budgeting application focused on making expense tracking easy to understand and comfortable to use.

## Product direction

- Primary experience: simple budgeting and expense entry.
- Core navigation: Home, Add, Settings.
- Visual direction: polished, calm, attractive, and easy to scan.
- Accessibility is a first-class requirement, especially for older users.
- Frontend copy rule: do not add or change user-facing text unless it has been explicitly approved first.

## Accessibility baseline

The UI foundation is designed around:

- large, readable typography and system font scaling
- minimum comfortable touch targets
- high-contrast theme tokens
- safe-area aware layouts
- clear navigation states
- reduced visual clutter
- semantic accessibility roles and labels
- support for light/dark system appearance at the theme level

## Tech stack

- React Native
- Expo SDK 57
- TypeScript
- React Navigation
- react-native-safe-area-context
- react-native-screens

## Project structure

```text
Budgetit/
├── App.tsx
├── index.ts
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── AddScreen.tsx
│   │   └── SettingsScreen.tsx
│   └── theme/
│       └── theme.ts
├── app.json
├── package.json
└── tsconfig.json
```

## Getting started

Requirements:

- Node.js 22.13+ recommended for Expo SDK 57
- npm
- Android Studio / Android device, or Xcode on macOS for iOS

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
```

Run Android:

```bash
npm run android
```

Run iOS:

```bash
npm run ios
```

Type-check the project:

```bash
npm run typecheck
```

## Frontend copy policy

The application intentionally contains no invented product copy. The only visible navigation text currently used is the explicitly requested screen naming: Home, Add, and Settings.

Before adding headings, onboarding text, empty states, button labels, helper text, settings descriptions, financial terminology, alerts, or any other user-facing wording, confirm the copy first.

## Current scope

The initial scaffold includes:

1. Home screen shell
2. Add screen shell
3. Settings screen shell
4. Bottom-tab navigation
5. Shared visual theme
6. Safe-area handling
7. Accessibility-oriented spacing, scaling, and touch targets

The Add screen saves expenses locally through SQLite. Authentication and cloud expense access are disabled; the Convex configuration and schema are retained for future synchronization.

## Local expense storage

- `src/database/`: schema, migrations and a lazily initialized SQLite connection.
- `src/repositories/expenseRepository.ts`: validated, parameterized create/read/update/delete operations.
- Amounts are stored as integer fils, with AED as the initial single currency; UUIDs provide stable record identifiers for future sync.
- Records survive app restarts. Uninstalling or clearing app data may remove them; cloud backup and database encryption are not implemented.
- Android and iOS are the target platforms for this change. Browser SQLite support requires additional web configuration and is not validated.

### Device smoke test

1. Open Add in airplane mode, enter AED 25.50, select a category and save.
2. Confirm the saved total and note. Try a rapid double tap; only one record should be written.
3. Force-stop and reopen the app, return to Add and verify the record persists.
4. Try a zero amount, more than two decimal places, and an invalid date. Verify rejection without saving.
5. Verify Home → Add → Settings navigation and light/dark themes.


## Faster Android development

Normal pushes and pull requests run **Fast code checks** (npm install, TypeScript and Expo Doctor). They no longer automatically compile a full Android APK. The existing Android Release APK workflow is now manual.

### Generate a standalone release APK

On GitHub, open Actions → Android Release APK → Run workflow. Choose the desired branch (normally main). Download the Budgetit-release-apk artifact once the workflow succeeds. Release installation does not need a running development server.

### Fast Refresh on a phone

1. On GitHub, open Actions → Android Development APK → Run workflow, normally on main.
2. Download and unzip the Budgetit-development-apk artifact; install Budgetit-dev.apk on the Android device.
3. On a computer with Node.js 22.13+ and a clone of the matching branch, run:
   ```sh
   npm install
   npx expo install expo-dev-client
   BUDGETIT_DEV_BUILD=1 npx expo start --dev-client
   ```
   On Windows PowerShell, set `$env:BUDGETIT_DEV_BUILD = "1"` before running `npx expo start --dev-client`.
4. Open Budgetit Dev on the phone and connect to the Metro server by scanning its QR code. Use the same network, or add `--tunnel` if LAN access is unavailable.
5. Edit TypeScript/JavaScript and save to see changes through Fast Refresh. Pull newer commits into the local checkout when working through GitHub.

The development app has a separate Android package ID and SQLite database, so it does not replace the release app. A new development APK is required for native dependency, SDK or native configuration changes. Debug signing keys may differ on fresh runners; if an update cannot be installed, uninstall only Budgetit Dev (its local test data will be lost), not the release app. Fast Refresh needs a running Metro server; a GitHub push alone does not update an installed APK.

### Caching and verification

npm download caching is keyed using package.json because no lockfile is tracked. Both Android builds use setup-gradle and explicitly enable Gradle's build cache. The first build may still be slow, and cache misses or native changes can require full compilation. Fast checks do not prove that Android compiles or that SQLite works on a physical device; run a release build and device smoke test before distributing native changes.

## Liquid glass UI — device verification

The redesigned Add screen uses SDK-compatible expo-blur, Reanimated and Gesture Handler. After pulling the UI change, install dependencies before rebuilding the native APK. Android 12 and later use native backdrop blur; older Android uses a translucent fallback. Press effects are an animated glass approximation, not Apple's native optical refraction.

- Test light and dark appearances and high system font sizes.
- Enter 25.50, try duplicate decimals, backspace, a trailing decimal, and the maximum permitted amount. Save twice quickly and confirm only one record was written.
- Open amount and date drawers repeatedly; use Done, system Back, tap outside and swipe down from the handle. Verify date selection closes the drawer, notes expand without clipping and keyboard does not cover the form.
- Enable reduced motion; repeat the drawer and button tests. Verify offline expense persistence after restarting.
- Check navigation, save button placement, blur rendering and animation smoothness on a physical Android device.
