import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radii, spacing, useDesignSystem } from '../../theme';
import { parseAmountCents, type Expense } from '../../database/schema';
import { expenseRepository } from '../../repositories/expenseRepository';
import { AmountInput, NumericKeypad } from './AmountInput';
import { useCategories } from '../../hooks/useCategories';
import { ExpenseNamePicker } from './ExpenseNamePicker';
import { CategoryManager } from './CategoryManager';
import { CategorySelector } from './CategorySelector';
import { ExpenseDatePicker } from './ExpenseDatePicker';
import { ExpenseNote } from './ExpenseNote';
import { SaveExpenseButton } from './SaveExpenseButton';
import { dateKey, fromDateKey, yesterdayKey } from './dates';
import { useAmountEditor } from '../../hooks/useAmountEditor';
import { useExpenseDraft } from '../../hooks/useExpenseDraft';
import { recentAmounts } from '../../services/expenseDraft';
import { LiquidPressable, LoadingSkeleton, successFeedback, tapFeedback } from '../../ui/motion';

export function ExpenseForm({ initial, repeat=false, onSaved }: { initial?: Expense; repeat?:boolean; onSaved?: () => void }) {
  const {colors}=useDesignSystem();
  const insets=useSafeAreaInsets();
  const {draft,ready,warning,change,resetAfterSave}=useExpenseDraft(initial);
  const {amount,category,date,note,title=''}=draft;
  const {categories,ready:categoriesReady,error:categoriesError,retry:retryCategories}=useCategories();
  const [categoryOpen,setCategoryOpen]=useState(false);
  const [categoryActive,setCategoryActive]=useState(false);
  const [nameOpen,setNameOpen]=useState(false);
  const [nameActive,setNameActive]=useState(false);
  const [recent,setRecent]=useState<string[]>([]);
  const revision=useSyncExternalStore(expenseRepository.subscribe,expenseRepository.getRevision,expenseRepository.getRevision);
  useEffect(()=>{
    if(initial)return;
    let active=true;
    void expenseRepository.getRecent().then(expenses=>{if(active)setRecent(recentAmounts(expenses));}).catch(()=>{if(active)setRecent([]);});
    return()=>{active=false;};
  },[initial,revision]);
  const [error,setError]=useState('');
  const [saving,setSaving]=useState(false);
  const [saved,setSaved]=useState(false);
  const [dateOpen,setDateOpen]=useState(false);
  const [dateActive,setDateActive]=useState(false);
  const amountEditor=useAmountEditor(next=>{if(next!==amount){change({amount:next});setError('');}});
  const lock=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  const categoryDisabled=!ready||saving||saved||amountEditor.active||dateActive;
  const disabled=categoryDisabled||categoryActive||nameActive;
  const historical=Boolean(initial&&!repeat&&category===initial.category);
  const selected=historical||categories.includes(category)?category:'';
  const today=dateKey(new Date());
  const dateLabel=date===today?'Today':date===yesterdayKey()?'Yesterday':fromDateKey(date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
  function open(which:'amount'|'date'){if(lock.current||disabled)return;Keyboard.dismiss();tapFeedback();if(which==='amount')amountEditor.open(amount);else {setDateActive(true);setDateOpen(true);}}
  async function save(){
    if(lock.current||disabled||!categoriesReady)return;
    if(!selected){setError('Select a category.');return;}
    const amountCents=parseAmountCents(amount);
    if(amountCents===null){setError('Enter a valid positive amount with up to 2 decimal places.');return;}
    lock.current=true;setSaving(true);setError('');Keyboard.dismiss();
    try{
      const input={amountCents,currency:'AED' as const,category:selected,date,note:note.trim(),title:title.trim()};
      if(initial&&!repeat){
        if(!await expenseRepository.update(initial.id,input,initial.updatedAt)) throw new Error('Missing expense');
        successFeedback();
        onSaved?.();
        return;
      }
      await expenseRepository.add(input,!initial);
      if(repeat){successFeedback();onSaved?.();return;}
      resetAfterSave();setSaved(true);successFeedback();
      timer.current=setTimeout(()=>{setSaved(false);lock.current=false;timer.current=null;},1000);
    }catch{setError('Unable to save expense. Please try again.');lock.current=false;}
    finally{setSaving(false);}
  }
  if(!ready)return <LoadingSkeleton kind="list"/>;
  return <>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AmountInput value={amount} disabled={disabled} open={()=>open('amount')}/>
        {categoriesError?<LiquidPressable profile="subtle" accessibilityRole="button" onPress={retryCategories} style={styles.dateRow}><Text style={{color:colors.danger}}>Unable to load categories · Retry</Text></LiquidPressable>:null}
        <CategorySelector value={selected} categories={categories} disabled={disabled||!categoriesReady} onManage={()=>{Keyboard.dismiss();setCategoryActive(true);setCategoryOpen(true);}} onChange={category=>{if(!lock.current)change(current=>({category,...(current.category!==category?{title:''}:{})}));}}/>
        <Text accessibilityRole="header" style={[styles.label,{color:colors.text}]}>Expense name <Text style={{color:colors.mutedText,fontSize:13,fontWeight:'400'}}>· Optional</Text></Text>
        <LiquidPressable profile="subtle" highlightRadius={radii.md} accessibilityRole="button" accessibilityLabel={title?'Expense name, '+title:'Choose expense name'} disabled={disabled||!selected}
          onPress={()=>{Keyboard.dismiss();setNameActive(true);setNameOpen(true);}} style={[styles.dateRow,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
          <Ionicons name="pricetag-outline" size={21} color={colors.primary}/>
          <Text style={{flex:1,color:title?colors.text:colors.mutedText,fontSize:15,fontWeight:'600'}}>{title||'Choose or add a name'}</Text>
          <Ionicons name="chevron-forward" size={19} color={colors.mutedText}/>
        </LiquidPressable>
        <LiquidPressable profile="subtle" haptic="none" highlightRadius={radii.md} disabled={disabled} accessibilityRole="button" accessibilityLabel={`Date, ${dateLabel}, ${date}`} onPress={()=>open('date')} style={[styles.dateRow,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
          <Ionicons name={'calendar-outline'} size={21} color={colors.primary}/>
          <Text style={{flex:1,color:colors.text,fontSize:15,fontWeight:'700'}}>{dateLabel}</Text>
          <Text style={{color:colors.mutedText,fontSize:13}}>{fromDateKey(date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</Text>
          <Ionicons name={'chevron-forward'} size={19} color={colors.mutedText}/>
        </LiquidPressable>
        <ExpenseNote value={note} disabled={disabled} onChange={note=>{if(!lock.current)change({note});}}/>
      </ScrollView>
      <View style={[styles.footer,{paddingBottom:initial ? 0 : Math.max(0,insets.bottom-8)}]}>
        {warning&&!initial?<Text accessibilityRole="alert" style={{color:colors.mutedText,fontSize:13}}>Draft recovery unavailable. You can still save your expense.</Text>:null}
        {error?<Text accessibilityRole="alert" style={{color:colors.secondary,fontWeight:'600',fontSize:14}}>{error}</Text>:null}
        <SaveExpenseButton editing={Boolean(initial&&!repeat)} saving={saving} saved={saved} disabled={disabled||!categoriesReady||!selected} onPress={save}/>
      </View>
    </KeyboardAvoidingView>
    <CategoryManager visible={categoryOpen} categories={categories} close={()=>setCategoryOpen(false)} onClosed={()=>setCategoryActive(false)} onAdded={category=>change(current=>({category,...(current.category!==category?{title:''}:{})}))} onRemoved={name=>{if(name===category&&!historical)change({category:categories.find(c=>c!==name)??'Food',title:''});}}/>
    <ExpenseNamePicker category={category} value={title} visible={nameOpen} close={()=>setNameOpen(false)} onClosed={()=>setNameActive(false)} select={title=>change({title})}/>
    <NumericKeypad visible={amountEditor.visible} value={amountEditor.value} close={amountEditor.close} onClosed={amountEditor.closed} recent={initial?[]:recent} onPreset={amountEditor.preset} onChange={amountEditor.key}/>
    <ExpenseDatePicker visible={dateOpen} value={date} select={date=>{if(!lock.current&&dateOpen)change({date});}} close={()=>setDateOpen(false)} onClosed={()=>setDateActive(false)}/>
  </>;
}
const styles=StyleSheet.create({
  flex:{flex:1},
  content:{gap:spacing.sm,paddingBottom:spacing.md},
  label:{fontSize:16,fontWeight:'800',marginTop:spacing.xs},
  dateRow:{minHeight:50,borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md,flexDirection:'row',alignItems:'center',gap:spacing.sm},
  footer:{gap:spacing.sm,paddingTop:spacing.sm},
});
