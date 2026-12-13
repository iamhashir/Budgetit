# Budgetit Design System

The app UI must be built from the centralized tokens in this folder. Avoid adding one-off colors, spacing values, radii, typography, motion timings, or component geometry directly inside screens/components when an existing token can represent the intent.

## Layers

1. `tokens/primitives.ts` — raw reusable values such as brand colors, spacing, radii, typography, borders, and accessibility sizing.
2. `tokens/semantic.ts` — light/dark meanings such as `background`, `text`, `primary`, `surfaceGlass`, and navigation gradients.
3. `tokens/components.ts` — intentional geometry for shared visual language such as the glass header and bottom navigation.
4. `tokens/motion.ts` — shared timing, spring physics, drag behavior, press behavior, and reduced-motion-safe interaction constants.
5. `designSystem.ts` — typed runtime facade that combines the active color mode with all shared tokens.

## Preferred usage

```ts
import { useDesignSystem } from '../theme';

const ds = useDesignSystem();

// Semantic colors
const background = ds.colors.background;

// Spacing / radius
const gap = ds.spacing.md;
const radius = ds.radii.lg;

// Shared component geometry
const navHeight = ds.components.navigation.bar.height;

// Shared motion
const spring = ds.motion.spring.snap;
```

## Rules for future UI

- Use semantic colors in components. Raw primitive colors are for building/updating semantic tokens, not normal UI code.
- Use spacing tokens for layout before inventing a new number.
- Use component tokens when an element belongs to an established Budgetit pattern such as glass surfaces, headers, bubbles, navigation, or touch targets.
- Keep animation timings and spring values in `motion.ts`.
- Preserve system font scaling and minimum accessible touch sizes.
- Add a new token when a value has a reusable design meaning; do not create tokens merely to hide arbitrary numbers.
- New frontend copy still requires explicit approval before being added to screens.

This structure is intended to play the same role as a typed Tailwind configuration: a small central vocabulary controls the visual behavior of the whole app.

## Shared interaction architecture

All new interactive UI uses `src/ui/motion` rather than inventing its own press animation. Preserve the existing semantic color palette and component geometry. Motion is a layer, not a redesign.

- `MotionProvider`: one OS reduced-motion subscription at the app root.
- `LiquidPressable`: use `profile="capsule"` for primary actions and selections, `key` for numeric input, `standard` for cards, `subtle` for rows and small controls. It adds a transient touch-position highlight and elastic squash/recovery without changing the resting appearance. Supply `containerStyle` for flex/grid geometry and `highlightRadius` matching the existing border radius.
- `MotionOverlay`: dialog/menu entrance and exit profiles with shared backdrop, native Back and tap-outside dismissal. Menus that need anchor positioning should reuse these tokens in a dedicated anchored component. No new menu/dialog content is introduced here.
- `feedback`: selection/light haptic on accepted press, success only after persistence; avoid duplicate feature-level haptic calls by setting `haptic="none"` when the caller owns feedback.
- Navigation retains its custom drag bubble but shares motion tokens and accessibility/haptics infrastructure. Do not wrap the tab hit areas in a second press animation.
- Reduced motion disables deformation; retain a brief non-moving highlight. Never animate disabled controls or block business logic on an animation.

### Usage

```tsx
import { LiquidPressable, MotionOverlay } from '../ui/motion';

<LiquidPressable profile="capsule" highlightRadius={24} onPress={handlePress}>
  {/* Existing button content and styles */}
</LiquidPressable>

<MotionOverlay visible={open} onDismiss={close} profile="dialog">
  {/* Existing dialog surface */}
</MotionOverlay>
```

### Device verification

Check rapid taps, long press/release, canceled touches while scrolling, disabled/save states, keypad and calendar grid alignment, sheet open/close via Done, Android Back and backdrop, navigation drag, dark/light appearance, and reduced motion. TypeScript passing is not proof of physical-device rendering or haptic quality. This change intentionally preserves current drawer shape and navigation design; bidirectional snap sheets are supported.

## Financial dashboard motion

`motion.chart.revealMs` and the exported `useChartReveal` hook define a shared, reduced-motion-aware chart reveal. Chart geometry must represent actual data, and animation must never alter financial values. Home uses existing category colors and icons, glass surfaces and LiquidPressable profiles; no new palette or navigation design.

## Transaction hierarchy

Use semantic text and muted text for content, existing glass surfaces for grouped controls and category tokens only for icons/selection. Use the new danger/dangerSoft semantic pair solely for destructive actions; do not use decorative warning colors. Native stack handles screen navigation, SectionList handles history virtualization, shared motion primitives handle local presses and overlays. Keep the Add form reusable for editing.

`LiquidSwipeRow` wraps Gesture Handler's ReanimatedSwipeable, uses centralized gesture parameters and disables swipe under reduced motion. Keep one row open at a time and never commit destructive operations on a swipe alone.

## UX refinement

`MotionSheet` wraps Gorhom v5 in an isolated native modal. All expense sheets use the same scroll coordination, safe area, busy-state guards and reduced-motion policy; snap points are centralized in `motion.sheet`. `MotionOverlay` remains for non-sheet dialogs/menus. The progressive form has a single embedded keypad and no duplicate background amount. LiquidPressable adds restrained touch-direction tilt and shift using motion.touch. LoadingSkeleton uses semantic surfaces without perpetual shimmer. Keep cached values visible only for their own month; mark refresh in progress and never show an error as zero spending.

## Calendar and context actions

CalendarGrid shares date and month/year navigation between expense date picker and spending calendar. Activity intensity uses the semantic primary color; day totals are integer fils and hidden during loading or refresh. MonthSelector opens the shared calendar sheet; selecting a day filters history after the sheet closes. ExpenseContextMenu uses MotionOverlay menu profile and shared LiquidPressable; long-press or the accessible ellipsis opens one centered contextual menu, with explicit confirmation for deletion. Repeat reuses the standalone expense form with today's date and a new ID only on Save; the existing Add draft is untouched.

## Startup and icons

StartupScreen uses the existing background and bubble gradients, typography, spacing and reduced-motion preference. It is an in-app readiness screen, not a fixed-duration animation or a replacement for the native OS launch asset. Ionicons is the shared icon pack: preload its font during startup, use outline icons for inactive navigation and filled icons for selected tabs, and preserve existing category colors and hit areas.

Custom categories use the same responsive grid, shared LiquidPressable interactions, deterministic existing category accents, and Ionicons tag fallback. The Manage action opens a shared MotionSheet using BottomSheetTextInput, with no automatic keyboard focus. Category tiles are more compact; the manager is also available in Settings. Confirm removal without deleting any transactions. Merchant names are the transaction title; rows show name first and category/date underneath. Historical Other expenses retain their original category.

Progressive entry stays within one form. A prominent unboxed amount and embedded tactile keypad lead to a searchable merchant list and then a compact category grid. Previously completed fields become editable summary rows. Stage entrances use the centralized motion.entry duration and skip animation with reduced motion. Merchant creation uses a normal inline search field in its own stage, not an auto-focused editor below a long category grid. Existing shared sheets remain for calendar and category management.

## Responsive expense entry

`components.entry` and `resolveEntryLayout` centralize bounds, spacing, typography scale, keypad height and category column count. The actual scroll viewport is measured after safe-area/navigation reservation, progress and CTA. Content grows into that viewport, sections distribute available room with minimum gaps, and intrinsic overflow scrolls. The amount hero takes surplus space above the keypad; the final stage distributes space between category and optional details rather than leaving a dead region above Save. Use a single editable receipt surface for completed amount/merchant, and balance incomplete category rows. Progress labels are accessible; completed steps can be revisited. Existing palette and motion remain unchanged.

Polish: a quieter unboxed total and merchant summary, grouped date/note rows, equal-width category slots with centered incomplete rows, and a search-stage Skip action near the heading. Completed stages stay reachable when backtracking, with amount validation before forward navigation. The custom bar and shell use shared keyboard visibility; bar geometry shares the existing navigation tokens. Reanimated layout transitions respect reduced motion. Confirmation delay is centralized in motion.entry.

## Glass material depth

The approved entry visual refinement uses `tokens/material.ts` via `colors.material`, geometry in `components.material`, and `src/ui/surfaces/GlassFinish.tsx`. The existing responsive Add/Edit/Repeat layout gets a subdued static gradient backdrop (`EntryBackdrop`), opaque raised surfaces with clipped highlights, selected category rims, and grouped summary/detail cards. The shared navigation interior uses an opaque material gradient without large decorative discs; its gesture and active bubble stay intact. No new dependency, per-frame blur, duplicated press animation, or literal optical refraction. Other page backdrops are unchanged. Verify light/dark, disabled controls, scrolling and Android/iOS shadow rendering on devices.

The shadow-depth refinement uses a static central backdrop scrim and long ambient fades, restrained dark resting highlights (7%, action 6%), more uniform plum fills, quieter nav rim and role-specific `components.material.depth` profiles. `materialShadow` is shared by surfaces and the nav bar. Existing press motion is unchanged. Native Android elevation and iOS shadow properties provide depth; apparent shadow strength must be checked on physical devices. No live blur.

## Launcher identity

The Budgetit stacked-banknotes cash icon uses the existing purple-to-pink brand gradient on a deep plum background. See `assets/README.md` for matching Expo and native Android resources. Themed Android icons use a monochrome silhouette with transparent details. No changes to in-app iconography or layout.

## Root tab swipe and unified branding

`TabSwipeScreen` wraps only the three root scenes. A horizontal pan must pass direction and distance/flick thresholds in motion.tabSwipe; the pure resolver chooses at most one adjacent tab. The existing tab router and GlassTabBar remain the source of selection; native tab shift animation respects reduced motion. Disable the gesture while the keyboard, sheets or busy form states are active. Preserve scroll and draft state. StartupScreen loads the exact Expo icon PNG, independent of font readiness; the native Android launch background uses the matching brand color. Verify launcher masks and swipe arbitration on a physical device.
