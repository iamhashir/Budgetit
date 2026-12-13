# Budgetit — Agent instructions

These rules apply to all development in this repository. Read them before changing UI. Also read `src/theme/README.md` and inspect existing components before implementation.

## Preserve the product identity

- Preserve the existing purple/pink palette, light/dark themes, glass surfaces, navigation bubble, typography and layout unless the user explicitly approves a redesign.
- Do not replace existing UI or introduce new copy, dependencies or unrelated architectural changes without approval.
- Keep persistence, SQLite, Convex and business logic separate from presentation and motion.

## Mandatory shared interaction architecture

- Import reusable interactions from `src/ui/motion`. Do not create independent button animations, haptic implementations or overlay transitions.
- Use `LiquidPressable` for actionable controls: `capsule` for primary actions and category selections, `standard` for cards, `key` for keypad input, `subtle` for rows, icons and small controls.
- Preserve existing resting geometry. Set `containerStyle` for flex/grid layout and `highlightRadius` to match the surface radius. Jelly motion does not require changing every control into a literal capsule.
- Use `MotionSheet` for all bottom sheets (Gorhom-backed), and `MotionOverlay` for dialogs and modal menus. Anchored menus must reuse shared motion tokens. Do not invent separate modal animation systems.
- Use `LiquidSwipeRow` for transaction swipe actions; allow only one open row and never delete on swipe alone. Use existing category tokens for accents and semantic danger colors only for destructive controls.
- Use shared `MotionSheet` snap profiles and integrated scrollables; do not layer custom pan gestures over them. The embedded keypad is the only amount editor; persist draft digits directly, never duplicate an amount display behind a drawer. Preserve drafts separately from committed expenses, clear new-expense drafts atomically on save, and keep cached financial values visibly refreshing until current.
- Reuse CalendarGrid for date selection and spending exploration. Derive activity from actual local expenses, never mark an unknown or loading day as zero spending. Contextual menus use MotionOverlay menu profile, shared haptics, a visible accessible action affordance and close before navigating or opening another modal. Repeat prefills a separate new expense and never overwrites the Add draft; delete requires confirmation.
- Preserve the custom navigation bubble and gesture behavior; share physics and feedback tokens rather than applying a second press animation.
- Centralize reusable timing, spring, deformation and overlay values in `src/theme/tokens/motion.ts`. Extend the shared layer when a genuinely new interaction is required.
- Use semantic colors and existing spacing, radii, typography and component tokens. Avoid hardcoded one-off styling.

## Tactile and accessibility requirements

- Use asymmetric compression/stretch, transient touch-position highlights and restrained spring recovery. Avoid excessive bounce, distracting perpetual animation or slow input response.
- Use shared `feedback` helpers. One haptic per accepted interaction; use `haptic="none"` when the caller owns feedback. Success feedback must follow successful persistence.
- Respect OS reduced-motion preferences via `MotionProvider`; disable deformation and movement when reduced motion is enabled. Preserve accessibility labels, roles, states, font scaling and touch targets.
- Handle canceled touches, rapid taps, disabled states, overlay dismissal and Android Back. Never delay or duplicate business actions because of animation.

## Verification and delivery

- Inspect the current branch and existing implementation first. Keep changes focused and review the diff for unintended visual or functional changes.
- Read `tsconfig.json` before implementation. Preserve `strict`, `noUncheckedIndexedAccess` and `noImplicitOverride`; guard indexed array/map access and nullable values. Do not silence errors with `any`, unchecked assertions, or relaxed compiler options.
- Run `npm run typecheck` and `npm test` (when available) on the actual checkout before submitting a PR whenever an execution environment is available. If only remote editing is available, review against the strict compiler configuration, use CI as the verification gate, and report that checks are pending rather than verified.
- Run `npm run typecheck`, unit tests and Expo Doctor; verify CI for the current PR revision. Do not merge failing or pending checks or bypass branch protections. Do not merge without user authorization.
- Keep automatic verification enabled for all pull-request base branches, including dependent PRs. Pushes to `main` must trigger the standalone Android release workflow with a successful shared verification job as a prerequisite. Preserve manual development APK builds and manual release dispatch; do not bypass the release verification gate.
- Check light/dark mode, reduced motion, grid alignment, rapid/canceled touches, navigation, overlay open/close and offline expense persistence as relevant. Physical-device animation and haptic quality must be tested separately; never claim they were verified by TypeScript alone.
- Report actual verification results, limitations and any deviations. Do not claim native optical refraction or unimplemented gesture behavior.
- Update the shared design-system documentation when adding or changing interaction profiles. Any exception to these rules requires explicit user approval.

## Cloud synchronization boundaries

- The normal offline database remains private and unchanged. The login-free demo is an explicitly approved exception for isolated test deployments and synthetic expenses only. Enable it independently at build time and on the server; never enable anonymous synchronization on production or import existing local financial data.
- Demo clients share one fixed server-owned workspace. Legacy endpoints stay closed and legacy records remain separate. Use stable UUIDs, integer fils, indexed bounded reads and runtime validation. No deployment keys in mobile builds.
- Keep local mutations and durable outbox entries atomic; remote changes never enqueue new writes. Use idempotent operations, expected versions and content-free tombstones. Preserve conflicts locally, block only the affected record, and never silently overwrite pending edits.
- Real private sync requires authenticated account isolation, conflict recovery and explicit import. No production deployment without authorization.

## Code economy

- Prefer native library APIs and inferred types over handwritten adapters. Add wrappers only for shared behavior, security, or a stable boundary. Keep a single source for business validation, constants, and test infrastructure.
- Remove unused modules rather than implementing speculative layers; retain meaningful security checks, tests and readable boundaries. Measure reductions without counting generated code or compressing formatting. Use direct Convex hooks with typed references when appropriate; skip subscriptions while disabled and isolate each deployment's local data.

## Startup and iconography

- Gate the first cloud-enabled launch on a complete persisted snapshot (not the first page or a fixed animation delay). Bound network waiting to five seconds and allow local use with a pending-sync label; cached launches must not wait for the cloud. Keep sync running after the splash. Preload the shared icon font before presenting normal navigation, use semantic colors and respect reduced motion.
- Use the Ionicons pack consistently across navigation, category, calendar and action icons. Keep icon names typed, preserve labels/touch targets and existing layout. Do not add another icon library for individual icons.

## Category management and transaction titles

- Category management is a shared keyboard-aware MotionSheet available from expense entry and Settings. Never mount an auto-focused inline category editor inside the expense form.
- Keep category preferences independent of transactions; add or remove any category with confirmation, retain historical categories and spending totals, and allow re-adding removed categories. Removing a category hides it from new entry, not history. Persist preferences locally and synchronize via durable idempotent metadata operations; last committed metadata change wins, not financial expense changes.
- Transaction titles are optional, up to 80 characters, included in drafts, expense persistence, search, edit, repeat and sync. Untitled historical transactions display their category. Keep old operation fingerprints stable when the title is omitted.
- Upgrade schema before updating paired devices; preserve existing rows, drafts and queues. Do not downgrade an upgraded SQLite database without backup.

- Merchant names are independent of categories. Use an amount → merchant → category progressive single-screen flow with editable completed summaries; date defaults to today and notes remain optional. Suggest the most recent category for a merchant only if it remains active; allow manual override. Merchant selection is optional for cash or unidentified expenses. Never clear the merchant on category changes. Persist names globally, case/spacing deduplicated, using durable local pending flags and idempotent Convex creation. Preserve the title snapshot in transactions and migrate previously category-scoped catalogue entries.

## Responsive layout discipline

- Use measured content viewport dimensions (after header, safe areas, progress and action footer), not screen pixel assumptions. Layout policies belong in the theme, with pure tested resolvers. Tokens express min/max bounds, ratios, spacing and touch targets; do not merely move fixed numbers into tokens. Use flexGrow and intrinsic content height; allow scrolling when content cannot fit. Never shrink accessibility text or touch targets to force a fit.
- The Add/Edit/Repeat form uses one persistent three-step progress header, a responsive amount hero and thumb-reachable keypad, one editable receipt summary, a responsive category grid with balanced final rows, and grouped optional details. Avoid fake content or stretching cards merely to fill space. Keep the bottom action above the navigation and safe area. Verify keyboard, landscape, compact and tall devices and large text.

- Preserve the furthest reached stage during editing (including deliberately skipped merchants). Forward step navigation must require a valid amount; changing amount after reaching category returns directly to category. Hide the custom absolute tab bar during keyboard input and release the matching shell inset using shared keyboard visibility. Keep category tile widths uniform; center incomplete rows without stretching their cards. Use reduced-motion-aware layout transitions and a bounded post-save confirmation only after persistence.

## Approved glass depth refinement

- Use `glassMaterials` for the expense-entry background and raised/selected surfaces, and `GlassFinish` for static non-interactive gradient finish on existing controls. Keep opaque base fills, a restrained highlighted rim and tokenized shadow/elevation. Do not use hard-edged ambient circles behind the expense workspace. The shared navigation bar uses the opaque material gradient with its original drag, geometry and primary bubble unchanged. No extra interaction wrapper or real optical refraction; do not alter the rest of the screen layouts or persistence. Preserve disabled states and test contrast in both themes.

- Separate the foreground primarily through shadow, opaque plum surfaces and a softly faded background scrim, not white haze or strong resting outlines. Use named material depth profiles for controls, panels, actions and the navigation bar; preserve category accents and transient press highlights. Static gradients simulate softened ambient light; no live backdrop blur or extra dependencies. Keep disabled actions flat and ensure light/dark text contrast.

- Launcher icon assets must stay consistent between Expo configuration and the tracked Android project. Use the existing brand palette, adaptive safe-area foreground, opaque square icon and monochrome themed layer. Replace both legacy density resources and adaptive XML together; preserve app identity and splash readiness behavior.

- Use one cash/banknotes brand asset for the launcher and StartupScreen, independent of icon font readiness; no wallet, letter, or checkmark fallback. Root Home/Add/Settings scenes support intentional adjacent horizontal swipes with shared thresholds and native tab shift animation; reduced motion skips the animation. Protect keyboard, modal sheets, save/merchant busy states and vertical scrolling. Standalone transaction and edit screens keep their existing gestures; no wraparound, no remount, and no duplicate haptics.
