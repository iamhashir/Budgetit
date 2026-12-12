import { useInitialCloudPending } from '../../convex/ConvexClientProvider';
import { useMemo,useState } from 'react';
import { StyleSheet,Text,View } from 'react-native';
import { radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';
import { useMonthlySpending } from '../../hooks/useMonthlySpending';
import { dayTotals } from '../../services/calendar';
import { formatAED,currentMonth,type Month } from '../../services/spending';
import { dateKey,fromDateKey } from '../expense/dates';
import { CalendarGrid } from './CalendarGrid';

export function SpendingCalendar({initial,onSelectMonth,onSelectDay}:{initial:Month;onSelectMonth:(period:Month)=>void;onSelectDay:(period:Month,day:string)=>void}){
  const {colors}=useDesignSystem();
  const [period,setPeriod]=useState(initial);
  const [selected,setSelected]=useState<string|null>(null);
  const {expenses,loading,error,refreshing,refresh}=useMonthlySpending(period);
  const activity=useMemo(()=>dayTotals(expenses),[expenses]);
  const initialCloudPending=useInitialCloudPending();
  const ready=!loading&&!error&&!refreshing&&!initialCloudPending;
  const stats=selected?activity.get(selected):undefined;
  function change(next:Month){setPeriod(next);setSelected(null);}
  return <View style={styles.content}>
    <CalendarGrid period={period} onPeriod={change} selected={selected} onDay={setSelected} activity={ready?activity:undefined}/>
    <View style={styles.legend}><Text style={{color:colors.mutedText,fontSize:12}}>Lower spending</Text>{[0,0.25,0.5,0.75].map(opacity=><View key={opacity} style={[styles.swatch,{backgroundColor:colors.surfaceGlass}]}><View style={[StyleSheet.absoluteFill,{backgroundColor:colors.primary,opacity,borderRadius:4}]}/></View>)}<Text style={{color:colors.mutedText,fontSize:12}}>Higher</Text></View>
    <View style={[styles.summary,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
      <Text style={{color:colors.mutedText,fontWeight:'600'}}>{selected?fromDateKey(selected).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}):'Select a day'}</Text>
      {error?<LiquidPressable profile="subtle" accessibilityRole="button" onPress={refresh} style={styles.action}><Text style={{color:colors.danger}}>Unable to load spending · Retry</Text></LiquidPressable>:!ready?<Text style={{color:colors.mutedText}}>Updating spending…</Text>:selected?<><Text style={{color:colors.text,fontSize:28,fontWeight:'800',fontVariant:['tabular-nums']}}>{formatAED(stats?.total??0)}</Text><Text style={{color:colors.mutedText}}>{stats?.count??0} recorded expenses</Text></>:<Text style={{color:colors.mutedText}}>Explore daily spending</Text>}
      {selected&&<LiquidPressable profile="capsule" disabled={!ready} highlightRadius={radii.md} accessibilityRole="button" onPress={()=>onSelectDay(period,selected)} style={[styles.action,{backgroundColor:colors.primarySoft,opacity:ready?1:0.5}]}><Text style={{color:colors.text,fontWeight:'800'}}>View day’s transactions</Text></LiquidPressable>}
    </View>
    <LiquidPressable profile="capsule" highlightRadius={radii.md} accessibilityRole="button" onPress={()=>onSelectMonth(period)} style={[styles.action,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'800'}}>View whole month</Text></LiquidPressable>
    <LiquidPressable profile="subtle" accessibilityRole="button" onPress={()=>{setPeriod(currentMonth());setSelected(dateKey(new Date()));}} style={styles.action}><Text style={{color:colors.primary,fontWeight:'700'}}>Today</Text></LiquidPressable>
  </View>;
}
const styles=StyleSheet.create({content:{gap:spacing.md},legend:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.xs,flexWrap:'wrap'},swatch:{width:13,height:13,borderRadius:4,overflow:'hidden'},summary:{borderRadius:radii.lg,borderWidth:1,padding:spacing.md,gap:spacing.sm},action:{minHeight:44,borderRadius:radii.md,alignItems:'center',justifyContent:'center',padding:spacing.sm}});
