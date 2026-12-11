import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { CATEGORIES, type Category } from '../../database/schema';
import { radii, spacing, useDesignSystem } from '../../theme';
import { expenseCategoryColors } from '../../theme/tokens/expense';
import { MotionPressable } from './MotionPressable';
import { tapFeedback } from './feedback';

const icons = {
  Food: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  Transport: { ios: 'car.fill', android: 'directions_car', web: 'directions_car' },
  Shopping: { ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' },
  Bills: { ios: 'doc.text.fill', android: 'receipt_long', web: 'receipt_long' },
  Health: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
  Other: { ios: 'ellipsis.circle', android: 'more_horiz', web: 'more_horiz' },
} as const;
export function CategorySelector({ value, onChange, disabled }: { value: Category; onChange: (value: Category) => void; disabled: boolean }) {
  const { colors, mode } = useDesignSystem();
  const { width, fontScale } = useWindowDimensions();
  const count = width < 350 || fontScale > 1.3 ? 2 : 3;
  const rows = Array.from({ length: Math.ceil(CATEGORIES.length / count) }, (_, i) => CATEGORIES.slice(i * count, (i + 1) * count));
  return <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup">
    {rows.map((row, index) => <View key={index} style={styles.row}>
      {row.map(category => {
        const active = value === category;
        const tint = expenseCategoryColors[mode][category];
        return <View key={category} style={{ flex: 1, minWidth: 0 }}>
          <MotionPressable accessibilityRole="radio" accessibilityLabel={category} accessibilityState={{ checked: active, disabled }} disabled={disabled}
            onPress={() => { tapFeedback(); onChange(category); }}
            style={[styles.card, { borderColor: active ? tint : colors.border, backgroundColor: active ? colors.primarySoft : colors.surfaceGlassStrong }]}>
            <View style={[styles.icon, { backgroundColor: tint + '20' }]}><SymbolView name={icons[category]} size={24} tintColor={tint}/></View>
            {active && <View pointerEvents="none" style={styles.check}><SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={16} tintColor={tint}/></View>}
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: active ? '800' : '600', textAlign: 'center' }}>{category}</Text>
          </MotionPressable>
        </View>;
      })}
    </View>)}
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  card: { minHeight: 86, borderWidth: 1.5, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, paddingHorizontal: 2 },
  icon: { width: 36, height: 36, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  check: { position: 'absolute', top: 6, right: 6 },
});
