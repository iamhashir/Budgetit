import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { radii, spacing, useDesignSystem } from '../../theme';
import { ExpenseSheet, haptic, Icon, MotionPress } from './ExpenseUI';

export function nextAmount(value: string, key: string): string {
  if (key === 'delete') return value.slice(0, -1);
  if (key === '.') return value.includes('.') ? value : (value || '0') + '.';
  if (!/^\d$/.test(key)) return value;
  if (value.includes('.') && (value.split('.')[1]?.length ?? 0) >= 2) return value;
  const next = value === '0' ? key : value + key;
  return next.length <= 12 ? next : value;
}

export function NumericKeypad({ visible, value, onKey, onClose }: { visible: boolean; value: string; onKey: (key: string) => void; onClose: () => void }) {
  const { colors } = useDesignSystem();
  return <ExpenseSheet visible={visible} title="Expense amount" onClose={onClose}>
    <Text accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit style={[styles.amount, { color: colors.text }]}>AED {value || '0.00'}</Text>
    <View style={styles.grid}>
      {['1','2','3','4','5','6','7','8','9','.','0','delete'].map(key =>
        <MotionPress key={key} label={key === 'delete' ? 'Backspace' : key === '.' ? 'Decimal point' : key}
          onPress={() => { haptic(); onKey(key); }}
          style={[styles.key, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
          <View style={styles.keyInner}>{key === 'delete' ? <Icon name="backspace" color={colors.text} /> : <Text style={[styles.digit, { color: colors.text }]}>{key}</Text>}</View>
        </MotionPress>)}
    </View>
    <MotionPress label="Done" onPress={onClose} style={styles.done}>
      <LinearGradient colors={colors.bubbleGradient} style={styles.doneInner}><Text style={[styles.doneText, { color: colors.activeText }]}>Done</Text></LinearGradient>
    </MotionPress>
  </ExpenseSheet>;
}
const styles = StyleSheet.create({
  amount: { fontSize: 35, fontWeight: '800', textAlign: 'center', marginVertical: spacing.md, fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm },
  key: { width: '31.5%', minHeight: 58, borderWidth: 1, borderRadius: radii.md },
  keyInner: { alignItems: 'center', justifyContent: 'center', minHeight: 58 },
  digit: { fontSize: 27, fontWeight: '700' },
  done: { borderRadius: radii.md, overflow: 'hidden', marginTop: spacing.md },
  doneInner: { minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  doneText: { fontSize: 17, fontWeight: '800' },
});
