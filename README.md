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

The Add screen saves expenses locally through SQLite. Authentication and cloud expense access are disabled; the Convex configuration and schema are retained for future synchronization.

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

## Convex phase 1 — secure data foundation

The existing local SQLite repository and UI remain the only active expense source. `convex/expenses.ts` continues to fail closed. A separate `expenseRecords` table and `expenseOperations` receipt table support the new `expenseSync` API without changing the legacy table. `shared/expense.ts` centralizes the existing amount/date/category validation (including draft dates and Convex category values), and `shared/cloudExpense.ts` defines the versioned transport contract. `src/convex/expenseApi.ts` derives typed references from backend functions. Use Convex's native `usePaginatedQuery` when authenticated synchronization is activated; there are no speculative subscription wrappers.

- Ownership is always derived from `ctx.auth.getUserIdentity().tokenIdentifier` (issuer-scoped); unauthenticated access fails.
- `listByDate`, `get`, and `snapshot` are owner-scoped. Queries are indexed; paginated calls accept 1–100 records per requested page, with server-owned 1,000-row and 1 MB read limits. Reactive pagination can split pages as data changes. Snapshot includes content-free tombstones; it is not an incremental change feed.
- `apply` is a transactional create/update/delete/restore protocol: expected version 0 creates; subsequent operations require the exact current version. Operation UUID receipts make successful retries idempotent; reusing an acknowledged operation UUID for a different canonical payload fails. Conflicting operations are not acknowledged or recorded; a resolved conflict must use a fresh operation UUID. A stale write returns a conflict with the current owner-scoped record. Receipts retain a SHA-256 payload fingerprint, not raw notes. Tombstones retain identity/version and timestamps only. Retention and reconciliation protocol are deliberately deferred.

### Activation checklist (not yet performed)

1. Provision an isolated development deployment and a trusted OIDC provider. Configure `BUDGETIT_AUTH_ISSUER` and `BUDGETIT_AUTH_AUDIENCE` on that deployment (not Expo public variables); deployment evaluation fails when either is missing or the issuer is not a valid HTTPS URL, avoiding accidental removal of existing providers. Select a provider and confirm its token issuer/audience before deploying. Do not overwrite the existing deployment's auth settings without inspection.
2. Run `npx convex dev` against the isolated development deployment; verify generated schema and real backend tests with two distinct identities, unauthenticated calls, concurrent edits, retries, delete/restore, pagination and subscriptions. Never run production deploy as part of an app APK build.
3. Integrate optional authenticated sign-in, per-account SQLite separation, durable outbox and safe explicit import from local data; wire subscriptions only after reconciliation and sign-out isolation tests. The current Expo provider is not authenticated and no UI calls the new API.

No cloud deployment, migration, SQLite schema change, or automatic upload is performed by phase 1. Local use remains account-free. Pure validation/transition and in-memory handler tests share one TypeScript test loader and run in existing CI; deployed auth, transactional behavior, real pagination cursors and WebSocket subscriptions need separate integration verification. Never reconcile a partial paginated snapshot as a complete account or share mounted subscription state across account switches.
