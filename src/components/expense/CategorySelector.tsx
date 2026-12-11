import { StyleSheet, Text, View } from 'react-native';
import { CATEGORIES, type Category } from '../../database/schema';
import { radii, spacing, useDesignSystem } from '../../theme';
import { Icon, MotionPress, haptic, type icons } from './ExpenseUI';

const visuals: Record<Category, { icon: keyof typeof icons; light: string; dark: string }> = {
  Food: { icon: 'food', light: '#A65A08', dark: '#F5B75E' },
  Transport: { icon: 'transport', light: '#275BB2', dark: '#83B6FF' },
  Shopping: { icon: 'shopping', light: '#AD2869', dark: '#F18BC1' },
  Bills: { icon: 'bills', light: '#7044B2', dark: '#BAA0FF' },
  Health: { icon: 'health', light: '#137655', dark: '#6CE3B0' },
  Other: { icon: 'other', light: '#52627B', dark: '#BAC5D9' },
};
export function CategorySelector({ value, onChange, disabled }: { value: Category; onChange: (value: Category) => void; disabled: boolean }) {
  const { colors, mode } = useDesignSystem();
  return <View>
    <Text accessibilityRole="header" style={[styles.label, { color: colors.text }]}>Category</Text>
    <View accessibilityRole="radiogroup" style={styles.grid}>
      {CATEGORIES.map(item => {
        const selected = item === value;
        const visual = visuals[item];
        const tint = visual[mode];
        return <MotionPress key={item} role="radio" label={item} selected={selected} disabled={disabled} onPress={() => { haptic(); onChange(item); }}
          style={[styles.tile, { borderColor: selected ? tint : colors.border, backgroundColor: selected ? colors.primarySoft : colors.surfaceGlassStrong, borderWidth: selected ? 2 : 1 }]}>
          <View style={styles.tileInner}>
            <View style={[styles.icon, { backgroundColor: tint + '20' }]}><Icon name={visual.icon} color={tint} /></View>
            <Text style={[styles.name, { color: colors.text, fontWeight: selected ? '800' : '600' }]}>{item}</Text>
            {selected && <View style={styles.check}><Icon name="check" size={14} color={tint} /></View>}
          </View>
        </MotionPress>;
      })}
    </View>
  </View>;
}
const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '800', marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm },
  tile: { width: '31.5%', minHeight: 82, borderRadius: radii.md },
  tileInner: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, gap: spacing.xs },
  icon: { width: 34, height: 34, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 13, textAlign: 'center' },
  check: { position: 'absolute', top: 4, right: 4 },
});
