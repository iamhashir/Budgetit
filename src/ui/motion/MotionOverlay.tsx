import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { motion } from '../../theme';
import { useReducedMotion } from './MotionProvider';

export type OverlayProfile = 'dialog' | 'menu';
type Props = PropsWithChildren<{
  visible: boolean;
  onDismiss: () => void;
  onClosed?: () => void;
  dismissEnabled?: boolean;
  profile?: OverlayProfile;
  panelStyle?: StyleProp<ViewStyle>;
  backdropColor?: string;
  /** Render inside an existing native modal, avoiding nested modal windows. */
  inline?: boolean;
}>;

// Keep the modal mounted through its exit animation. Layout and copy stay caller-owned.
export function MotionOverlay({ visible, onDismiss, onClosed, dismissEnabled = true, profile = 'dialog', panelStyle, backdropColor = '#00000066', inline=false, children }: Props) {
  const reduced = useReducedMotion();
  const preset = motion.overlay[profile];
  const [mounted, setMounted] = useState(visible);
  const previouslyMounted = useRef(visible);
  useEffect(() => {
    if (previouslyMounted.current && !mounted && !visible) onClosed?.();
    previouslyMounted.current = mounted;
  }, [mounted, visible, onClosed]);
  const wantsVisible = useRef(visible);
  const progress = useSharedValue(0);
  const closeAllowed = visible && dismissEnabled;
  const dismissRef = useRef({ allowed: closeAllowed, close: onDismiss });
  dismissRef.current = { allowed: closeAllowed, close: onDismiss };
  const requestClose = () => { if(dismissRef.current.allowed) dismissRef.current.close(); };
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    wantsVisible.current = visible;
    cancelAnimation(progress);
    cancelAnimation(backdropOpacity);
    if (visible) {
      if (!mounted) {
        progress.value = 0;
        backdropOpacity.value = 0;
        setMounted(true);
      } else {
        progress.value = reduced ? 1 : withSpring(1, motion.overlay.spring);
        backdropOpacity.value = reduced ? 1 : withTiming(1, { duration: motion.overlay.fadeMs });
      }
    } else if (mounted) {
      if (reduced) {
        progress.value = 0;
        backdropOpacity.value = 0;
        setMounted(false);
      } else {
        const finishClose = () => { if (!wantsVisible.current) setMounted(false); };
        backdropOpacity.value = withTiming(0, { duration: motion.overlay.fadeMs });
        progress.value = withTiming(0, { duration: motion.overlay.fadeMs }, finished => {
          if (finished) scheduleOnRN(finishClose);
        });
      }
    }
    return () => { cancelAnimation(progress); cancelAnimation(backdropOpacity); };
  }, [visible, mounted, reduced, progress, backdropOpacity]);

  const panelMotion = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.value)),
    transform: [{ translateY: (1 - progress.value) * preset.offset }, { scale: preset.scale + (1 - preset.scale) * progress.value }],
  }));
  const dim = useAnimatedStyle(() => ({ opacity: backdropOpacity.value }));

  if(!mounted)return null;
  const content=<View pointerEvents={inline||visible ? 'auto' : 'none'} style={[styles.root, styles.center,inline&&styles.inline]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor }, dim]}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={!closeAllowed} onPress={requestClose} style={StyleSheet.absoluteFill}/>
      <Animated.View accessibilityViewIsModal style={[styles.panel, panelStyle, panelMotion]}>{children}</Animated.View>
    </View>;
  return inline?content:<Modal visible={mounted} transparent animationType="none" onRequestClose={requestClose}>{content}</Modal>;
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  inline: {...StyleSheet.absoluteFill,zIndex:1},
  center: { justifyContent: 'center', paddingHorizontal: 24 },
  panel: { maxHeight: '90%', flexShrink: 1 },
});
