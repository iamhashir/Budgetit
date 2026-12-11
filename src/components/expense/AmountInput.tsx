import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withSequence, withTiming } from 'react-native-reanimated';
import { motion, radii, spacing, useDesignSystem } from '../../theme';
import { Icon, MotionPress } from './ExpenseUI';

export function AmountInput({ value, onPress, disabled, invalid }: { value: string; onPress: () => void; disabled: boolean; invalid?: boolean }) {
  const { colors } = useDesignSystem();
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!reduce) scale.value = withSequence(withTiming(0.98, { duration: motion.duration.fast }), withSpring(1, motion.spring.snap));
  }, [value, reduce, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <MotionPress label={`Expense amount, AED ${value || '0.00'}, open numeric keypad`} onPress={onPress} disabled={disabled}
    style={[styles.card, { backgroundColor: colors.surfaceGlassStrong, borderColor: invalid ? colors.secondary : colors.border }]}>
    <LinearGradient colors={colors.navInnerGradient} style={StyleSheet.absoluteFill} />
    <View pointerEvents="none" style={[styles.glow, { backgroundColor: colors.glowPurple }]} />
    <View style={styles.body}>
      <View style={styles.labelRow}><Text style={[styles.label, { color: colors.mutedText }]}>Expense amount</Text><Icon name="keypad" color={colors.primary} size={20} /></View>
      <Animated.View style={[styles.numberRow, animated]}>
        <Text style={[styles.currency, { color: colors.mutedText }]}>AED</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.45} style={[styles.amount, { color: colors.text }]}>{value || '0.00'}</Text>
      </Animated.View>
      <LinearGradient colors={colors.bubbleGradient} style={styles.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
    </View>
  </MotionPress>;
}
const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radii.xl, overflow: 'hidden' },
  glow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, right: -70, top: -100 },
  body: { padding: spacing.md, alignItems: 'center', gap: spacing.sm },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { fontSize: 14, fontWeight: '600' },
  numberRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: spacing.sm, width: '100%' },
  currency: { fontSize: 19, fontWeight: '700' },
  amount: { fontSize: 48, fontWeight: '800', letterSpacing: -1.8, fontVariant: ['tabular-nums'], flexShrink: 1 },
  accent: { width: 84, height: 3, borderRadius: radii.pill, marginTop: spacing.xs },
});
