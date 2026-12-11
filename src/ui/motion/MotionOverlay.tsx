import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { resistedSheetDrag, shouldDismissSheet } from './sheetPhysics';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { motion } from '../../theme';
import { useReducedMotion } from './MotionProvider';

export type OverlayProfile = 'sheet' | 'dialog' | 'menu';
type Props = PropsWithChildren<{
  visible: boolean;
  onDismiss: () => void;
  onClosed?: () => void;
  dismissEnabled?: boolean;
  profile?: OverlayProfile;
  panelStyle?: StyleProp<ViewStyle>;
  backdropColor?: string;
}>;

// Keep the modal mounted through its exit animation. Layout and copy stay caller-owned.
export function MotionOverlay({ visible, onDismiss, onClosed, dismissEnabled = true, profile = 'dialog', panelStyle, backdropColor = '#00000066', children }: Props) {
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
  const drag = useSharedValue(0);
  const closeAllowed = visible && dismissEnabled;
  const dismissRef = useRef({ allowed: closeAllowed, close: onDismiss });
  dismissRef.current = { allowed: closeAllowed, close: onDismiss };
  const requestClose = () => { if(dismissRef.current.allowed) dismissRef.current.close(); };
  const dismissGesture = useSharedValue(false);
  const gesture = Gesture.Pan().enabled(profile==='sheet' && closeAllowed && !reduced)
    .activeOffsetY([-motion.drawer.activation,motion.drawer.activation])
    .failOffsetX([-16,16])
    .onBegin(()=>{cancelAnimation(drag);dismissGesture.value=false;})
    .onUpdate(event=>{drag.value=resistedSheetDrag(event.translationY);})
    .onEnd(event=>{
      if(shouldDismissSheet(event.translationY,event.velocityY)){
        dismissGesture.value=true;
        scheduleOnRN(requestClose);
      }
    })
    .onFinalize(()=>{if(!dismissGesture.value)drag.value=withSpring(0,motion.overlay.spring);});
  useEffect(()=>{if(reduced||!dismissEnabled){cancelAnimation(drag);drag.value=0;}},[reduced,dismissEnabled,drag]);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    wantsVisible.current = visible;
    cancelAnimation(progress);
    cancelAnimation(backdropOpacity);
    if (visible) {
      if (!mounted) {
        progress.value = 0;
        drag.value = 0;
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
        if(profile==='sheet')drag.value=withTiming(Math.max(drag.value,motion.drawer.dismissDistance),{duration:motion.overlay.fadeMs});
        const finishClose = () => { if (!wantsVisible.current) setMounted(false); };
        backdropOpacity.value = withTiming(0, { duration: motion.overlay.fadeMs });
        progress.value = withTiming(0, { duration: motion.overlay.fadeMs }, finished => {
          if (finished) scheduleOnRN(finishClose);
        });
      }
    }
    return () => { cancelAnimation(progress); cancelAnimation(backdropOpacity); };
  }, [visible, mounted, reduced, progress, backdropOpacity, drag, profile]);

  const panelMotion = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.value)),
    transform: [{ translateY: (1 - progress.value) * preset.offset + drag.value }, { scale: preset.scale + (1 - preset.scale) * progress.value }],
  }));
  const dim = useAnimatedStyle(() => ({ opacity: backdropOpacity.value * (1 - Math.min(0.65,Math.max(0,drag.value)/motion.drawer.maxDrag)) }));

  return <Modal visible={mounted} transparent animationType="none" onRequestClose={requestClose}>
    <GestureHandlerRootView style={styles.gestureRoot}>
    <View pointerEvents={visible ? 'auto' : 'none'} style={[styles.root, profile === 'sheet' ? styles.bottom : styles.center]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor }, dim]}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={!closeAllowed} onPress={requestClose} style={StyleSheet.absoluteFill}/>
      <Animated.View accessibilityViewIsModal style={[styles.panel, panelStyle, panelMotion]}><SheetDragContext.Provider value={profile==='sheet'&&!reduced ? gesture : null}>{children}</SheetDragContext.Provider></Animated.View>
    </View>
    </GestureHandlerRootView>
  </Modal>;
}
const SheetDragContext = createContext<ReturnType<typeof Gesture.Pan> | null>(null);

// Drag only from the handle, so scrollable content and keypad presses never compete.
export function SheetDragHandle({ children }: PropsWithChildren) {
  const gesture = useContext(SheetDragContext);
  return gesture ? <GestureDetector gesture={gesture}><View collapsable={false}>{children}</View></GestureDetector> : <View>{children}</View>;
}
const styles = StyleSheet.create({
  gestureRoot:{flex:1},
  root: { flex: 1 },
  bottom: { justifyContent: 'flex-end' },
  center: { justifyContent: 'center', paddingHorizontal: 24 },
  panel: { maxHeight: '90%', flexShrink: 1 },
});
