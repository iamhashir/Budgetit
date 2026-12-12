import { useEffect,useRef,useState } from 'react';
import { BackHandler,Keyboard,KeyboardAvoidingView,Platform,ScrollView,StyleSheet,Text,View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Animated,{FadeInDown} from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion,radii,spacing,useDesignSystem } from '../../theme';
import { parseAmountCents,type Expense } from '../../database/schema';
import { suggestedCategory,type MerchantSuggestion } from '../../../shared/merchant';
import { nextAmount,finishAmount } from '../../services/amountEditor';
import { formatAED } from '../../services/spending';
import { expenseRepository } from '../../repositories/expenseRepository';
import { AmountEntry } from './AmountInput';
import { MerchantSelector } from './MerchantSelector';
import { useCategories } from '../../hooks/useCategories';
import { CategoryManager } from './CategoryManager';
import { CategorySelector } from './CategorySelector';
import { ExpenseDatePicker } from './ExpenseDatePicker';
import { ExpenseNote } from './ExpenseNote';
import { SaveExpenseButton } from './SaveExpenseButton';
import { dateKey,fromDateKey,yesterdayKey } from './dates';
import { useExpenseDraft } from '../../hooks/useExpenseDraft';
import { LiquidPressable,LoadingSkeleton,successFeedback,useReducedMotion } from '../../ui/motion';

type Stage='amount'|'merchant'|'category';
export function ExpenseForm({initial,repeat=false,onSaved}:{initial?:Expense;repeat?:boolean;onSaved?:()=>void}){
  const {colors}=useDesignSystem();
  const insets=useSafeAreaInsets();
  const reduced=useReducedMotion();
  const focused=useIsFocused();
  const {draft,ready,warning,change,resetAfterSave}=useExpenseDraft(initial);
  const {amount,category,date,note,title=''}=draft;
  const {categories,ready:categoriesReady,error:categoriesError,retry:retryCategories}=useCategories();
  const [stage,setStage]=useState<Stage>(initial?'category':'amount');
  const [categoryOpen,setCategoryOpen]=useState(false);
  const [categoryActive,setCategoryActive]=useState(false);
  const [merchantBusy,setMerchantBusy]=useState(false);
  const [dateOpen,setDateOpen]=useState(false);
  const [dateActive,setDateActive]=useState(false);
  const [error,setError]=useState('');
  const [saving,setSaving]=useState(false);
  const [saved,setSaved]=useState(false);
  const lock=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const scroll=useRef<ScrollView>(null);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  const disabled=!ready||saving||saved||categoryActive||dateActive||merchantBusy;
  const historical=Boolean(initial&&!repeat&&category===initial.category);
  const selected=historical||categories.includes(category)?category:'';
  const amountCents=parseAmountCents(finishAmount(amount));
  const today=dateKey(new Date());
  const dateLabel=date===today?'Today':date===yesterdayKey()?'Yesterday':fromDateKey(date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
  function advance(next:Stage){Keyboard.dismiss();setError('');setStage(next);}
  useEffect(()=>{scroll.current?.scrollTo({y:0,animated:false});},[stage]);
  useEffect(()=>{
    if(!focused||stage==='amount')return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{
      if(disabled||lock.current)return false;
      Keyboard.dismiss();setError('');setStage(stage==='category'?'merchant':'amount');return true;
    });
    return()=>sub.remove();
  },[focused,stage,disabled]);
  function continueAmount(){
    if(disabled||lock.current||amountCents===null)return;
    change({amount:finishAmount(amount)});advance('merchant');
  }
  function chooseMerchant(entry:MerchantSuggestion|null){
    if(lock.current)return;
    if(entry){
      const next=suggestedCategory(entry,categories,title,category);
      change({title:entry.name,category:next});
    }else change({title:''});
    setMerchantBusy(false);advance('category');
  }
  async function save(){
    if(lock.current||disabled||stage!=='category'||!categoriesReady)return;
    if(!selected){setError('Select a category.');return;}
    if(amountCents===null){advance('amount');return;}
    lock.current=true;setSaving(true);setError('');Keyboard.dismiss();
    try{
      const input={amountCents,currency:'AED' as const,category:selected,date,note:note.trim(),title:title.trim()};
      if(initial&&!repeat){
        if(!await expenseRepository.update(initial.id,input,initial.updatedAt))throw new Error('Missing expense');
        successFeedback();onSaved?.();return;
      }
      await expenseRepository.add(input,!initial);
      if(repeat){successFeedback();onSaved?.();return;}
      setSaved(true);successFeedback();
      timer.current=setTimeout(()=>{resetAfterSave();setStage('amount');setSaved(false);lock.current=false;timer.current=null;},1000);
    }catch{setError('Unable to save expense. Please try again.');lock.current=false;}
    finally{setSaving(false);}
  }
  const summary=(label:string,value:string,icon:'calculator-outline'|'storefront-outline',next:Stage)=><LiquidPressable profile="subtle" highlightRadius={radii.md} disabled={disabled} accessibilityRole="button" accessibilityLabel={'Edit '+label+', '+value} onPress={()=>advance(next)} style={[styles.summary,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
    <Ionicons name={icon} size={21} color={colors.primary}/>
    <View style={styles.summaryText}><Text style={{color:colors.mutedText,fontSize:12,fontWeight:'600'}}>{label}</Text><Text style={{color:colors.text,fontSize:16,fontWeight:'800'}}>{value}</Text></View>
    <Ionicons name="pencil-outline" size={18} color={colors.mutedText}/>
  </LiquidPressable>;
  if(!ready)return <LoadingSkeleton kind="list"/>;
  return <>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView ref={scroll} style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {stage!=='amount'&&summary('Amount',amountCents===null?'AED 0.00':formatAED(amountCents),'calculator-outline','amount')}
        {stage==='category'&&summary('Merchant',title||'Not specified','storefront-outline','merchant')}
        <Animated.View key={stage} entering={reduced?undefined:FadeInDown.duration(motion.entry.revealMs)} style={styles.stage}>
          {stage==='amount'?<AmountEntry value={amount} disabled={disabled} onKey={key=>{if(!lock.current&&!disabled)change(current=>({amount:nextAmount(current.amount,key)}));}}/>:
          stage==='merchant'?<MerchantSelector value={title} disabled={disabled&&!merchantBusy} onBusy={setMerchantBusy} onSelect={chooseMerchant}/>:
          <>
            {categoriesError?<LiquidPressable profile="subtle" accessibilityRole="button" onPress={retryCategories} style={styles.dateRow}><Text style={{color:colors.danger}}>Unable to load categories · Retry</Text></LiquidPressable>:null}
            <CategorySelector value={selected} categories={categories} disabled={disabled||!categoriesReady} onManage={()=>{Keyboard.dismiss();setCategoryActive(true);setCategoryOpen(true);}} onChange={category=>{if(!lock.current)change({category});}}/>
            <LiquidPressable profile="subtle" highlightRadius={radii.md} disabled={disabled} accessibilityRole="button" accessibilityLabel={'Date, '+dateLabel} onPress={()=>{Keyboard.dismiss();setDateActive(true);setDateOpen(true);}} style={[styles.dateRow,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
              <Ionicons name="calendar-outline" size={21} color={colors.primary}/>
              <Text style={{flex:1,color:colors.text,fontSize:15,fontWeight:'700'}}>{dateLabel}</Text>
              <Text style={{color:colors.mutedText,fontSize:13}}>{fromDateKey(date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</Text>
              <Ionicons name="chevron-forward" size={19} color={colors.mutedText}/>
            </LiquidPressable>
            <ExpenseNote value={note} disabled={disabled} onChange={note=>{if(!lock.current)change({note});}}/>
          </>}
        </Animated.View>
      </ScrollView>
      <View style={[styles.footer,{paddingBottom:initial?0:Math.max(0,insets.bottom-8)}]}>
        {warning&&!initial?<Text accessibilityRole="alert" style={{color:colors.mutedText,fontSize:13}}>Draft recovery unavailable. You can still save your expense.</Text>:null}
        {error?<Text accessibilityRole="alert" style={{color:colors.danger,fontWeight:'600',fontSize:14}}>{error}</Text>:null}
        {stage==='amount'?<SaveExpenseButton next saving={false} saved={false} disabled={disabled||amountCents===null} onPress={continueAmount}/>:
          stage==='category'?<SaveExpenseButton editing={Boolean(initial&&!repeat)} saving={saving} saved={saved} disabled={disabled||!categoriesReady||!selected||amountCents===null} onPress={save}/>:null}
      </View>
    </KeyboardAvoidingView>
    <CategoryManager visible={categoryOpen} categories={categories} close={()=>setCategoryOpen(false)} onClosed={()=>setCategoryActive(false)} onAdded={category=>change({category})} onRemoved={name=>{if(name===category&&!historical)change({category:''});}}/>
    <ExpenseDatePicker visible={dateOpen} value={date} select={date=>{if(!lock.current&&dateOpen)change({date});}} close={()=>setDateOpen(false)} onClosed={()=>setDateActive(false)}/>
  </>;
}
const styles=StyleSheet.create({
 flex:{flex:1},
 content:{gap:spacing.sm,paddingBottom:spacing.md},
 stage:{gap:spacing.sm},
 summary:{minHeight:58,borderWidth:1,borderRadius:radii.md,padding:spacing.sm,flexDirection:'row',alignItems:'center',gap:spacing.sm},
 summaryText:{flex:1,minWidth:0,gap:spacing.xxs},
 dateRow:{minHeight:50,borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md,flexDirection:'row',alignItems:'center',gap:spacing.sm},
 footer:{gap:spacing.sm,paddingTop:spacing.sm},
});
