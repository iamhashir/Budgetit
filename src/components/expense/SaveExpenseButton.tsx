import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { radii, spacing, useDesignSystem } from '../../theme';
import { Icon, MotionPress } from './ExpenseUI';
export function SaveExpenseButton({ saving, saved, onPress }: { saving: boolean; saved: boolean; onPress: () => void }) {
  const { colors } = useDesignSystem();
  return <MotionPress label={saving ? 'Saving expense' : saved ? 'Expense saved' : 'Save expense'} onPress={onPress} disabled={saving || saved} style={[styles.button, { shadowColor: colors.bubbleShadow }]}>
    <LinearGradient colors={colors.bubbleGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradient}>
      <View pointerEvents="none" style={[styles.shine, { backgroundColor: colors.bubbleHighlight }]} />
      {saving ? <ActivityIndicator color={colors.activeText} /> : saved ?
        <Animated.View entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)} style={styles.success}>
          <Icon name="check" color={colors.activeText} /><Text accessibilityLiveRegion="polite" style={[styles.label, { color: colors.activeText }]}>Expense saved</Text>
        </Animated.View> :
        <Text style={[styles.label, { color: colors.activeText }]}>Save expense</Text>}
    </LinearGradient>
  </MotionPress>;
}
const styles = StyleSheet.create({
  button: { borderRadius: radii.lg, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  gradient: { minHeight: 56, padding: spacing.md, borderRadius: radii.lg, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  shine: { position: 'absolute', top: 1, left: 24, right: 24, height: 1 },
  success: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  label: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
});
