import { ScrollView,StyleSheet,Text,View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Expense } from '../../database/schema';
import type { ExpenseMenuAction } from '../../hooks/useExpenseMenu';
import { formatAED } from '../../services/spending';
import { radii,spacing,useDesignSystem } from '../../theme';
import { expenseCategoryColors } from '../../theme/tokens/expense';
import { categoryIcons } from '../expense/categoryIcons';
import { LiquidPressable,MotionOverlay } from '../../ui/motion';

const items=[
 {action:'details',label:'View details',icon:{ios:'receipt',android:'receipt_long',web:'receipt_long'}},
 {action:'edit',label:'Edit expense',icon:{ios:'pencil',android:'edit',web:'edit'}},
 {action:'repeat',label:'Repeat expense',icon:{ios:'doc.on.doc',android:'content_copy',web:'content_copy'}},
 {action:'delete',label:'Delete expense',icon:{ios:'trash',android:'delete',web:'delete'}},
] as const;
export function ExpenseContextMenu({expense,visible,close,onClosed,choose}:{expense:Expense|null;visible:boolean;close:()=>void;onClosed:()=>void;choose:(action:ExpenseMenuAction)=>void}){
  const {colors,mode}=useDesignSystem();
  return <MotionOverlay visible={visible&&!!expense} profile="menu" onDismiss={close} onClosed={onClosed} panelStyle={styles.panel}>
    {expense&&<ScrollView bounces={false} style={[styles.menu,{backgroundColor:colors.surface,borderColor:colors.glassBorder}]} contentContainerStyle={styles.content}>
      <View style={[styles.preview,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
        <SymbolView name={categoryIcons[expense.category]} size={26} tintColor={expenseCategoryColors[mode][expense.category]}/>
        <View style={styles.info}><Text style={{color:colors.text,fontWeight:'800'}}>{expense.category}</Text>{expense.note?<Text numberOfLines={2} style={{color:colors.mutedText}}>{expense.note}</Text>:null}<Text style={{color:colors.text,fontWeight:'700',fontVariant:['tabular-nums']}}>{formatAED(expense.amountCents)}</Text></View>
      </View>
      {items.map(item=><View key={item.action}>{item.action==='delete'&&<View style={{height:1,backgroundColor:colors.border,marginVertical:spacing.xs}}/>}<LiquidPressable profile="subtle" highlightRadius={radii.md} accessibilityRole="button" onPress={()=>choose(item.action)} style={styles.action}><SymbolView name={item.icon} size={22} tintColor={item.action==='delete'?colors.danger:colors.primary}/><Text style={{color:item.action==='delete'?colors.danger:colors.text,fontSize:16,fontWeight:'600',flex:1}}>{item.label}</Text></LiquidPressable></View>)}
    </ScrollView>}
  </MotionOverlay>;
}
const styles=StyleSheet.create({panel:{width:'100%',maxWidth:380,alignSelf:'center'},menu:{borderRadius:radii.lg,borderWidth:1,flexShrink:1},content:{padding:spacing.sm},preview:{flexDirection:'row',gap:spacing.md,alignItems:'center',padding:spacing.md,borderWidth:1,borderRadius:radii.md,marginBottom:spacing.sm},info:{flex:1,minWidth:0,gap:spacing.xs},action:{minHeight:48,paddingHorizontal:spacing.md,paddingVertical:spacing.sm,flexDirection:'row',alignItems:'center',gap:spacing.md}});
