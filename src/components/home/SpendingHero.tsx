import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { radii, spacing, useDesignSystem } from '../../theme';
import { formatAED, type Month } from '../../services/spending';
import { useChartReveal } from '../../ui/motion';

export function SpendingHero({ total, daily, period }: { total: number; daily: number[]; period: Month }) {
  const { colors } = useDesignSystem();
  const max = Math.max(1, ...daily);
  const reveal = useChartReveal(daily.join(','));
  const today = new Date();
  const isCurrent = period.year === today.getFullYear() && period.month === today.getMonth() + 1;
  return <View style={[styles.card, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.glassBorder }]}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}><LinearGradient colors={colors.navInnerGradient} style={StyleSheet.absoluteFill}/></View>
    <Text style={[styles.label, { color: colors.mutedText }]}>Total spending</Text>
    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={[styles.total, { color: colors.text }]}>{formatAED(total)}</Text>
    <LinearGradient colors={colors.bubbleGradient} style={styles.accent}/>
    <Text style={{ color: colors.mutedText, fontSize: 13, fontWeight: '600' }}>{isCurrent ? 'This month' : new Date(period.year, period.month - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
    <Animated.View accessible accessibilityLabel={daily.map((cents, i) => cents ? `${i+1}: ${formatAED(cents)}` : '').filter(Boolean).join(', ') || formatAED(0)} style={[styles.chart, reveal]}>
      {daily.map((cents, i) => <View key={i} style={styles.barSlot}>
        {cents > 0 ? <LinearGradient colors={colors.bubbleGradient} start={{x:0,y:0}} end={{x:0,y:1}} style={[styles.bar, { height: Math.max(3, 76 * cents / max) }]}/> : <View style={[styles.bar, { height: 2, backgroundColor: colors.border }]}/>}
      </View>)}
    </Animated.View>
    <View style={styles.axis}><Text style={{color: colors.mutedText, fontSize:12}}>1</Text><Text style={{color: colors.mutedText, fontSize:12}}>{Math.ceil(daily.length / 2)}</Text><Text style={{color: colors.mutedText, fontSize:12}}>{daily.length}</Text></View>
  </View>;
}
const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radii.lg, padding: spacing.md, overflow: 'hidden', gap: spacing.xs },
  label: { fontSize: 14, fontWeight: '600' },
  total: { fontSize: 38, fontWeight: '800', fontVariant: ['tabular-nums'] },
  accent: { width: 84, height: 3, borderRadius: radii.pill },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xxs, height: 76, marginTop: spacing.md },
  barSlot: { flex: 1, minWidth: 0, justifyContent: 'flex-end' },
  bar: { width: '100%', borderTopLeftRadius: radii.sm, borderTopRightRadius: radii.sm },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
});
