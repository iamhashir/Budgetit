import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Animated from 'react-native-reanimated';
import type { Category } from '../../database/schema';
import { radii, spacing, useDesignSystem } from '../../theme';
import { expenseCategoryColors } from '../../theme/tokens/expense';
import { categoryIcons } from '../expense/categoryIcons';
import { LiquidPressable } from '../../ui/motion';
import { useChartReveal } from '../../ui/motion/useChartReveal';
import { formatAED, type summarizeSpending } from '../../services/spending';

type Props = { categories: ReturnType<typeof summarizeSpending>['categories']; selected: Category | null; onSelect: (category: Category | null) => void };
export function CategoryBreakdown({ categories, selected, onSelect }: Props) {
  const { colors, mode } = useDesignSystem();
  const active = categories.filter(item => item.cents > 0);
  const reveal = useChartReveal(categories.map(item => item.cents).join(','));
  return <View style={[styles.card,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
    <Text accessibilityRole="header" style={[styles.title,{color:colors.text}]}>Spending breakdown</Text>
    <Animated.View accessible accessibilityLabel={active.map(item=>`${item.category}: ${formatAED(item.cents)}, ${Math.round(item.share*100)}%`).join(', ')} style={[styles.track,{backgroundColor:colors.primarySoft},reveal]}>
      {active.map(item=><View key={item.category} style={{flex:item.share,backgroundColor:expenseCategoryColors[mode][item.category]}}/>)}
    </Animated.View>
    {active.map(item=>{
      const tint=expenseCategoryColors[mode][item.category];
      const chosen=selected===item.category;
      return <LiquidPressable key={item.category} profile="subtle" highlightRadius={radii.md} accessibilityRole="button" accessibilityState={{selected:chosen}} accessibilityLabel={`${item.category}, ${formatAED(item.cents)}, ${Math.round(item.share*100)}%`} onPress={()=>onSelect(chosen?null:item.category)} style={[styles.row,{backgroundColor:chosen?colors.primarySoft:colors.transparent}]}>
        <View style={[styles.icon,{backgroundColor:tint+'20'}]}><SymbolView name={categoryIcons[item.category]} size={20} tintColor={tint}/></View>
        <View style={styles.info}>
          <Text style={{color:colors.text,fontWeight:'700',fontSize:14}}>{item.category}</Text>
          <View style={[styles.meter,{backgroundColor:colors.primarySoft}]}><View style={{width:`${item.share*100}%`,height:'100%',backgroundColor:tint,borderRadius:radii.pill}}/></View>
        </View>
        <View style={styles.value}><Text style={{color:colors.text,fontWeight:'700',fontSize:13,fontVariant:['tabular-nums']}}>{formatAED(item.cents)}</Text><Text style={{color:colors.mutedText,fontSize:12}}>{Math.round(item.share*100)}%</Text></View>
      </LiquidPressable>;
    })}
  </View>;
}
const styles=StyleSheet.create({
  card:{borderRadius:radii.lg,borderWidth:1,padding:spacing.md,gap:spacing.sm},
  title:{fontSize:17,fontWeight:'800'},
  track:{flexDirection:'row',height:16,borderRadius:radii.pill,overflow:'hidden',marginVertical:spacing.xs},
  row:{flexDirection:'row',alignItems:'center',gap:spacing.sm,minHeight:48,borderRadius:radii.md,paddingVertical:spacing.xs},
  icon:{width:36,height:36,borderRadius:radii.sm,alignItems:'center',justifyContent:'center'},
  info:{flex:1,minWidth:0,gap:spacing.xs},
  meter:{height:5,borderRadius:radii.pill,overflow:'hidden'},
  value:{alignItems:'flex-end',maxWidth:'47%'},
});
