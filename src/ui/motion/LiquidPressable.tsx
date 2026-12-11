import { useEffect, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { motion, useDesignSystem } from '../../theme';
import { useReducedMotion } from './MotionProvider';
import { feedback, type HapticFeedback } from './feedback';

export type PressProfile = keyof typeof motion.press;
type Props = PropsWithChildren<PressableProps & {
  profile?: PressProfile;
  haptic?: HapticFeedback;
  containerStyle?: StyleProp<ViewStyle>;
  /** Match the surface's existing corners. No resting visual changes. */
  highlightRadius?: number;
}>;

export function LiquidPressable({
  children, style, containerStyle, profile = 'standard', haptic = 'selection',
  highlightRadius, onPress, onPressIn, onPressOut, disabled, ...props
}: Props) {
  const { colors, mode } = useDesignSystem();
  const reduced = useReducedMotion();
  const preset = motion.press[profile];
  const x = useSharedValue(1);
  const y = useSharedValue(1);
  const glow = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const size = useSharedValue(1);

  useEffect(() => {
    if (reduced || disabled) {
      cancelAnimation(x); cancelAnimation(y); cancelAnimation(glow);
      x.value = 1; y.value = 1; glow.value = 0;
    }
  }, [reduced, disabled, x, y, glow]);

  const deformation = useAnimatedStyle(() => ({ transform: [{ scaleX: x.value }, { scaleY: y.value }] }));
  const highlight = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateX: originX.value - 48 }, { translateY: originY.value - 48 }, { scale: size.value }],
  }));
  return (
    <Animated.View style={[styles.container, containerStyle, deformation]}>
      <Pressable {...props} disabled={disabled} style={style}
        onPressIn={event => {
          if (!disabled) {
            cancelAnimation(x); cancelAnimation(y); cancelAnimation(glow); cancelAnimation(size);
            originX.value = event.nativeEvent.locationX;
            originY.value = event.nativeEvent.locationY;
            size.value = reduced ? 1 : 0.75;
            glow.value = reduced ? preset.bloom : withTiming(preset.bloom, { duration: motion.duration.pressIn });
            if (!reduced) {
              x.value = withTiming(preset.scaleX, { duration: motion.duration.pressIn });
              y.value = withTiming(preset.scaleY, { duration: motion.duration.pressIn });
              size.value = withTiming(1.4, { duration: motion.duration.splashExpand });
            }
          }
          onPressIn?.(event);
        }}
        onPressOut={event => {
          x.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease);
          y.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease);
          glow.value = reduced ? 0 : withTiming(0, { duration: motion.duration.splashFade });
          onPressOut?.(event);
        }}
        onPress={onPress ? event => {
          if (disabled) return;
          feedback(haptic);
          onPress(event);
        } : undefined}>
        {children}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: highlightRadius ?? 0 }]}>
          <Animated.View style={[styles.bloom, highlight]}>
            <LinearGradient colors={mode === 'dark' ? [colors.bubbleHighlight, '#FFFFFF55', '#FFFFFF00'] : ['#FFFFFF99', colors.bubbleHighlight, '#FFFFFF00']} style={StyleSheet.absoluteFill}/>
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  container: { flexShrink: 1 },
  clip: { overflow: 'hidden' },
  bloom: { position: 'absolute', left: 0, top: 0, width: 96, height: 96, borderRadius: 48, overflow: 'hidden' },
});
