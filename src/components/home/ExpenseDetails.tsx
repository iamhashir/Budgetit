import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Expense } from '../../database/schema';
import { radii, spacing, useDesignSystem } from '../../theme';
import { expenseCategoryColors } from '../../theme/tokens/expense';
import { categoryIcons } from '../expense/categoryIcons';
import { fromDateKey } from '../expense/dates';
import { ExpenseSheet } from '../expense/ExpenseSheet';
import { formatAED } from '../../services/spending';

export function ExpenseDetails({ expense, visible, close }: { expense: Expense | null; visible: boolean; close: () => void }) {
  const {colors,mode}=useDesignSystem();
  const tint=expense ? expenseCategoryColors[mode][expense.category] : colors.primary;
  return <ExpenseSheet visible={visible && expense!==null} title={expense?.category ?? 'Category'} close={close}>
    {expense && <View style={styles.content}>
      <View style={[styles.hero,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.glassBorder}]}>
        <View style={[styles.icon,{backgroundColor:tint+'20'}]}><SymbolView name={categoryIcons[expense.category]} size={30} tintColor={tint}/></View>
        <Text style={{color:colors.mutedText,fontSize:14,fontWeight:'600'}}>{expense.category}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={{color:colors.text,fontSize:34,fontWeight:'800',fontVariant:['tabular-nums']}}>{formatAED(expense.amountCents)}</Text>
      </View>
      <View style={[styles.field,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}><Text style={{color:colors.mutedText,fontSize:13}}>Date</Text><Text style={{color:colors.text,fontSize:16,fontWeight:'700'}}>{fromDateKey(expense.date).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</Text></View>
      {expense.note ? <View style={[styles.field,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}><Text style={{color:colors.text,fontSize:16}}>{expense.note}</Text></View> : null}
    </View>}
  </ExpenseSheet>;
}
const styles=StyleSheet.create({
  content:{gap:spacing.sm,paddingTop:spacing.sm},
  hero:{alignItems:'center',gap:spacing.sm,padding:spacing.md,borderWidth:1,borderRadius:radii.lg},
  icon:{width:56,height:56,borderRadius:radii.md,alignItems:'center',justifyContent:'center'},
  field:{borderWidth:1,borderRadius:radii.md,padding:spacing.md,gap:spacing.xs},
});
