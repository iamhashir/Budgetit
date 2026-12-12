import { useEffect,useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import type { Expense } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';
import { dateKey } from '../components/expense/dates';
import { ExpenseForm } from '../components/expense/ExpenseForm';
import { ScreenShell } from './ScreenShell';
import { useDesignSystem } from '../theme';
export function EditExpenseScreen({route,navigation}:NativeStackScreenProps<RootStackParamList,'EditExpense'>){
  const {colors}=useDesignSystem();
  const [expense,setExpense]=useState<Expense|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    setLoading(true);
    void expenseRepository.getById(route.params.id).then(value=>{if(active)setExpense(value&&route.params.repeat?{...value,date:dateKey(new Date())}:value);}).catch(()=>{if(active)setExpense(null);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[route.params.id,route.params.repeat]);
  return <ScreenShell title={route.params.repeat?"Repeat expense":"Edit expense"} compact standalone responsiveEntry onBack={()=>navigation.goBack()}>
    {loading?<ActivityIndicator color={colors.primary}/>:expense?<ExpenseForm key={expense.id} initial={expense} repeat={route.params.repeat} onSaved={()=>{if(navigation.isFocused())navigation.goBack();}}/>:<View><Text accessibilityRole="alert" style={{color:colors.text}}>Unable to load expense.</Text></View>}
  </ScreenShell>;
}
