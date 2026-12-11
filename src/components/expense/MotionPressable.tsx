import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { motion, useDesignSystem } from '../../theme';
import { useReducedMotion } from './feedback';

type Props = PropsWithChildren<PressableProps & { glass?: boolean }>;
export function MotionPressable({ children, style, onPressIn, onPressOut, glass = true, ...props }: Props) {
  const { mode } = useDesignSystem();
  const scale = useSharedValue(1);
  const squeeze = useSharedValue(1);
  const gleam = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const reduced = useReducedMotion();
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }, { scaleX: squeeze.value }] }));
  const shine = useAnimatedStyle(() => ({ opacity: gleam.value, transform: [{ translateX: originX.value - 72 }, { translateY: originY.value - 72 }, { scale: 0.85 + gleam.value * 0.6 }] }));
  const highlight = useAnimatedStyle(() => ({ opacity: gleam.value * 0.23 }));
  return <Animated.View style={[styles.outer, animated]}>
    <Pressable {...props} style={state => [typeof style === 'function' ? style(state) : style, styles.clip]}
      onPressIn={event => {
        if (!reduced) {
          cancelAnimation(scale); cancelAnimation(squeeze); cancelAnimation(gleam);
          originX.value = event.nativeEvent.locationX; originY.value = event.nativeEvent.locationY;
          scale.value = withTiming(0.97, { duration: 85 });
          squeeze.value = withTiming(1.018, { duration: 85 });
          gleam.value = withTiming(0.78, { duration: 100 });
        }
        onPressIn?.(event);
      }}
      onPressOut={event => {
        scale.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease);
        squeeze.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease);
        gleam.value = withTiming(0, { duration: reduced ? 0 : 290 });
        onPressOut?.(event);
      }}>
      {glass && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LinearGradient colors={mode === 'dark' ? ['#FFFFFF0D','#FFFFFF02','#00000015'] : ['#FFFFFF88','#FFFFFF10','#8272AF0A']} start={{x:0.15,y:0}} end={{x:0.85,y:1}} style={StyleSheet.absoluteFill}/>
      </View>}
      {children}
      <Animated.View pointerEvents="none" style={[styles.wash, highlight]}/>
      <Animated.View pointerEvents="none" style={[styles.bloom, shine]}>
        <LinearGradient colors={['#FFFFFF00','#FFFFFF32','#FFFFFF00']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>
      </Animated.View>
    </Pressable>
  </Animated.View>;
}
const styles = StyleSheet.create({
  outer: { flexShrink: 1 },
  clip: { overflow: 'hidden' },
  wash: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#FFFFFF' },
  bloom: { position: 'absolute', left: 0, top: 0, width: 144, height: 144, borderRadius: 72, overflow: 'hidden' },
});
