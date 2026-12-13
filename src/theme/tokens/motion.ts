export const motion = {
  duration: {
    instant: 0,
    fast: 72,
    pressIn: 76,
    dragLift: 90,
    splashExpand: 340,
    splashFade: 390,
  },
  spring: {
    snap: {
      damping: 17,
      stiffness: 210,
      mass: 0.82,
    },
    trail: {
      damping: 22,
      stiffness: 150,
      mass: 0.95,
    },
    pressRelease: {
      damping: 13,
      stiffness: 360,
      mass: 0.48,
    },
  },
  // A single material, with intensity adjusted to the control's purpose.
  press: {
    standard: { scaleX: 1.025, scaleY: 0.94, bloom: 0.22 },
    capsule: { scaleX: 1.045, scaleY: 0.89, bloom: 0.32 },
    key: { scaleX: 1.025, scaleY: 0.91, bloom: 0.24 },
    subtle: { scaleX: 1.008, scaleY: 0.97, bloom: 0.12 },
  },
  touch: { tiltDegrees: 1.2, lateralShift: 2, bloomStart: 0.75, bloomEnd: 1.4 },
  sheet: {
    snapPoints: { standard: ['60%', '94%'], keypad: ['74%', '94%'], calendar: ['65%', '94%'] },
    resistance: 2.5,
    backdropOpacity: 0.48,
    handleHeight: 28,
  },
  overlay: {
    dialog: { offset: 8, scale: 0.94 },
    menu: { offset: 6, scale: 0.97 },
    fadeMs: 160,
    spring: { damping: 23, stiffness: 240, mass: 0.8 },
  },
  swipe: { friction: 2, threshold: 42 },
  tabSwipe: { activation: 18, verticalFail: 12, directionRatio: 1.5, distance: 64, flickDistance: 28, flickVelocity: 600 },
  entry: { revealMs: 180, layoutMs: 220, savedMs: 450 },
  chart: { revealMs: 260 },
  contentPulse: { scale: 1.025, riseMs: 65, settleMs: 100 },
  interaction: {
    rapidTapGuardMs: 320,
    dragActivationOffset: 8,
    dragLift: -3,
    dragScaleY: 1.035,
    pressedBubbleScale: 0.91,
    reducedMotionPressedScale: 0.96,
    splashStartScale: 0.18,
    splashEndScale: 1.55,
    splashOpacity: 0.62,
    swipeVelocityReference: 1800,
    swipeVelocityProjection: 0.11,
  },
} as const;

export type MotionTokens = typeof motion;
