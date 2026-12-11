import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { radii, spacing, useDesignSystem } from '../../theme';
import { MotionPressable } from './MotionPressable';
import { ExpenseSheet } from './ExpenseSheet';
import { tapFeedback, useReducedMotion } from './feedback';

export function nextAmount(value: string, key: string): string {
  if (key === 'back') return value.slice(0, -1);
  if (key === '.') return value.includes('.') ? value : (value || '0') + '.';
  if (!/^\d$/.test(key)) return value;
  const next = value === '0' ? key : value + key;
  return /^\d{1,10}(?:\.\d{0,2})?$/.test(next) && next.length <= 13 && Number(next) <= 1_000_000_000 ? next : value;
}
export function AmountInput({ value, disabled, open }: { value: string; disabled: boolean; open: () => void }) {
  const { colors } = useDesignSystem();
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => { if (!reduced) scale.value = withSequence(withTiming(1.025, { duration: 65 }), withTiming(1, { duration: 100 })); }, [value, reduced, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <MotionPressable disabled={disabled} accessibilityRole="button" accessibilityLabel={`Expense amount AED ${value || '0.00'}`} accessibilityHint="Open numeric keypad" onPress={open}
    style={[styles.hero, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.glassBorder }]}>
    <Text style={{ color: colors.mutedText, fontSize: 13, fontWeight: '500' }}>Expense amount</Text>
    <Animated.View style={[styles.amountRow, animated]}>
      <Text style={{ color: colors.primary, fontSize: 17, fontWeight: '600' }}>AED</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.45} style={[styles.amount, { color: value ? colors.text : colors.mutedText }]}>{(value || '0.00').split('.')[0]}{(value || '0.00').includes('.') && <Text style={{color:colors.mutedText,fontSize:40}}>.{(value || '0.00').split('.')[1]}</Text>}</Text>
    </Animated.View>
    <LinearGradient colors={colors.bubbleGradient} style={styles.accent}/>
  </MotionPressable>;
}
export function NumericKeypad({ visible, value, onChange, close }: { visible: boolean; value: string; onChange: (key: string) => void; close: () => void }) {
  const { colors } = useDesignSystem();
  return <ExpenseSheet visible={visible} title="Expense amount" close={close}>
    <Text accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit style={[styles.preview, { color: colors.text }]}>AED {value || '0.00'}</Text>
    {['123', '456', '789', '.0⌫'].map(row => <View key={row} style={styles.keyRow}>{Array.from(row).map(key => <View key={key} style={{ flex: 1 }}>
      <MotionPressable accessibilityRole="button" accessibilityLabel={key === '⌫' ? 'Backspace' : key === '.' ? 'Decimal point' : key}
        onPress={() => { tapFeedback(); onChange(key === '⌫' ? 'back' : key); }}
        style={[styles.key, { backgroundColor: colors.surfaceGlass, borderColor: colors.border }]}>
        <Text style={{ color: colors.text, fontSize: 25, fontWeight: '500' }}>{key}</Text>
      </MotionPressable>
    </View>)}</View>)}
  </ExpenseSheet>;
}
const styles = StyleSheet.create({
  hero: { borderRadius: radii.lg, borderWidth: 1, minHeight: 138, padding: spacing.md, alignItems: 'center', justifyContent: 'center', gap: 5 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6, maxWidth: '100%' },
  amount: { fontSize: 54, letterSpacing: -2, fontWeight: '700', fontVariant: ['tabular-nums'], flexShrink: 1 },
  accent: { width: 28, height: 3, borderRadius: 2 },
  preview: { textAlign: 'center', fontSize: 40, letterSpacing: -1.5, fontWeight: '700', marginVertical: spacing.md, fontVariant: ['tabular-nums'] },
  keyRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  key: { minHeight: 52, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
});
