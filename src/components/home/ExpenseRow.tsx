import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Expense } from '../../database/schema';
import { radii, spacing, useDesignSystem } from '../../theme';
import { expenseCategoryColors } from '../../theme/tokens/expense';
import { categoryIcons } from '../expense/categoryIcons';
import { dateKey, fromDateKey, yesterdayKey } from '../expense/dates';
import { LiquidPressable, tapFeedback } from '../../ui/motion';
import { formatAED } from '../../services/spending';

export function expenseDateLabel(date: string) {
  return date === dateKey(new Date()) ? 'Today' : date === yesterdayKey() ? 'Yesterday' : fromDateKey(date).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
}
export function ExpenseRow({ expense, onPress, onMenu, disabled=false }: { expense: Expense; onPress: () => void; onMenu?:()=>void; disabled?:boolean }) {
  const { colors, mode }=useDesignSystem();
  const tint=expenseCategoryColors[mode][expense.category];
  const date=expenseDateLabel(expense.date);
  function menu(){if(!disabled&&onMenu){tapFeedback();onMenu();}}
  return <View style={[styles.row,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}><LiquidPressable containerStyle={styles.main} profile="subtle" highlightRadius={radii.md} accessibilityRole="button" disabled={disabled} accessibilityState={{disabled}} accessibilityLabel={[expense.category,formatAED(expense.amountCents),date,expense.note].filter(Boolean).join(', ')} onPress={onPress} onLongPress={onMenu?menu:undefined} accessibilityHint={onMenu?'Long press for expense actions':undefined} style={styles.body}>
    <View style={[styles.icon,{backgroundColor:tint+'20'}]}><SymbolView name={categoryIcons[expense.category]} size={22} tintColor={tint}/></View>
    <View style={styles.info}><Text style={{fontWeight:'800',fontSize:15,color:colors.text}}>{expense.category}</Text><Text numberOfLines={2} style={{fontSize:13,color:colors.mutedText}}>{expense.note ? expense.note+' · '+date : date}</Text></View>
    <Text style={[styles.amount,{color:colors.text}]}>{formatAED(expense.amountCents)}</Text>
  </LiquidPressable>
  {onMenu?<LiquidPressable profile="subtle" haptic="none" disabled={disabled} accessibilityRole="button" accessibilityLabel={'More actions, '+expense.category} onPress={menu} style={styles.more}><SymbolView name={{ios:'ellipsis',android:'more_horiz',web:'more_horiz'}} size={22} tintColor={colors.mutedText}/></LiquidPressable>:<SymbolView name={{ios:'chevron.right',android:'chevron_right',web:'chevron_right'}} size={16} tintColor={colors.mutedText}/>}
  </View>;
}
const styles=StyleSheet.create({
  row:{minHeight:64,borderWidth:1,borderRadius:radii.md,flexDirection:'row',alignItems:'center',gap:spacing.xxs,paddingRight:spacing.xs},
  main:{flex:1,minWidth:0},body:{minHeight:64,flexDirection:'row',alignItems:'center',gap:spacing.sm,padding:spacing.sm},more:{minHeight:44,minWidth:44,alignItems:'center',justifyContent:'center'},
  icon:{width:40,height:40,borderRadius:radii.sm,alignItems:'center',justifyContent:'center'},
  info:{flex:1,minWidth:0,gap:spacing.xxs},
  amount:{fontSize:14,fontWeight:'800',fontVariant:['tabular-nums'],maxWidth:'40%'},
});
