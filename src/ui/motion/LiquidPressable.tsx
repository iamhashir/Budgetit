import { useEffect, useRef, type PropsWithChildren } from 'react';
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
  highlightRadius, onPress, onPressIn, onPressOut, disabled, onLayout, ...props
}: Props) {
  const { colors } = useDesignSystem();
  const reduced = useReducedMotion();
  const preset = motion.press[profile];
  const x = useSharedValue(1);
  const y = useSharedValue(1);
  const glow = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const size = useSharedValue(1);
  const tilt = useSharedValue(0);
  const shift = useSharedValue(0);
  const width = useRef(1);

  useEffect(() => {
    if (reduced || disabled) {
      cancelAnimation(x); cancelAnimation(y); cancelAnimation(glow); cancelAnimation(tilt); cancelAnimation(shift); cancelAnimation(size);
      x.value = 1; y.value = 1; glow.value = 0; tilt.value=0; shift.value=0;
    }
  }, [reduced, disabled, x, y, glow, tilt, shift, size]);

  const deformation = useAnimatedStyle(() => ({ transform: [{translateX:shift.value},{ scaleX: x.value }, { scaleY: y.value }, {rotateZ:`${tilt.value}deg`}] }));
  const highlight = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateX: originX.value - 48 }, { translateY: originY.value - 48 }, { scale: size.value }],
  }));
  return (
    <Animated.View onLayout={event=>{width.current=Math.max(1,event.nativeEvent.layout.width);}} style={[styles.container, containerStyle, deformation]}>
      <Pressable {...props} onLayout={onLayout} disabled={disabled} style={style}
        onPressIn={event => {
          if (!disabled) {
            cancelAnimation(x); cancelAnimation(y); cancelAnimation(glow); cancelAnimation(size); cancelAnimation(tilt); cancelAnimation(shift);
            originX.value = event.nativeEvent.locationX;
            originY.value = event.nativeEvent.locationY;
            size.value = reduced ? 1 : motion.touch.bloomStart;
            glow.value = reduced ? preset.bloom : withTiming(preset.bloom, { duration: motion.duration.pressIn });
            if (!reduced) {
              const direction=Math.max(-1,Math.min(1,2*originX.value/width.current-1));
              const strength=profile==='subtle'?0.25:profile==='key'?0.5:1;
              tilt.value=withTiming(direction*motion.touch.tiltDegrees*strength,{duration:motion.duration.pressIn});
              shift.value=withTiming(direction*motion.touch.lateralShift*strength,{duration:motion.duration.pressIn});
              x.value = withTiming(preset.scaleX, { duration: motion.duration.pressIn });
              y.value = withTiming(preset.scaleY, { duration: motion.duration.pressIn });
              size.value = withTiming(motion.touch.bloomEnd, { duration: motion.duration.splashExpand });
            }
          }
          onPressIn?.(event);
        }}
        onPressOut={event => {
          x.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease);
          y.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease);
          tilt.value=reduced?0:withSpring(0,motion.spring.pressRelease);
          shift.value=reduced?0:withSpring(0,motion.spring.pressRelease);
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
            <LinearGradient colors={[colors.bubbleHighlight, colors.bubbleHighlight, colors.transparent]} style={StyleSheet.absoluteFill}/>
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
