# Budgetit

Budgetit is a React Native budgeting application focused on making expense tracking easy to understand and comfortable to use.

## Product direction

- Primary experience: simple budgeting and expense entry.
- Core navigation: Home, Add, Settings.
- Visual direction: polished, calm, attractive, and easy to scan.
- Accessibility is a first-class requirement, especially for older users.
- Frontend copy rule: do not add or change user-facing text unless it has been explicitly approved first.

## Shared liquid interaction architecture

Budgetit's tactile identity is built on reusable motion primitives rather than individual animations. Preserve the existing purple/pink glass aesthetic and navigation bubble.

| Primitive | Responsibility |
| --- | --- |
| `MotionProvider` | App-wide reduced-motion preference |
| `LiquidPressable` | Jelly compression, touch highlights and spring recovery |
| `MotionOverlay` | Shared sheet, dialog and modal menu transitions |
| `feedback` | Centralized selection, light, success and error haptics |
| `src/theme/tokens/motion.ts` | Shared timing, deformation and spring profiles |

Use the `capsule` profile for primary actions and categories, `standard` for cards, `key` for numeric input and `subtle` for rows and small controls.

```tsx
import { LiquidPressable } from './src/ui/motion';

<LiquidPressable profile="capsule" onPress={handlePress}>
  {/* Existing button content */}
</LiquidPressable>
```

New UI must reuse these primitives, preserve resting geometry, respect reduced motion and avoid duplicate haptics. The custom navigation bubble retains its gesture behavior while sharing motion tokens. Menu and dialog profiles are reusable foundations; anchored menus require separate positioning. Optical refraction and swipe-to-dismiss drawers are not implemented by this layer.

Read [AGENTS.md](AGENTS.md) for mandatory development rules and [the design-system guide](src/theme/README.md) for implementation details.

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
- React Navigation (bottom tabs and native stack)
- react-native-safe-area-context
- react-native-screens
- React Native Reanimated and Worklets
- React Native Gesture Handler
- Expo Haptics, Linear Gradient and SQLite
- Convex (configuration retained for future sync)

## Project structure

```text
Budgetit/
├── AGENTS.md
├── App.tsx
├── index.ts
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── AddScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── components/expense/
│   ├── components/home/
│   ├── hooks/
│   ├── services/
│   ├── database/
│   ├── repositories/
│   ├── ui/motion/
│   │   ├── MotionProvider.tsx
│   │   ├── LiquidPressable.tsx
│   │   ├── MotionOverlay.tsx
│   │   ├── feedback.ts
│   │   └── index.ts
│   └── theme/
│       ├── theme.ts
│       └── tokens/motion.ts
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

The application intentionally contains no invented product copy. Existing approved navigation and expense-entry wording must be preserved.

Before adding headings, onboarding text, empty states, button labels, helper text, settings descriptions, financial terminology, alerts, or any other user-facing wording, confirm the copy first.

## Current scope

The current application includes:

1. Home dashboard with monthly totals, daily spending bars, category filters and recent expense details
2. Add expense form with amount keypad, category selection, date picker and notes
3. Settings screen shell
4. Bottom-tab navigation
5. Shared visual theme
6. Safe-area handling
7. Accessibility-oriented spacing, scaling, and touch targets
8. Shared liquid interaction architecture

The Add screen saves expenses locally through SQLite. Normal builds are local-only; the separately configured login-free Convex demo is described below.

## Home dashboard

Home reads the selected calendar month's expenses from SQLite using a parameterized date-range query. `src/services/spending.ts` owns integer-fils aggregation and date-range formatting; `useMonthlySpending` refreshes on repository mutations and screen focus. No fabricated data is shown. Month navigation, category filtering, recent transactions and a read-only expense details sheet use the shared motion layer. Daily bars and category proportions are rendered without additional chart dependencies. Editing/deleting transactions, budgets and cloud sync remain separate future work.

## Transaction management

Home → View all opens a native-stack history screen with calendar month, category, search and sort controls. SectionList virtualizes rows; swipe left to reveal an Edit action (disabled under reduced motion). Deletion always requires explicit confirmation. The details sheet exposes edit and confirmed delete actions. Editing reuses the Add form and updates the same SQLite ID. Undo restores the last deleted record with its original ID and timestamps while the originating screen remains mounted; it is not a persistent recycle bin. Repository invalidation refreshes Home and history. Native stack uses existing screens/safe-area dependencies; reduced motion disables screen transitions. No database schema changes.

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
6. Check rapid and canceled touches, disabled controls, keypad/calendar alignment and overlay dismissal via Done, backdrop and Android Back.
7. Enable reduced motion and verify that deformation and movement are disabled. Test tactile quality on a physical device.


## Faster Android development

Opening, updating, reopening, retargeting or marking a pull request ready for review triggers **Fast code checks** against the proposed integration, regardless of its base branch. Checks install dependencies, run TypeScript, run unit tests and run Expo Doctor. Pull requests do not build Android APKs.

Every push to `main` (including a PR merge) triggers **Android Release APK**. It first calls the same verification workflow on the pushed commit, then builds the standalone APK only if verification passes. Development APK builds remain manual. New pushes cancel superseded release runs; failed checks prevent artifact generation.

### Generate a standalone release APK

After a merge to main, open Actions → Android Release APK and select the run for the merged commit. Download the `Budgetit-release-apk` artifact (contains `Budgetit-release.apk`) after success. For an on-demand build, use Run workflow and choose the desired branch; the same checks apply. Release installation does not need a running development server. Artifacts are retained for 14 days; this workflow does not publish a tagged GitHub Release or deploy to an app store.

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

## UX refinement

Expense sheets use Gorhom Bottom Sheet v5.2.14 behind shared MotionSheet, with two snap points, drag expansion/collapse, pan dismissal and integrated scrolling, touch-position jelly response, static loading skeletons and same-month cached data while refresh runs (with updating label and transaction actions disabled until current). New expense drafts persist in the v2 SQLite migration, and successful Add saves clear the draft in the same transaction. Recent real expense amounts appear in the keypad. Edit forms remain independent. Database v2 is not readable by older builds; do not downgrade without a compatible migration or backup. The Gorhom dependency reuses installed Reanimated and Gesture Handler. Device test: drag/short-release/back/Done, rapid keypad and process restart, successful save then restart (no duplicate draft), month switching and add/edit/delete refresh, reduced motion.

### Keypad editing

The keypad owns a temporary amount session. Digits, backspace and presets do not mutate the underlying form or write SQLite on every tap. Done, Back, backdrop and pan dismissal all keep the final value, committing it once after the sheet closes. A process kill before closing can lose that temporary keypad input, while the last committed form draft remains recoverable. Date and detail drawers share the same sheet implementation. No schema changes in this refinement.

## Calendar and context menus

Tap the month label on Home or Transactions to explore a spending calendar with actual daily totals, relative intensity, month/year jump and a Today shortcut. Select a day and View day’s transactions for an exact-date filter; clear the day chip to return to the full month. The Add/Edit date picker shares CalendarGrid without spending overlays. Long-press an expense or tap its ellipsis to view details, edit, repeat (prefills today's date in a separate form; saves a new expense only on explicit Save) or delete (existing confirmation and undo). Menus use the existing shared motion layer. No schema or dependency changes beyond the prerequisite snap-sheet PR. Device checks: long-press versus tap, swipe versus menu, modal handoff, day filter, leap/month navigation, empty/error state, repeat preserving original and draft, deletion confirmation and undo, both themes and reduced motion.

## Login-free Convex demo synchronization

Normal builds keep their existing private SQLite database. The optional demo build uses a separate SQLite file keyed by deployment URL, a durable outbox, a single fixed Convex workspace, and reactive invalidation via the revision query. Add/edit/delete/undo update SQLite and queue an operation atomically; all local and reconciliation writes are serialized; the worker retries after connection failures and applies versioned remote records without re-uploading them. Conflicting operations stay locally queued and block only that record; conflict resolution UI is deferred. Never treat missing paginated records as deletes. Legacy cloud functions remain disabled.

**This mode has no access control. Anyone who knows the enabled endpoint can read or change its shared demo expenses. Use synthetic data only, on an isolated test deployment. Do not use the existing production deployment.**

### Enable and test (not deployed by this PR)

1. Create/select an isolated Convex development deployment with no private records. Run `npx convex dev` and set the server environment variable `BUDGETIT_ENABLE_UNAUTHENTICATED_DEMO=1` on that development deployment. Do not set it on production.
2. Set `EXPO_PUBLIC_CONVEX_URL` to that isolated deployment URL and `EXPO_PUBLIC_BUDGETIT_DEMO_SYNC=1` in your local build environment. Both are required for the demo client. Rebuild the app on both devices using the same URL. For local Android Gradle builds set NODE_ENV=production and both Expo variables during bundling. Standard CI builds remain offline-only unless repository Actions variables `BUDGETIT_DEMO_SYNC=1` and `BUDGETIT_DEMO_CONVEX_URL=<isolated URL>` are explicitly configured.
3. Test add/edit/delete/undo across two devices, airplane mode/reconnect, process death with pending writes, simultaneous edits, conflict preservation, retries and disabled-server behavior. The test cache does not import any existing budgetit.db records. Turn demo mode off and rebuild to return to the original local database.

The revision subscription uses Convex's WebSocket client, with paginated snapshot reconciliation. Snapshot absence never removes local records; tombstones do. A pending conflict is retained until a future recovery UI is implemented; diagnostics log no expense content. Background/killed app synchronization is not implemented: it resumes when the app runs again. No cloud deployment or data upload has been performed by this PR.

## Startup experience

A themed in-app loading screen waits for local database initialization, the Ionicons font and (on the first cloud-enabled launch only) the first complete cloud snapshot. A durable bootstrap marker is written after all snapshot pages have been merged. After five seconds of cloud waiting the app opens with local data and a pending-sync label; background reconciliation continues. Subsequent starts with a completed snapshot open from cache without waiting for the network. The native OS launch screen and launcher icon are unchanged. Test fresh install online/offline, genuinely empty cloud, multi-page snapshot, app restart with cached data, reconnect, light/dark and reduced motion.

## Custom expense categories

Add category replaces the default Other tile. Enter a name (up to 32 characters); its normalized label is selected in the form and becomes reusable after saving an expense. Choices are discovered from existing expense history, so saved custom categories sync with expenses, not through a separate registry. Categories without any saved expenses are not guaranteed to remain available after deleting the last expense or changing an unsaved draft. Other remains readable/selectable when used historically. Custom categories use a stable accent from the existing palette and a tag icon. SQLite v3 replaces the fixed category CHECK constraint while preserving expenses, timestamps, drafts and sync tables. Older builds cannot read v3 or reliably handle custom categories; deploy the broadened Convex schema with `npx convex dev --once` from the updated branch before installing the updated APK on all paired devices. Do not downgrade without a backup.

Native Android is intentionally tracked for local Gradle builds; CI prebuilds from Expo config. Expo Doctor's appConfigFieldsNotSyncedCheck is explicitly disabled for this mixed workflow only; all other checks remain enabled. When changing native configuration, update the tracked native source as well as Expo config.

## Category management and transaction titles (v4)

The Manage action beside Category and the Categories row in Settings open the same keyboard-aware sheet. Add a named category without saving an expense, remove any active category with confirmation, or re-add it later. Existing transactions, totals and history filters remain unchanged. Preferences have durable local pending operations, idempotent cloud receipts and per-name versions; simultaneous preference changes use last committed change, while expense conflicts retain their existing behavior.

Transaction title is optional (80 characters); visible in history, details, contextual menus and search, and copied by Repeat. Existing records use category fallback. SQLite v4 adds title columns and a category preference table without rewriting historical expenses or queued operations. The existing expense fingerprint format remains unchanged for legacy operations without titles. Deploy the updated Convex schema/functions once using `npx convex dev --once`, then update all devices. No credentials or production changes.

## Progressive expense entry and merchants (v6)

Add starts with one prominent amount and an embedded keypad. Continue reveals a searchable merchant list; selecting or creating a merchant advances to category selection, suggesting its last-used active category. Completed amount and merchant summaries remain editable. Date defaults to today; optional note and Save appear on the final stage, with no extra review page. Android Back returns to the previous stage; drafts retain all values. Merchant is optional for unnamed expenses. The global catalogue is saved in SQLite `merchants` and Convex `expenseNames` (legacy category field optional); titles on expenses remain immutable snapshots unless edited. SQLite v6 consolidates previous category-scoped v5 entries without dropping names. Merchant creation retries are idempotent and synced even before an expense is saved; existing history supplies category suggestions. Category removal never deletes expenses. Update the development Convex backend once before installing the new APK. No new dependencies.

Responsive entry uses measured viewport bounds and theme component tokens, a persistent Amount / Merchant / Category progress header, larger responsive keypad, consolidated receipt summary and flexible vertical grouping. No data schema or Convex changes. Test small/tall/landscape screens, large fonts, keyboard, many categories, backtracking, and safe-area placement.

Entry polish keeps prior progress while editing, groups optional details, preserves uniform category widths, exposes Skip next to merchant search and hides the custom navigation bar while typing. Verify physical keyboard show/hide and focus on Android/iOS, accessibility fonts and stage backtracking. No schema changes.

Glass depth refinement: shared light/dark material tokens, softer expense-screen ambient gradients, opaque raised keypad/category/merchant/summary/detail surfaces and clearer floating navigation separation. Existing responsive steps, draft persistence, cloud sync and jelly interactions remain unchanged. No dependency or schema changes.

The material depth follow-up reduces resting glare, adds a soft backdrop scrim and longer ambient fades, and separates control/panel/action/navigation elevation through shared tokens. No functional or database changes.

Budgetit includes a custom launcher icon for Expo and tracked native Android builds, including adaptive masks and Android 13+ themed icons. Existing app package ID and data remain unchanged. No extra setup or backend deployment is needed; rebuild and install the APK to see it.

Root tabs now support adjacent left/right swipes alongside the floating tab bar. The launcher and startup screen share the stacked-cash brand mark; adaptive/themed system icons use matching geometry. No dependency or backend changes.
