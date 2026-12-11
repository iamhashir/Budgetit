import { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radii, spacing, useDesignSystem } from '../theme';
import { parseAmountCents, type Category } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';
import { ScreenShell } from './ScreenShell';
import { AmountInput, NumericKeypad, nextAmount } from '../components/expense/AmountInput';
import { CategorySelector } from '../components/expense/CategorySelector';
import { ExpenseDatePicker } from '../components/expense/ExpenseDatePicker';
import { ExpenseNote } from '../components/expense/ExpenseNote';
import { SaveExpenseButton } from '../components/expense/SaveExpenseButton';
import { dateKey, fromDateKey, yesterdayKey } from '../components/expense/dates';
import { MotionPressable } from '../components/expense/MotionPressable';
import { successFeedback, tapFeedback } from '../components/expense/feedback';

export function AddScreen() {
  const {colors}=useDesignSystem();
  const insets=useSafeAreaInsets();
  const [amount,setAmount]=useState('');
  const [category,setCategory]=useState<Category>('Food');
  const [date,setDate]=useState(()=>dateKey(new Date()));
  const [note,setNote]=useState('');
  const [error,setError]=useState('');
  const [saving,setSaving]=useState(false);
  const [saved,setSaved]=useState(false);
  const [sheet,setSheet]=useState<'amount'|'date'|null>(null);
  const lock=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  const disabled=saving||saved;
  const today=dateKey(new Date());
  const dateLabel=date===today?'Today':date===yesterdayKey()?'Yesterday':fromDateKey(date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
  function open(which:'amount'|'date'){Keyboard.dismiss();tapFeedback();setSheet(which);}
  async function save(){
    if(lock.current||saved)return;
    const amountCents=parseAmountCents(amount.endsWith('.')?amount.slice(0,-1):amount);
    if(amountCents===null){setError('Enter a valid positive amount with up to 2 decimal places.');return;}
    lock.current=true;setSaving(true);setError('');Keyboard.dismiss();
    try{
      await expenseRepository.add({amountCents,currency:'AED',category,date,note:note.trim()});
      setAmount('');setNote('');setDate(dateKey(new Date()));setSaved(true);successFeedback();
      timer.current=setTimeout(()=>{setSaved(false);lock.current=false;timer.current=null;},1000);
    }catch{setError('Unable to save expense. Please try again.');lock.current=false;}
    finally{setSaving(false);}
  }
  return <ScreenShell title="Add expense" compact frosted={sheet!==null}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AmountInput value={amount} disabled={disabled} open={()=>open('amount')}/>
        <Text accessibilityRole="header" style={[styles.label,{color:colors.text}]}>Category</Text>
        <CategorySelector value={category} disabled={disabled} onChange={setCategory}/>
        <MotionPressable disabled={disabled} accessibilityRole="button" accessibilityLabel={`Date, ${dateLabel}, ${date}`} onPress={()=>open('date')} style={[styles.dateRow,{backgroundColor:colors.surfaceGlass,borderColor:colors.border}]}>
          <SymbolView name={{ios:'calendar',android:'calendar_today',web:'calendar_today'}} size={21} tintColor={colors.primary}/>
          <Text style={{flex:1,color:colors.text,fontSize:15,fontWeight:'700'}}>{dateLabel}</Text>
          <Text style={{color:colors.mutedText,fontSize:13}}>{fromDateKey(date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</Text>
          <SymbolView name={{ios:'chevron.right',android:'chevron_right',web:'chevron_right'}} size={19} tintColor={colors.mutedText}/>
        </MotionPressable>
        <ExpenseNote value={note} disabled={disabled} onChange={setNote}/>
      </ScrollView>
      <View style={[styles.footer,{paddingBottom:Math.max(0,insets.bottom-8)}]}>
        {error?<Text accessibilityRole="alert" style={{color:colors.secondary,fontWeight:'600',fontSize:14}}>{error}</Text>:null}
        <SaveExpenseButton saving={saving} saved={saved} disabled={disabled} onPress={save}/>
      </View>
    </KeyboardAvoidingView>
    <NumericKeypad visible={sheet==='amount'} value={amount} close={()=>setSheet(null)} onChange={key=>{setAmount(current=>nextAmount(current,key));setError('');}}/>
    <ExpenseDatePicker visible={sheet==='date'} value={date} select={setDate} close={()=>setSheet(null)}/>
  </ScreenShell>;
}
const styles=StyleSheet.create({
  flex:{flex:1},
  content:{gap:12,paddingBottom:spacing.md},
  label:{fontSize:15,fontWeight:'700',marginTop:spacing.xs},
  dateRow:{minHeight:52,borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md,flexDirection:'row',alignItems:'center',gap:spacing.sm},
  footer:{gap:spacing.sm,paddingTop:spacing.sm},
});
