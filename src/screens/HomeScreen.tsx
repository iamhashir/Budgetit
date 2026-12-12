import { useInitialCloudPending } from '../convex/ConvexClientProvider';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import type { RootTabParamList, RootStackParamList } from '../navigation/types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useExpenseMenu } from '../hooks/useExpenseMenu';
import { ExpenseContextMenu } from '../components/home/ExpenseContextMenu';
import { useExpenseActions } from '../hooks/useExpenseActions';
import { UndoBanner } from '../components/transactions/UndoBanner';
import type { Category } from '../database/schema';
import { radii, spacing, useDesignSystem } from '../theme';
import { LiquidPressable, LoadingSkeleton } from '../ui/motion';
import { currentMonth, type Month } from '../services/spending';
import { useMonthlySpending } from '../hooks/useMonthlySpending';
import { ScreenShell } from './ScreenShell';
import { MonthSelector } from '../components/home/MonthSelector';
import { SpendingHero } from '../components/home/SpendingHero';
import { CategoryBreakdown } from '../components/home/CategoryBreakdown';
import { ExpenseRow } from '../components/home/ExpenseRow';
import { ExpenseDetails } from '../components/home/ExpenseDetails';

const PAGE_SIZE=5;

export function HomeScreen({navigation}: BottomTabScreenProps<RootTabParamList,'Home'>) {
  const {colors}=useDesignSystem();
  const initialCloudPending=useInitialCloudPending();
  const [period,setPeriod]=useState(currentMonth);
  const [category,setCategory]=useState<Category|null>(null);
  const actions=useExpenseActions();
  const root=navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const menu=useExpenseMenu((expense,action)=>{if(action==='details'||action==='delete')actions.open(expense,action==='delete');else root?.navigate('EditExpense',{id:expense.id,repeat:action==='repeat'});});
  const {expenses,summary,loading,error,refreshing,refresh}=useMonthlySpending(period);
  const filtered=category ? expenses.filter(expense=>expense.category===category) : expenses;
  function selectMonth(next:Month){setPeriod(next);setCategory(null);actions.close();}
  function selectCategory(next:Category|null){setCategory(next);}
  return <ScreenShell title="Home" compact>
    <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]}/>} >
      <MonthSelector period={period} onChange={selectMonth} onDay={(next,day)=>{selectMonth(next);root?.navigate('Transactions',{period:next,category:null,day});}}/>
      {initialCloudPending&&<Text accessibilityLiveRegion="polite" style={{color:colors.mutedText,fontSize:12}}>Local data · Sync pending</Text>}
      {refreshing && <View style={styles.refresh}><ActivityIndicator size="small" color={colors.primary}/><Text style={{color:colors.mutedText,fontSize:12}}>Updating…</Text></View>}
      {loading ? <LoadingSkeleton/>
      : error ? <View style={[styles.state,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
        <Text accessibilityRole="alert" style={{color:colors.text,fontWeight:'600'}}>Unable to load expenses.</Text>
        <LiquidPressable profile="capsule" highlightRadius={radii.md} accessibilityRole="button" onPress={refresh} style={[styles.action,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'800'}}>Try again</Text></LiquidPressable>
      </View> : <>
        <SpendingHero total={summary.total} daily={summary.daily} period={period}/>
        {summary.count>0 && <CategoryBreakdown categories={summary.categories} selected={category} onSelect={selectCategory}/>}
        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.title,{color:colors.text}]}>Recent expenses</Text>
          {category && <LiquidPressable profile="capsule" highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel={category+', clear filter'} onPress={()=>selectCategory(null)} style={[styles.filter,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'700'}}>{category}</Text><SymbolView name={{ios:'xmark',android:'close',web:'close'}} size={15} tintColor={colors.text}/></LiquidPressable>}
        </View>
        {filtered.slice(0,PAGE_SIZE).map(expense=><ExpenseRow key={expense.id} expense={expense} disabled={refreshing||actions.busy} onMenu={()=>menu.open(expense)} onPress={()=>actions.open(expense)}/>)}
        {filtered.length>0 && <LiquidPressable profile="capsule" highlightRadius={radii.md} accessibilityRole="button" onPress={()=>root?.navigate('Transactions',{period,category})} style={[styles.action,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'800'}}>View all ({filtered.length})</Text></LiquidPressable>}
        {!filtered.length && <View style={[styles.state,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
          <SymbolView name={{ios:'tray',android:'receipt_long',web:'receipt_long'}} size={34} tintColor={colors.primary}/>
          <Text style={{color:colors.mutedText,fontWeight:'600'}}>No expenses</Text>
          <LiquidPressable profile="capsule" highlightRadius={radii.md} accessibilityRole="button" onPress={()=>navigation.navigate('Add')} style={styles.add}>
            <LinearGradient colors={colors.bubbleGradient} style={styles.action}><Text style={{color:colors.activeText,fontWeight:'800'}}>Add expense</Text></LinearGradient>
          </LiquidPressable>
        </View>}
      </>}
    </ScrollView>
    {actions.undo&&<UndoBanner busy={actions.busy} error={actions.visible?'':actions.error} restore={()=>void actions.restore()}/>}
    <ExpenseContextMenu expense={menu.expense} visible={menu.visible} close={menu.close} onClosed={menu.closed} choose={menu.choose}/>
    <ExpenseDetails confirmDelete={actions.confirmDelete} expense={actions.detail} visible={actions.visible} close={actions.close} onClosed={actions.closed} edit={()=>actions.edit(id=>root?.navigate('EditExpense',{id}))} remove={()=>void actions.remove()} busy={actions.busy} error={actions.error}/>
  </ScreenShell>;
}
const styles=StyleSheet.create({
  flex:{flex:1},
  refresh:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
  content:{gap:spacing.md,paddingBottom:spacing.lg},
  section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:spacing.sm},
  title:{fontSize:17,fontWeight:'800'},
  state:{minHeight:124,borderWidth:1,borderRadius:radii.lg,padding:spacing.md,alignItems:'center',justifyContent:'center',gap:spacing.md},
  action:{minHeight:48,paddingHorizontal:spacing.md,paddingVertical:spacing.sm,borderRadius:radii.md,justifyContent:'center',alignItems:'center'},
  filter:{minHeight:44,paddingHorizontal:spacing.md,borderRadius:radii.pill,flexDirection:'row',alignItems:'center',gap:spacing.xs},
  add:{borderRadius:radii.md,overflow:'hidden'},
});
