import { useEffect } from 'react';
import { cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion } from '../../theme';
import { useReducedMotion } from './MotionProvider';

// One non-blocking reveal per data change, never on ordinary component rerenders.
export function useChartReveal(dataKey: string) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    cancelAnimation(progress);
    progress.value = reduced ? 1 : 0;
    if (!reduced) progress.value = withTiming(1, { duration: motion.chart.revealMs });
    return () => cancelAnimation(progress);
  }, [dataKey, reduced, progress]);
  return useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ scaleY: 0.86 + progress.value * 0.14 }] }));
}
