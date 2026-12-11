import { motion } from '../../theme/tokens/motion';

export function shouldDismissSheet(distance: number, velocity: number): boolean {
  'worklet';
  return distance >= motion.drawer.dismissDistance || (distance >= motion.drawer.activation && velocity >= motion.drawer.dismissVelocity);
}
export function resistedSheetDrag(distance: number): number {
  'worklet';
  if (distance <= 0) return Math.max(-24, distance * motion.drawer.resistance);
  return Math.min(motion.drawer.maxDrag, distance);
}
