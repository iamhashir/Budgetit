import type { PropsWithChildren } from 'react';
import { Pressable, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { motion } from '../../theme';
import { useReducedMotion } from './feedback';

type Props = PropsWithChildren<PressableProps>;
export function MotionPressable({ children, style, onPressIn, onPressOut, ...props }: Props) {
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[{ flexShrink: 1 }, animated]}>
      <Pressable {...props} style={style}
        onPressIn={event => { if (!reduced) scale.value = withTiming(0.96, { duration: motion.duration.pressIn }); onPressIn?.(event); }}
        onPressOut={event => { scale.value = reduced ? 1 : withSpring(1, motion.spring.pressRelease); onPressOut?.(event); }}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
