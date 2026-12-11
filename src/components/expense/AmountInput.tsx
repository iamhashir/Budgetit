import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { motion, radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable, useReducedMotion } from '../../ui/motion';
import { ExpenseSheet } from './ExpenseSheet';

export function nextAmount(value: string, key: string): string {
  if (key === 'back') return value.slice(0, -1);
  if (key === '.') return value.includes('.') ? value : (value || '0') + '.';
  if (!/^\d$/.test(key)) return value;
  const next = value === '0' ? key : value + key;
  return /^\d{1,10}(?:\.\d{0,2})?$/.test(next) && next.length <= 13 ? next : value;
}
export function AmountInput({ value, disabled, open }: { value: string; disabled: boolean; open: () => void }) {
  const { colors } = useDesignSystem();
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => { if (reduced) scale.value = 1; else scale.value = withSequence(withTiming(motion.contentPulse.scale, { duration: motion.contentPulse.riseMs }), withTiming(1, { duration: motion.contentPulse.settleMs })); }, [value, reduced, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <LiquidPressable profile="standard" haptic="none" highlightRadius={radii.lg} disabled={disabled} accessibilityRole="button" accessibilityLabel={`Expense amount AED ${value || '0.00'}`} accessibilityHint="Open numeric keypad" onPress={open}
    style={[styles.hero, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.glassBorder }]}>
    <Text style={{ color: colors.mutedText, fontSize: 13, fontWeight: '600' }}>Expense amount</Text>
    <Animated.View style={[styles.amountRow, animated]}>
      <Text style={{ color: colors.primary, fontSize: 19, fontWeight: '800' }}>AED</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.45} style={[styles.amount, { color: value ? colors.text : colors.mutedText }]}>{value || '0.00'}</Text>
    </Animated.View>
    <LinearGradient colors={colors.bubbleGradient} style={styles.accent}/>
  </LiquidPressable>;
}
export function NumericKeypad({ visible, value, onChange, close, recent=[], onPreset }: { visible: boolean; value: string; onChange: (key: string) => void; close: () => void; recent?:string[]; onPreset?: (amount:string)=>void }) {
  const { colors } = useDesignSystem();
  return <ExpenseSheet visible={visible} title="Expense amount" close={close}>
    <Text accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit style={[styles.preview, { color: colors.text }]}>AED {value || '0.00'}</Text>
    {recent.length>0&&onPreset&&<View style={styles.recent}><Text style={{color:colors.mutedText,fontSize:13,fontWeight:'600'}}>Recent amounts</Text><View style={styles.recentRow}>{recent.map(amount=><LiquidPressable key={amount} profile="capsule" highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel={'AED '+amount} onPress={()=>onPreset(amount)} style={[styles.preset,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'700',fontVariant:['tabular-nums']}}>{amount}</Text></LiquidPressable>)}</View></View>}
    {['123', '456', '789', '.0⌫'].map(row => <View key={row} style={styles.keyRow}>{Array.from(row).map(key => <View key={key} style={{ flex: 1 }}>
      <LiquidPressable profile="key" highlightRadius={radii.md} accessibilityRole="button" accessibilityLabel={key === '⌫' ? 'Backspace' : key === '.' ? 'Decimal point' : key}
        onPress={() => onChange(key === '⌫' ? 'back' : key)}
        style={[styles.key, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
        <Text style={{ color: colors.text, fontSize: 26, fontWeight: '700' }}>{key}</Text>
      </LiquidPressable>
    </View>)}</View>)}
  </ExpenseSheet>;
}
const styles = StyleSheet.create({
  hero: { borderRadius: radii.lg, borderWidth: 1, minHeight: 116, padding: spacing.md, alignItems: 'center', justifyContent: 'center', gap: 5 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6, maxWidth: '100%' },
  amount: { fontSize: 46, fontWeight: '800', fontVariant: ['tabular-nums'], flexShrink: 1 },
  accent: { width: 84, height: 3, borderRadius: 2 },
  preview: { textAlign: 'center', fontSize: 32, fontWeight: '800', marginVertical: spacing.md, fontVariant: ['tabular-nums'] },
  recent:{gap:spacing.xs,marginBottom:spacing.md},
  recentRow:{flexDirection:'row',flexWrap:'wrap',gap:spacing.sm},
  preset:{minHeight:44,borderRadius:radii.pill,paddingHorizontal:spacing.md,alignItems:'center',justifyContent:'center'},
  keyRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  key: { minHeight: 58, borderRadius: radii.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
