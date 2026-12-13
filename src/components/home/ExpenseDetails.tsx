import { useEffect,useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { LiquidPressable,MotionOverlay } from '../../ui/motion';
import { ScrollView,StyleSheet,Text,View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { expenseTitle,type Expense } from '../../database/schema';
import { components,radii,spacing,useDesignSystem } from '../../theme';
import { categoryColor } from '../../theme/tokens/expense';
import { categoryIcon } from '../expense/categoryIcons';
import { fromDateKey } from '../expense/dates';
import { ExpenseSheet } from '../expense/ExpenseSheet';
import { formatAED } from '../../services/spending';
import { GlassFinish,glassSurface } from '../../ui/surfaces/GlassFinish';

export function ExpenseDetails({expense,visible,close,onClosed,edit,remove,busy,error,confirmDelete=false}:{
  expense:Expense|null;visible:boolean;close:()=>void;onClosed:()=>void;edit:()=>void;remove:()=>void;busy:boolean;error:string;confirmDelete?:boolean;
}){
  const [confirm,setConfirm]=useState(false);
  const [alertActive,setAlertActive]=useState(false);
  useEffect(()=>{
    if(visible&&confirmDelete){setAlertActive(true);setConfirm(true);}
    else {setConfirm(false);setAlertActive(false);}
  },[visible,expense?.id,confirmDelete]);
  const {colors,mode}=useDesignSystem();
  const tint=expense?categoryColor(mode,expense.category):colors.primary;
  const dismissAlert=()=>{if(!busy)setConfirm(false);};
  const openAlert=()=>{if(!busy){setAlertActive(true);setConfirm(true);}};
  const alert=alertActive?{
    onBack:dismissAlert,
    content:<MotionOverlay inline visible={confirm&&visible} dismissEnabled={!busy} onDismiss={dismissAlert} onClosed={()=>setAlertActive(false)} backdropColor={colors.material.alertScrim} panelStyle={styles.dialogWidth}>
      <View style={[styles.dialog,glassSurface(colors.material,radii.xl,colors.material.edge,'panel')]}>
        <GlassFinish radius={radii.xl}/>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.dialogContent}>
          <View style={[styles.alertIcon,{backgroundColor:colors.dangerSoft}]}><Ionicons name="trash-outline" size={components.details.alertIconSize} color={colors.danger}/></View>
          <Text accessibilityRole="header" style={[styles.dialogTitle,{color:colors.text}]}>Delete expense?</Text>
          {expense&&<Text style={[styles.dialogAmount,{color:colors.text}]}>{expenseTitle(expense)} · {formatAED(expense.amountCents)}</Text>}
          <Text style={[styles.message,{color:colors.mutedText}]}>You can undo your last deletion while this screen is open.</Text>
          {error?<Text accessibilityRole="alert" style={{color:colors.danger}}>{error}</Text>:null}
          <View style={styles.actions}>
            <LiquidPressable containerStyle={styles.actionSlot} profile="capsule" highlightRadius={radii.md} disabled={busy} accessibilityRole="button" onPress={dismissAlert} style={[styles.action,glassSurface(colors.material,radii.md)]}>
              <Text style={{color:colors.text,fontWeight:'700',textAlign:'center'}}>Cancel</Text>
            </LiquidPressable>
            <LiquidPressable containerStyle={styles.actionSlot} profile="capsule" highlightRadius={radii.md} disabled={busy} accessibilityRole="button" accessibilityState={{disabled:busy,busy}} onPress={remove} style={[styles.action,glassSurface(colors.material,radii.md,colors.danger),{backgroundColor:colors.dangerSoft}]}>
              <Text style={{color:colors.danger,fontWeight:'800',textAlign:'center'}}>{busy?'Deleting…':'Delete expense'}</Text>
            </LiquidPressable>
          </View>
        </ScrollView>
      </View>
    </MotionOverlay>,
  }:undefined;
  return <ExpenseSheet visible={visible&&expense!==null} title={expense?expenseTitle(expense):'Expense'} close={close} onClosed={onClosed} dismissEnabled={!busy&&!alertActive} profile="details" overlay={alert}>
    {expense&&<View style={styles.content}>
      <View style={[styles.hero,glassSurface(colors.material,radii.lg,colors.material.edge,'panel')]}>
        <GlassFinish radius={radii.lg}/>
        <View style={styles.summaryRow}>
          <View style={[styles.icon,{backgroundColor:tint+'20'}]}><Ionicons name={categoryIcon(expense.category)} size={components.details.iconSize} color={tint}/></View>
          <View style={styles.summaryText}><Text style={{color:colors.mutedText,fontWeight:'600'}}>{expense.category}</Text><Text style={[styles.amount,{color:colors.text}]}>{formatAED(expense.amountCents)}</Text></View>
        </View>
        <View style={[styles.divider,{backgroundColor:colors.material.divider}]}/>
        <View style={styles.field}><Ionicons name="calendar-outline" size={components.entry.field.iconSize} color={colors.primary}/><View style={styles.summaryText}><Text style={{color:colors.mutedText,fontSize:13}}>Date</Text><Text style={{color:colors.text,fontSize:16,fontWeight:'700'}}>{fromDateKey(expense.date).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</Text></View></View>
        {expense.note?<><View style={[styles.divider,{backgroundColor:colors.material.divider}]}/><View style={styles.field}><Ionicons name="document-text-outline" size={components.entry.field.iconSize} color={colors.primary}/><Text style={[styles.summaryText,{color:colors.text,fontSize:16}]}>{expense.note}</Text></View></>:null}
      </View>
      {error&&!alertActive?<Text accessibilityRole="alert" style={{color:colors.danger}}>{error}</Text>:null}
      <View style={styles.actions}>
        <LiquidPressable containerStyle={styles.actionSlot} profile="capsule" highlightRadius={radii.md} disabled={busy||alertActive} accessibilityRole="button" onPress={edit} style={styles.primary}>
          <LinearGradient colors={colors.bubbleGradient} style={[styles.action,styles.primary]}><GlassFinish radius={radii.md} accent/><Ionicons name="pencil-outline" size={components.entry.field.iconSize} color={colors.activeText}/><Text style={{color:colors.activeText,fontWeight:'800',flexShrink:1,textAlign:'center'}}>Edit expense</Text></LinearGradient>
        </LiquidPressable>
        <LiquidPressable containerStyle={styles.actionSlot} profile="capsule" highlightRadius={radii.md} disabled={busy||alertActive} accessibilityRole="button" onPress={openAlert} style={[styles.action,glassSurface(colors.material,radii.md)]}>
          <GlassFinish radius={radii.md}/><Ionicons name="trash-outline" size={components.entry.field.iconSize} color={colors.danger}/><Text style={{color:colors.danger,fontWeight:'700',flexShrink:1,textAlign:'center'}}>Delete expense</Text>
        </LiquidPressable>
      </View>
    </View>}
  </ExpenseSheet>;
}
const d=components.details;
const styles=StyleSheet.create({
  primary:{borderRadius:radii.md,overflow:'hidden'},
  action:{minHeight:components.entry.field.minHeight,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.xs,padding:spacing.sm},
  actions:{flexDirection:'row',flexWrap:'wrap',gap:spacing.sm},
  actionSlot:{flexGrow:1,flexBasis:d.actionMinWidth,minWidth:0},
  content:{gap:spacing.md,paddingTop:spacing.sm},
  hero:{gap:spacing.md,padding:spacing.md},
  summaryRow:{flexDirection:'row',alignItems:'center',gap:spacing.md},
  summaryText:{flex:1,minWidth:0,gap:spacing.xxs},
  amount:{fontSize:d.amountSize,fontWeight:'800',fontVariant:['tabular-nums']},
  icon:{width:d.iconSurface,height:d.iconSurface,borderRadius:radii.md,alignItems:'center',justifyContent:'center'},
  divider:{height:components.material.edgeWidth},
  field:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
  dialogWidth:{width:'100%',maxWidth:d.dialogMaxWidth,alignSelf:'center'},
  dialog:{flexShrink:1},
  dialogContent:{padding:spacing.lg,gap:spacing.md},
  alertIcon:{width:d.iconSurface,height:d.iconSurface,borderRadius:radii.lg,alignItems:'center',justifyContent:'center'},
  dialogTitle:{fontWeight:'800',fontSize:d.dialogTitleSize},
  dialogAmount:{fontWeight:'700',fontSize:d.dialogAmountSize},
  message:{fontSize:15,lineHeight:22},
});
