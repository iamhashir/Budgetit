import { useInitialCloudPending } from '../convex/ConvexClientProvider';
import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, SectionList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { categoryOptions, type Category } from '../database/schema';
import type { RootStackParamList } from '../navigation/types';
import { radii, spacing, useDesignSystem } from '../theme';
import { categoryColor } from '../theme/tokens/expense';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { LiquidPressable, LiquidSwipeRow, LoadingSkeleton } from '../ui/motion';
import { MonthSelector } from '../components/home/MonthSelector';
import { ExpenseRow, expenseDateLabel } from '../components/home/ExpenseRow';
import { ExpenseDetails } from '../components/home/ExpenseDetails';
import { UndoBanner } from '../components/transactions/UndoBanner';
import { useMonthlySpending } from '../hooks/useMonthlySpending';
import { useExpenseMenu } from '../hooks/useExpenseMenu';
import { ExpenseContextMenu } from '../components/home/ExpenseContextMenu';
import { useExpenseActions } from '../hooks/useExpenseActions';
import { filterTransactions,groupTransactions,type TransactionSort } from '../services/transactions';
import { formatAED } from '../services/spending';
import { ScreenShell } from './ScreenShell';

const sorts: readonly {value:TransactionSort;label:string}[]=[{value:'newest',label:'Newest'},{value:'oldest',label:'Oldest'},{value:'highest',label:'Highest amount'}];
export function TransactionsScreen({navigation,route}:NativeStackScreenProps<RootStackParamList,'Transactions'>){
  const {colors,mode}=useDesignSystem();
  const initialCloudPending=useInitialCloudPending();
  const [period,setPeriod]=useState(route.params.period);
  const [category,setCategory]=useState<Category|null>(route.params.category);
  const [day,setDay]=useState<string|null>(route.params.day??null);
  const [query,setQuery]=useState('');
  const deferred=useDeferredValue(query);
  const [sort,setSort]=useState<TransactionSort>('newest');
  const {expenses,loading,error,refreshing,refresh}=useMonthlySpending(period);
  const actions=useExpenseActions();
  const menu=useExpenseMenu((expense,action)=>{if(action==='details'||action==='delete')actions.open(expense,action==='delete');else navigation.navigate('EditExpense',{id:expense.id,repeat:action==='repeat'});});
  const activeRow=useRef<SwipeableMethods|null>(null);
  function closeRow(){activeRow.current?.close();activeRow.current=null;}
  function rowOpened(row:SwipeableMethods){if(activeRow.current!==row)activeRow.current?.close();activeRow.current=row;}
  function rowClosed(row:SwipeableMethods){if(activeRow.current===row)activeRow.current=null;}
  const filtered=useMemo(()=>filterTransactions(expenses,deferred,category,sort,day),[expenses,deferred,category,sort,day]);
  const sections=useMemo(()=>groupTransactions(filtered,sort),[filtered,sort]);
  const total=filtered.reduce((sum,e)=>sum+e.amountCents,0);
  return <ScreenShell title="Transactions" compact standalone onBack={()=>navigation.goBack()}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
    <View style={styles.controls}>
      <View style={[styles.search,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
        <Ionicons name={'search-outline'} size={22} color={colors.mutedText}/>
        <TextInput value={query} onChangeText={value=>{closeRow();setQuery(value);}} accessibilityLabel="Search expenses" placeholder="Search expenses..." placeholderTextColor={colors.mutedText} style={[styles.input,{color:colors.text}]} returnKeyType="search" autoCorrect={false}/>
        {query.length>0&&<LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Clear search" onPress={()=>setQuery('')} style={styles.clear}><Ionicons name={'close'} size={20} color={colors.mutedText}/></LiquidPressable>}
      </View>
    </View>
    <SectionList sections={sections} keyExtractor={item=>item.id} stickySectionHeadersEnabled={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} style={styles.flex} contentContainerStyle={styles.list} onScrollBeginDrag={closeRow} refreshing={refreshing} onRefresh={refresh}
      ListHeaderComponent={<View style={styles.controls}>
      <MonthSelector period={period} onChange={next=>{closeRow();setPeriod(next);setDay(null);}} onDay={(next,date)=>{closeRow();setPeriod(next);setDay(date);setCategory(null);setQuery('');}}/>
      {day&&<LiquidPressable profile="capsule" highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel="Clear day filter" onPress={()=>{closeRow();setDay(null);}} style={[styles.dayFilter,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'700'}}>{expenseDateLabel(day)}</Text><Ionicons name={'close'} size={18} color={colors.primary}/></LiquidPressable>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.chips}>
        {[null,...categoryOptions(expenses.map(e=>e.category),category??undefined)].map(c=>{const active=category===c;const tint=c?categoryColor(mode,c):colors.primary;return <LiquidPressable key={c===null?'all-filter':'category:'+c} profile="capsule" highlightRadius={radii.pill} accessibilityRole="button" accessibilityState={{selected:active}} onPress={()=>{closeRow();setCategory(c);}} style={[styles.chip,{backgroundColor:active?colors.primarySoft:colors.surfaceGlass,borderColor:active?tint:colors.border}]}>{c&&<View style={[styles.dot,{backgroundColor:tint}]}/>}<Text style={{color:colors.text,fontWeight:active?'800':'600'}}>{c??'All'}</Text></LiquidPressable>;})}
      </ScrollView>
      <View style={[styles.summary,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.glassBorder}]}>
        <Text style={{color:colors.mutedText,fontSize:13}}>Total spending{initialCloudPending?' · Local data · Sync pending':''}{refreshing?' · Updating…':''}{!loading&&!error?` · ${filtered.length}`:''}</Text>
        {loading||error?<Text style={{color:colors.mutedText,fontSize:30}}>—</Text>:<Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={{color:colors.text,fontSize:30,fontWeight:'800',fontVariant:['tabular-nums']}}>{formatAED(total)}</Text>}
        <View style={styles.sort}>{sorts.map(s=><LiquidPressable key={s.value} profile="subtle" highlightRadius={radii.pill} accessibilityRole="button" accessibilityState={{selected:sort===s.value}} onPress={()=>{closeRow();setSort(s.value);}} style={[styles.sortOption,{backgroundColor:sort===s.value?colors.primarySoft:colors.transparent}]}><Text style={{color:sort===s.value?colors.text:colors.mutedText,fontWeight:sort===s.value?'800':'600'}}>{s.label}</Text></LiquidPressable>)}</View>
      </View>
      </View>}
      renderSectionHeader={({section})=><Text accessibilityRole="header" style={[styles.heading,{color:colors.mutedText}]}>{sort==='highest'?section.title:expenseDateLabel(section.title)}</Text>}
      renderItem={({item})=><View style={{marginBottom:spacing.sm}}><LiquidSwipeRow onOpen={rowOpened} onClose={rowClosed} onEdit={()=>{closeRow();if(!refreshing)navigation.navigate('EditExpense',{id:item.id});}}><ExpenseRow expense={item} disabled={refreshing||actions.busy} onMenu={()=>{closeRow();menu.open(item);}} onPress={()=>{closeRow();actions.open(item);}}/></LiquidSwipeRow></View>}
      ListEmptyComponent={loading?<LoadingSkeleton kind="list"/>:error?<LiquidPressable profile="capsule" accessibilityRole="button" onPress={refresh} style={styles.empty}><Text style={{color:colors.text}}>Unable to load expenses. Try again</Text></LiquidPressable>:<View style={styles.empty}><Text style={{color:colors.mutedText}}>No matching expenses</Text></View>}/>
    {actions.undo&&<UndoBanner busy={actions.busy} error={actions.visible?'':actions.error} restore={()=>void actions.restore()}/>}
    </KeyboardAvoidingView>
    <ExpenseContextMenu expense={menu.expense} visible={menu.visible} close={menu.close} onClosed={menu.closed} choose={menu.choose}/>
    <ExpenseDetails confirmDelete={actions.confirmDelete} expense={actions.detail} visible={actions.visible} close={actions.close} onClosed={actions.closed} edit={()=>actions.edit(id=>navigation.navigate('EditExpense',{id}))} remove={()=>void actions.remove()} busy={actions.busy} error={actions.error}/>
  </ScreenShell>;
}
const styles=StyleSheet.create({
  flex:{flex:1},
  dayFilter:{minHeight:44,borderRadius:radii.pill,paddingHorizontal:spacing.md,alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:spacing.sm},
  controls:{gap:spacing.sm,paddingBottom:spacing.sm},
  search:{flexDirection:'row',alignItems:'center',gap:spacing.sm,borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md,minHeight:48},
  input:{flex:1,fontSize:16,minHeight:48,paddingVertical:spacing.sm},
  clear:{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'},
  chips:{gap:spacing.sm,paddingVertical:spacing.xs},
  chip:{flexDirection:'row',alignItems:'center',gap:spacing.xs,borderWidth:1,borderRadius:radii.pill,minHeight:44,paddingHorizontal:spacing.md},
  dot:{width:8,height:8,borderRadius:radii.pill},
  summary:{borderRadius:radii.lg,borderWidth:1,padding:spacing.md,gap:spacing.xs},
  sort:{flexDirection:'row',flexWrap:'wrap',gap:spacing.xs},
  sortOption:{borderRadius:radii.pill,minHeight:44,justifyContent:'center',paddingHorizontal:spacing.sm},
  list:{paddingBottom:spacing.md},heading:{fontSize:13,fontWeight:'700',paddingVertical:spacing.sm},
  empty:{alignItems:'center',padding:spacing.lg},
});
