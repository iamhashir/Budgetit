import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { components,motion, palette, radii, typography } from '../theme/theme';

import { tapFeedback, useReducedMotion } from '../ui/motion';

import { useKeyboardVisible } from '../hooks/useKeyboardVisible';
const navTokens=components.navigation;
const BAR_PADDING = navTokens.bar.contentPadding;
const DRAG_ACTIVE_OFFSET = motion.interaction.dragActivationOffset;
const RAPID_TAP_GUARD_MS = motion.interaction.rapidTapGuardMs;

const SNAP_SPRING = motion.spring.snap;
const TRAIL_SPRING = motion.spring.trail;
const PRESS_RELEASE_SPRING = motion.spring.pressRelease;

function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

function getIconName(routeName: string, focused: boolean) {
  switch (routeName) {
    case 'Home':
      return focused
        ? ('home' as const)
        : ('home-outline' as const);
    case 'Add':
      return focused
        ? ('add-circle' as const)
        : ('add-circle-outline' as const);
    case 'Settings':
      return focused
        ? ('settings' as const)
        : ('settings-outline' as const);
    default:
      return 'ellipse-outline' as const;
  }
}

type NavTabButtonProps = {
  routeName: string;
  isFocused: boolean;
  iconName: ReturnType<typeof getIconName>;
  labelColor: string;
  activeDot: string;
  accessibilityLabel: string;
  onPressIn: () => void;
  onPressOut: () => void;
  onPress: () => void;
  onLongPress: () => void;
};

function NavTabButton({
  routeName,
  isFocused,
  iconName,
  labelColor,
  activeDot,
  accessibilityLabel,
  onPressIn,
  onPressOut,
  onPress,
  onLongPress,
}: NavTabButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      hitSlop={navTokens.tab.hitSlop}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabButton}
    >
      <View style={styles.tabVisual}>
        <View style={styles.iconSlot}>
          <Ionicons
            name={iconName}
            size={isFocused ? 26 : 23}
            color={labelColor}
          />
        </View>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.35}
          style={[styles.label, { color: labelColor }]}
        >
          {routeName}
        </Text>
        {isFocused ? (
          <View
            style={[
              styles.activeDot,
              {
                backgroundColor: activeDot,
                shadowColor: activeDot,
              },
            ]}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

export function GlassTabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  const isDark = useColorScheme() === 'dark';
  const colors = isDark ? palette.dark : palette.light;
  const reduceMotion = useReducedMotion();
  const lastAcceptedTapRef = useRef<{ index: number; at: number } | null>(null);
  const routeCount = state.routes.length;
  const maxIndex = Math.max(routeCount - 1, 0);
  const bottomInset = Math.max(insets.bottom, navTokens.root.minimumBottomInset);
  const keyboardVisible=useKeyboardVisible();

  const itemWidth = useSharedValue(0);
  const activePosition = useSharedValue(state.index);
  const trailPosition = useSharedValue(state.index);
  const dragStartPosition = useSharedValue(state.index);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const liftY = useSharedValue(0);
  const tilt = useSharedValue(0);
  const bubblePressScale = useSharedValue(1);
  const splashScale = useSharedValue<number>(motion.interaction.splashStartScale);
  const splashOpacity = useSharedValue(0);
  const reducedMotionShared = useSharedValue(true);

  useEffect(() => { reducedMotionShared.value = reduceMotion; }, [reduceMotion, reducedMotionShared]);

  useEffect(() => {
    lastAcceptedTapRef.current = null;

    cancelAnimation(activePosition);
    cancelAnimation(trailPosition);
    cancelAnimation(scaleX);
    cancelAnimation(scaleY);
    cancelAnimation(liftY);
    cancelAnimation(tilt);

    if (reduceMotion) {
      activePosition.value = state.index;
      trailPosition.value = state.index;
      scaleX.value = 1;
      scaleY.value = 1;
      liftY.value = 0;
      tilt.value = 0;
      return;
    }

    activePosition.value = withSpring(state.index, SNAP_SPRING);
    trailPosition.value = withSpring(state.index, TRAIL_SPRING);
    scaleX.value = withSpring(1, SNAP_SPRING);
    scaleY.value = withSpring(1, SNAP_SPRING);
    liftY.value = withSpring(0, SNAP_SPRING);
    tilt.value = withSpring(0, SNAP_SPRING);
  }, [
    activePosition,
    liftY,
    reduceMotion,
    scaleX,
    scaleY,
    state.index,
    tilt,
    trailPosition,
  ]);

  const snapBubbleToIndex = (index: number) => {
    if (reduceMotion) {
      activePosition.value = index;
      trailPosition.value = index;
      return;
    }

    activePosition.value = withSpring(index, SNAP_SPRING);
    trailPosition.value = withSpring(index, TRAIL_SPRING);
  };

  const animateBubblePressIn = () => {
    cancelAnimation(bubblePressScale);
    cancelAnimation(splashScale);
    cancelAnimation(splashOpacity);

    if (reduceMotion) {
      bubblePressScale.value = 1;
      splashOpacity.value = 0;
      return;
    }

    bubblePressScale.value = withTiming(motion.interaction.pressedBubbleScale, { duration: motion.duration.pressIn });
    splashScale.value = motion.interaction.splashStartScale;
    splashOpacity.value = motion.interaction.splashOpacity;
    splashScale.value = withTiming(motion.interaction.splashEndScale, { duration: motion.duration.splashExpand });
    splashOpacity.value = withTiming(0, { duration: motion.duration.splashFade });
  };

  const animateBubblePressOut = () => {
    cancelAnimation(bubblePressScale);
    bubblePressScale.value = reduceMotion
      ? 1
      : withSpring(1, PRESS_RELEASE_SPRING);
  };

  const selectIndex = (index: number) => {
    const route = state.routes[index];

    if (!route) {
      return;
    }

    const now = Date.now();
    const lastTap = lastAcceptedTapRef.current;

    if (
      lastTap &&
      lastTap.index === index &&
      now - lastTap.at < RAPID_TAP_GUARD_MS
    ) {
      return;
    }

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented && index !== state.index) {
      lastAcceptedTapRef.current = { index, at: now };
      snapBubbleToIndex(index);
      tapFeedback();
      navigation.navigate(route.name, route.params);
    }
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const availableWidth = Math.max(
      event.nativeEvent.layout.width - BAR_PADDING * 2,
      0,
    );
    itemWidth.value = routeCount > 0 ? availableWidth / routeCount : 0;
  };

  const bubbleAnimatedStyle = useAnimatedStyle(() => ({
    width: itemWidth.value,
    transform: [
      { translateX: activePosition.value * itemWidth.value },
      { translateY: liftY.value },
      { scale: bubblePressScale.value },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
      { rotateZ: `${tilt.value}deg` },
    ],
  }));

  const trailAnimatedStyle = useAnimatedStyle(() => {
    const separation = Math.abs(activePosition.value - trailPosition.value);

    return {
      left: BAR_PADDING + itemWidth.value * 0.13,
      width: itemWidth.value * 0.74,
      opacity: itemWidth.value > 0 ? 0.86 : 0,
      transform: [
        { translateX: trailPosition.value * itemWidth.value },
        { scaleX: 1 + Math.min(separation * 0.9, 0.32) },
      ],
    };
  });

  const bubbleGlowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tilt.value * 1.8 },
      { translateY: -liftY.value * 0.7 },
      { scale: 1 + Math.abs(scaleX.value - 1) * 2.2 },
    ],
  }));

  const splashAnimatedStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
    transform: [{ scale: splashScale.value }],
  }));

  const splashRingAnimatedStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value * 0.82,
    transform: [{ scale: splashScale.value * 1.18 }],
  }));

  const panGesture = Gesture.Pan()
    .activeOffsetX([-DRAG_ACTIVE_OFFSET, DRAG_ACTIVE_OFFSET])
    .onStart(() => {
      dragStartPosition.value = activePosition.value;
      cancelAnimation(activePosition);
      cancelAnimation(trailPosition);
      cancelAnimation(bubblePressScale);
      bubblePressScale.value = 1;

      if (!reducedMotionShared.value) {
        liftY.value = withTiming(motion.interaction.dragLift, { duration: motion.duration.dragLift });
        scaleY.value = withTiming(motion.interaction.dragScaleY, { duration: motion.duration.dragLift });
      }
    })
    .onUpdate((event) => {
      const width = itemWidth.value;

      if (width <= 0) {
        return;
      }

      const nextPosition = clamp(
        dragStartPosition.value + event.translationX / width,
        0,
        maxIndex,
      );
      const velocityStrength = clamp(Math.abs(event.velocityX) / motion.interaction.swipeVelocityReference, 0, 1);
      const direction = event.velocityX === 0 ? 0 : event.velocityX > 0 ? 1 : -1;

      activePosition.value = nextPosition;
      trailPosition.value = clamp(
        nextPosition - direction * (0.055 + velocityStrength * 0.1),
        0,
        maxIndex,
      );

      if (!reducedMotionShared.value) {
        scaleX.value = 1 + velocityStrength * 0.12;
        scaleY.value = 1 - velocityStrength * 0.055;
        tilt.value = direction * velocityStrength * 2.4;
      }
    })
    .onEnd((event) => {
      const width = itemWidth.value;

      if (width <= 0) {
        return;
      }

      const velocityProjection = (event.velocityX / width) * motion.interaction.swipeVelocityProjection;
      const targetIndex = Math.round(
        clamp(activePosition.value + velocityProjection, 0, maxIndex),
      );

      if (reducedMotionShared.value) {
        activePosition.value = targetIndex;
        trailPosition.value = targetIndex;
        scaleX.value = 1;
        scaleY.value = 1;
        liftY.value = 0;
        tilt.value = 0;
      } else {
        activePosition.value = withSpring(targetIndex, SNAP_SPRING);
        trailPosition.value = withSpring(targetIndex, TRAIL_SPRING);
        scaleX.value = withSpring(1, SNAP_SPRING);
        scaleY.value = withSpring(1, SNAP_SPRING);
        liftY.value = withSpring(0, SNAP_SPRING);
        tilt.value = withSpring(0, SNAP_SPRING);
      }

      scheduleOnRN(selectIndex, targetIndex);
    })
    .onFinalize(() => {
      if (!reducedMotionShared.value) {
        scaleX.value = withSpring(1, SNAP_SPRING);
        scaleY.value = withSpring(1, SNAP_SPRING);
        liftY.value = withSpring(0, SNAP_SPRING);
        tilt.value = withSpring(0, SNAP_SPRING);
      }
    });

  if(keyboardVisible)return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.root, { paddingBottom: bottomInset }]}
    >
      <View style={[styles.shadowWrap, { shadowColor: colors.navShadow }]}>
        <LinearGradient
          colors={colors.navRimGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.rim}
        >
          <GestureDetector gesture={panGesture}>
            <View style={styles.innerClip} onLayout={handleLayout}>
              <LinearGradient
                colors={colors.navInnerGradient}
                start={{ x: 0.05, y: 0 }}
                end={{ x: 0.95, y: 1 }}
                style={StyleSheet.absoluteFill}
              />

              <View
                pointerEvents="none"
                style={[styles.topGlassLine, { backgroundColor: colors.bubbleHighlight }]}
              />
              <View
                pointerEvents="none"
                style={[styles.leftGlassOrb, { backgroundColor: colors.glowPurple }]}
              />
              <View
                pointerEvents="none"
                style={[styles.rightGlassOrb, { backgroundColor: colors.glowPink }]}
              />

              <Animated.View
                pointerEvents="none"
                style={[styles.trail, trailAnimatedStyle]}
              >
                <LinearGradient
                  colors={colors.trailGradient}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              <Animated.View
                pointerEvents="none"
                style={[
                  styles.activeBubbleShadow,
                  { shadowColor: colors.bubbleShadow },
                  bubbleAnimatedStyle,
                ]}
              >
                <LinearGradient
                  colors={colors.bubbleGradient}
                  start={{ x: 0.04, y: 0 }}
                  end={{ x: 0.96, y: 1 }}
                  style={styles.activeBubble}
                >
                  <View
                    style={[
                      styles.bubbleRim,
                      { borderColor: colors.bubbleHighlight },
                    ]}
                  />
                  <View
                    style={[
                      styles.bubbleSpecular,
                      { backgroundColor: colors.bubbleHighlight },
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.bubbleGlow,
                      { backgroundColor: colors.glowPink },
                      bubbleGlowAnimatedStyle,
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.splashFill,
                      { backgroundColor: colors.bubbleHighlight },
                      splashAnimatedStyle,
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.splashRing,
                      { borderColor: colors.activeDot },
                      splashRingAnimatedStyle,
                    ]}
                  />
                </LinearGradient>
              </Animated.View>

              <View style={styles.tabRow}>
                {state.routes.map((route, index) => {
                  const descriptor = descriptors[route.key];

                  if (!descriptor) {
                    return null;
                  }

                  const { options } = descriptor;
                  const isFocused = state.index === index;
                  const iconName = getIconName(route.name, isFocused);
                  const labelColor = isFocused ? colors.activeText : colors.mutedText;

                  const onLongPress = () => {
                    navigation.emit({
                      type: 'tabLongPress',
                      target: route.key,
                    });
                  };

                  return (
                    <NavTabButton
                      key={route.key}
                      routeName={route.name}
                      isFocused={isFocused}
                      iconName={iconName}
                      labelColor={labelColor}
                      activeDot={colors.activeDot}
                      accessibilityLabel={options.tabBarAccessibilityLabel ?? route.name}
                      onPressIn={animateBubblePressIn}
                      onPressOut={animateBubblePressOut}
                      onPress={() => selectIndex(index)}
                      onLongPress={onLongPress}
                    />
                  );
                })}
              </View>
            </View>
          </GestureDetector>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: navTokens.root.horizontalInset,
    paddingTop: navTokens.root.topPadding,
  },
  shadowWrap: {
    borderRadius: navTokens.bar.radius,
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.34,
    shadowRadius: 28,
    elevation: 18,
  },
  rim: {
    height: navTokens.bar.height,
    borderRadius: navTokens.bar.radius,
    padding: navTokens.bar.rimWidth,
  },
  innerClip: {
    flex: 1,
    borderRadius: navTokens.bar.innerRadius,
    overflow: 'hidden',
  },
  topGlassLine: {
    position: 'absolute',
    top: 1,
    left: 26,
    right: 26,
    height: 1,
    opacity: 0.72,
  },
  leftGlassOrb: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: radii.pill,
    left: -42,
    top: -44,
  },
  rightGlassOrb: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: radii.pill,
    right: -38,
    bottom: -48,
  },
  trail: {
    position: 'absolute',
    top: navTokens.trail.top,
    height: navTokens.trail.height,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  activeBubbleShadow: {
    position: 'absolute',
    left: BAR_PADDING,
    top: BAR_PADDING,
    bottom: BAR_PADDING,
    borderRadius: navTokens.bubble.radius,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.44,
    shadowRadius: 15,
    elevation: 11,
  },
  activeBubble: {
    flex: 1,
    borderRadius: navTokens.bubble.radius,
    overflow: 'hidden',
  },
  bubbleRim: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderRadius: navTokens.bubble.radius,
  },
  bubbleSpecular: {
    position: 'absolute',
    top: 7,
    left: 17,
    width: 34,
    height: 10,
    borderRadius: radii.pill,
    opacity: 0.5,
    transform: [{ rotate: '-8deg' }],
  },
  bubbleGlow: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    right: -25,
    bottom: -32,
    opacity: 0.82,
  },
  splashFill: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: radii.pill,
    alignSelf: 'center',
    top: -2,
  },
  splashRing: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignSelf: 'center',
    top: 3,
  },
  tabRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: BAR_PADDING,
  },
  tabButton: {
    flex: 1,
    minWidth: 0,
    minHeight: navTokens.tab.minimumHeight,
    borderRadius: navTokens.bubble.radius,
  },
  tabVisual: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: navTokens.tab.gap,
    paddingHorizontal: navTokens.tab.horizontalPadding,
  },
  iconSlot: {
    width: navTokens.tab.iconSlot,
    height: navTokens.tab.iconSlot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.tabLabel,
    textAlign: 'center',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
    elevation: 3,
  },
});
