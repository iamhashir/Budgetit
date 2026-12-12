import { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { LiquidPressable } from '../../ui/motion';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Expense } from '../../database/schema';
import { radii, spacing, useDesignSystem } from '../../theme';
import { expenseCategoryColors } from '../../theme/tokens/expense';
import { categoryIcons } from '../expense/categoryIcons';
import { fromDateKey } from '../expense/dates';
import { ExpenseSheet } from '../expense/ExpenseSheet';
import { formatAED } from '../../services/spending';

export function ExpenseDetails({ expense, visible, close, onClosed, edit, remove, busy, error, confirmDelete=false }: { expense: Expense | null; visible: boolean; close: () => void; onClosed: () => void; edit: () => void; remove: () => void; busy: boolean; error: string; confirmDelete?:boolean }) {
  const [confirm,setConfirm]=useState(false);
  useEffect(()=>{if(visible)setConfirm(confirmDelete);},[visible,expense?.id,confirmDelete]);
  const {colors,mode}=useDesignSystem();
  const tint=expense ? expenseCategoryColors[mode][expense.category] : colors.primary;
  return <ExpenseSheet visible={visible && expense!==null} title={expense?.category ?? 'Category'} close={close} onClosed={onClosed} dismissEnabled={!busy}>
    {expense && <View style={styles.content}>
      <View style={[styles.hero,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.glassBorder}]}>
        <View style={[styles.icon,{backgroundColor:tint+'20'}]}><SymbolView name={categoryIcons[expense.category]} size={30} tintColor={tint}/></View>
        <Text style={{color:colors.mutedText,fontSize:14,fontWeight:'600'}}>{expense.category}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={{color:colors.text,fontSize:34,fontWeight:'800',fontVariant:['tabular-nums']}}>{formatAED(expense.amountCents)}</Text>
      </View>
      <View style={[styles.field,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}><Text style={{color:colors.mutedText,fontSize:13}}>Date</Text><Text style={{color:colors.text,fontSize:16,fontWeight:'700'}}>{fromDateKey(expense.date).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</Text></View>
      {expense.note ? <View style={[styles.field,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}><Text style={{color:colors.text,fontSize:16}}>{expense.note}</Text></View> : null}
      {error ? <Text accessibilityRole="alert" style={{color:colors.danger}}>{error}</Text>:null}
      {confirm ? <View style={[styles.field,{backgroundColor:colors.dangerSoft,borderColor:colors.danger}]}>
        <Text style={{color:colors.text,fontWeight:'800'}}>Delete expense?</Text>
        <Text style={{color:colors.mutedText}}>You can undo your last deletion while this screen is open.</Text>
        <LiquidPressable profile="capsule" disabled={busy} accessibilityRole="button" onPress={remove} style={styles.action}><Text style={{color:colors.danger,fontWeight:'800'}}>{busy?'Deleting…':'Delete expense'}</Text></LiquidPressable>
        <LiquidPressable profile="subtle" disabled={busy} accessibilityRole="button" onPress={()=>setConfirm(false)} style={styles.action}><Text style={{color:colors.text,fontWeight:'700'}}>Cancel</Text></LiquidPressable>
      </View>:<>
        <LiquidPressable profile="capsule" highlightRadius={radii.md} disabled={busy} accessibilityRole="button" onPress={edit} style={styles.primary}>
          <LinearGradient colors={colors.bubbleGradient} style={styles.action}><Text style={{color:colors.activeText,fontWeight:'800'}}>Edit expense</Text></LinearGradient>
        </LiquidPressable>
        <LiquidPressable profile="subtle" highlightRadius={radii.md} disabled={busy} accessibilityRole="button" onPress={()=>setConfirm(true)} style={[styles.action,{borderWidth:1,borderColor:colors.border,borderRadius:radii.md}]}><SymbolView name={{ios:'trash',android:'delete',web:'delete'}} size={20} tintColor={colors.danger}/><Text style={{color:colors.danger,fontWeight:'700'}}>Delete expense</Text></LiquidPressable>
      </>}
    </View>}
  </ExpenseSheet>;
}
const styles=StyleSheet.create({
  primary:{borderRadius:radii.md,overflow:'hidden'},
  action:{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.sm,padding:spacing.sm},
  content:{gap:spacing.sm,paddingTop:spacing.sm},
  hero:{alignItems:'center',gap:spacing.sm,padding:spacing.md,borderWidth:1,borderRadius:radii.lg},
  icon:{width:56,height:56,borderRadius:radii.md,alignItems:'center',justifyContent:'center'},
  field:{borderWidth:1,borderRadius:radii.md,padding:spacing.md,gap:spacing.xs},
});
