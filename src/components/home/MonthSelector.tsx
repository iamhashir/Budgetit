import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { accessibility, radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';
import { currentMonth, monthLabel, shiftMonth, type Month } from '../../services/spending';

export function MonthSelector({ period, onChange }: { period: Month; onChange: (period: Month) => void }) {
  const { colors } = useDesignSystem();
  const current = currentMonth();
  const atCurrent = period.year === current.year && period.month === current.month;
  return <View style={[styles.row, {backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border}]}>
    <LiquidPressable profile="subtle" highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel="Previous month" disabled={period.year === 1900 && period.month === 1} onPress={() => onChange(shiftMonth(period, -1))} style={styles.arrow}>
      <SymbolView name={{ios:'chevron.left',android:'chevron_left',web:'chevron_left'}} size={22} tintColor={colors.primary}/>
    </LiquidPressable>
    <LiquidPressable profile="capsule" highlightRadius={radii.pill} containerStyle={styles.center} disabled={atCurrent} accessibilityRole="button" accessibilityLabel={monthLabel(period) + ', This month'} onPress={() => onChange(current)} style={styles.label}>
      <SymbolView name={{ios:'calendar',android:'calendar_today',web:'calendar_today'}} size={18} tintColor={colors.primary}/>
      <Text style={{color:colors.text,fontWeight:'800',fontSize:15,flexShrink:1,textAlign:'center'}}>{monthLabel(period)}</Text>
    </LiquidPressable>
    <LiquidPressable profile="subtle" highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel="Next month" disabled={period.year === 9999 && period.month === 12} onPress={() => onChange(shiftMonth(period, 1))} style={styles.arrow}>
      <SymbolView name={{ios:'chevron.right',android:'chevron_right',web:'chevron_right'}} size={22} tintColor={colors.primary}/>
    </LiquidPressable>
  </View>;
}
const styles=StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center',borderWidth:1,borderRadius:radii.pill,paddingHorizontal:spacing.xs},
  arrow:{minWidth:accessibility.minimumTouchTarget,minHeight:accessibility.minimumTouchTarget,alignItems:'center',justifyContent:'center'},
  center:{flex:1,minWidth:0},
  label:{flexDirection:'row',gap:spacing.sm,alignItems:'center',justifyContent:'center',minHeight:accessibility.minimumTouchTarget},
});
