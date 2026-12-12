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
- Use shared `MotionSheet` snap profiles and integrated scrollables; do not layer custom pan gestures over them. Keep keypad input in a temporary editor session and commit once after the drawer closes; never animate or persist the background amount per digit. Preserve drafts separately from committed expenses, clear new-expense drafts atomically on save, and keep cached financial values visibly refreshing until current.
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

- Treat SQLite as the active local working copy; do not upload, migrate or erase existing expenses without explicit authenticated opt-in and a tested recovery plan. Preserve unsaved drafts locally.
- Cloud public functions derive ownership solely from verified Convex identity; never accept a client-supplied owner. Keep legacy disabled endpoints closed. Use stable UUIDs, integer fils, runtime validation, indexed bounded reads and typed contracts.
- Cloud writes must be idempotent by owner/operation ID and use expected server versions. Conflicts require explicit reconciliation, not silent last-write-wins. Preserve content-free tombstones until a retention protocol is designed. Never expire receipts while clients may retry them.
- Do not activate cloud queries in screens until authenticated account-scoped local storage, durable outbox, migration and sign-out isolation are implemented and tested. Never embed deployment keys or credentials in mobile builds. No production deployment without authorization.

## Code economy

- Prefer native library APIs and inferred types over handwritten adapters. Add wrappers only for shared behavior, security, or a stable boundary. Keep a single source for business validation, constants, and test infrastructure.
- Remove unused modules rather than implementing speculative layers; retain meaningful security checks, tests and readable boundaries. Measure reductions without counting generated code or compressing formatting. Use direct Convex hooks with typed references when authenticated sync is activated; skip subscriptions while disabled and remount on account changes.
