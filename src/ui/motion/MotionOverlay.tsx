import { useEffect, type PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { motion } from '../../theme';
import { useReducedMotion } from './MotionProvider';

export type OverlayProfile = 'sheet' | 'dialog' | 'menu';
type Props = PropsWithChildren<{
  visible: boolean;
  onDismiss: () => void;
  profile?: OverlayProfile;
  panelStyle?: StyleProp<ViewStyle>;
  backdropColor?: string;
}>;

// Shared overlay entrance + native fade dismissal. Layout and copy remain caller-owned.
// A menu profile is a centered overlay; anchored menus can use the same tokens separately.
export function MotionOverlay({ visible, onDismiss, profile = 'dialog', panelStyle, backdropColor = '#00000066', children }: Props) {
  const reduced = useReducedMotion();
  const preset = motion.overlay[profile];
  const progress = useSharedValue(0);
  useEffect(() => {
    if (!visible) { cancelAnimation(progress); progress.value = 0; }
    else if (reduced) { cancelAnimation(progress); progress.value = 1; }
  }, [visible, reduced, progress]);
  const panelMotion = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.value)),
    transform: [{ translateY: (1 - progress.value) * preset.offset }, { scale: preset.scale + (1 - preset.scale) * progress.value }],
  }));
  const backdropOpacity = useSharedValue(0);
  useEffect(() => {
    if (!visible) { cancelAnimation(backdropOpacity); backdropOpacity.value = 0; }
    else if (reduced) backdropOpacity.value = 1;
  }, [visible, reduced, backdropOpacity]);
  const dim = useAnimatedStyle(() => ({ opacity: backdropOpacity.value }));

  return <Modal visible={visible} transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={onDismiss}
    onShow={() => {
      progress.value = reduced ? 1 : withSpring(1, motion.overlay.spring);
      backdropOpacity.value = reduced ? 1 : withTiming(1, { duration: motion.overlay.fadeMs });
    }}>
    <View style={[styles.root, profile === 'sheet' ? styles.bottom : styles.center]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor }, dim]}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onDismiss} style={StyleSheet.absoluteFill}/>
      <Animated.View accessibilityViewIsModal style={[styles.panel, panelStyle, panelMotion]}>{children}</Animated.View>
    </View>
  </Modal>;
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  bottom: { justifyContent: 'flex-end' },
  center: { justifyContent: 'center', paddingHorizontal: 24 },
  panel: { maxHeight: '90%', flexShrink: 1 },
});
