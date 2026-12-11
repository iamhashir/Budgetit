import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import type { RootTabParamList } from '../navigation/AppNavigator';
import type { Category, Expense } from '../database/schema';
import { radii, spacing, useDesignSystem } from '../theme';
import { LiquidPressable } from '../ui/motion';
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
  const [period,setPeriod]=useState(currentMonth);
  const [category,setCategory]=useState<Category|null>(null);
  const [limit,setLimit]=useState(PAGE_SIZE);
  const [detail,setDetail]=useState<Expense|null>(null);
  const [detailVisible,setDetailVisible]=useState(false);
  const {expenses,summary,loading,error,refresh}=useMonthlySpending(period);
  const filtered=category ? expenses.filter(expense=>expense.category===category) : expenses;
  function selectMonth(next:Month){setPeriod(next);setCategory(null);setLimit(PAGE_SIZE);setDetailVisible(false);}
  function selectCategory(next:Category|null){setCategory(next);setLimit(PAGE_SIZE);}
  return <ScreenShell title="Home" compact>
    <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <MonthSelector period={period} onChange={selectMonth}/>
      {loading ? <View style={[styles.state,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}><ActivityIndicator color={colors.primary} accessibilityLabel="Total spending"/></View>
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
        {filtered.slice(0,limit).map(expense=><ExpenseRow key={expense.id} expense={expense} onPress={()=>{setDetail(expense);setDetailVisible(true);}}/>)}
        {filtered.length>limit && <LiquidPressable profile="capsule" highlightRadius={radii.md} accessibilityRole="button" onPress={()=>setLimit(filtered.length)} style={[styles.action,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'800'}}>View all ({filtered.length})</Text></LiquidPressable>}
        {!filtered.length && <View style={[styles.state,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
          <SymbolView name={{ios:'tray',android:'receipt_long',web:'receipt_long'}} size={34} tintColor={colors.primary}/>
          <Text style={{color:colors.mutedText,fontWeight:'600'}}>No expenses</Text>
          <LiquidPressable profile="capsule" highlightRadius={radii.md} accessibilityRole="button" onPress={()=>navigation.navigate('Add')} style={styles.add}>
            <LinearGradient colors={colors.bubbleGradient} style={styles.action}><Text style={{color:colors.activeText,fontWeight:'800'}}>Add expense</Text></LinearGradient>
          </LiquidPressable>
        </View>}
      </>}
    </ScrollView>
    <ExpenseDetails expense={detail} visible={detailVisible} close={()=>setDetailVisible(false)}/>
  </ScreenShell>;
}
const styles=StyleSheet.create({
  flex:{flex:1},
  content:{gap:spacing.md,paddingBottom:spacing.lg},
  section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:spacing.sm},
  title:{fontSize:17,fontWeight:'800'},
  state:{minHeight:124,borderWidth:1,borderRadius:radii.lg,padding:spacing.md,alignItems:'center',justifyContent:'center',gap:spacing.md},
  action:{minHeight:48,paddingHorizontal:spacing.md,paddingVertical:spacing.sm,borderRadius:radii.md,justifyContent:'center',alignItems:'center'},
  filter:{minHeight:44,paddingHorizontal:spacing.md,borderRadius:radii.pill,flexDirection:'row',alignItems:'center',gap:spacing.xs},
  add:{borderRadius:radii.md,overflow:'hidden'},
});
