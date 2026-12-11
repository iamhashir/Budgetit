import type { ComponentProps, PropsWithChildren } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { motion, radii, spacing, useDesignSystem } from '../../theme';

type IconName = ComponentProps<typeof SymbolView>['name'];
export const icons = {
  keypad: { ios: 'number', android: 'dialpad', web: 'dialpad' },
  food: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  transport: { ios: 'car.fill', android: 'directions_car', web: 'directions_car' },
  shopping: { ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' },
  bills: { ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' },
  health: { ios: 'heart', android: 'favorite', web: 'favorite' },
  other: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  note: { ios: 'square.and.pencil', android: 'edit_note', web: 'edit_note' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  left: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  right: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  down: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  up: { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' },
  backspace: { ios: 'delete.left', android: 'backspace', web: 'backspace' },
  history: { ios: 'clock', android: 'history', web: 'history' },
} as const satisfies Record<string, IconName>;

export function Icon({ name, color, size = 22 }: { name: keyof typeof icons; color: string; size?: number }) {
  return <SymbolView name={icons[name]} tintColor={color} size={size} />;
}
export function haptic(kind: 'selection' | 'success' | 'error' = 'selection') {
  const result = kind === 'selection' ? Haptics.selectionAsync() :
    Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  void result.catch(() => {});
}
export function MotionPress({ children, onPress, disabled = false, label, selected, expanded, style, role = 'button' }: PropsWithChildren<{
  onPress: () => void; disabled?: boolean; label: string; selected?: boolean; expanded?: boolean;
  style?: StyleProp<ViewStyle>; role?: 'button' | 'radio';
}>) {
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[style, animated]}>
      <Pressable accessibilityRole={role} accessibilityLabel={label}
        accessibilityState={{ disabled, ...(role === 'radio' ? { checked: selected } : { selected }), expanded }}
        disabled={disabled} onPress={onPress}
        onPressIn={() => { if (!reduce) scale.value = withTiming(0.96, { duration: motion.duration.pressIn }); }}
        onPressOut={() => { scale.value = reduce ? 1 : withSpring(1, motion.spring.pressRelease); }}
        style={styles.press}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function ExpenseSheet({ visible, title, onClose, children }: PropsWithChildren<{ visible: boolean; title: string; onClose: () => void }>) {
  const { colors } = useDesignSystem();
  const reduce = useReducedMotion();
  return <Modal visible={visible} transparent animationType={reduce ? 'none' : 'slide'} onRequestClose={onClose}>
    <View style={styles.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={onClose} style={StyleSheet.absoluteFill} />
      <SafeAreaView edges={['bottom', 'left', 'right']} accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.sheetHeader}>
          <Text accessibilityRole="header" style={[styles.sheetTitle, { color: colors.text }]}>{title}</Text>
          <MotionPress label="Close" onPress={onClose} style={styles.close}><Icon name="close" color={colors.text} /></MotionPress>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" bounces={false} contentContainerStyle={styles.sheetBody}>{children}</ScrollView>
      </SafeAreaView>
    </View>
  </Modal>;
}
const styles = StyleSheet.create({
  press: { flex: 1, justifyContent: 'center', minHeight: 44 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.48)' },
  sheet: { maxHeight: '90%', borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, borderWidth: 1, padding: spacing.md, paddingBottom: spacing.sm },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  sheetTitle: { fontSize: 22, fontWeight: '800', flex: 1 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  sheetBody: { paddingBottom: spacing.md },
});
