import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';
import { calendarRows, spendingIntensity } from '../../services/calendar';
import { formatAED, monthLabel, shiftMonth, type Month } from '../../services/spending';
import { dateKey,fromDateKey } from '../expense/dates';

type Props={period:Month;onPeriod:(period:Month)=>void;selected:string|null;onDay:(date:string)=>void;activity?:ReadonlyMap<string,{total:number;count:number}>;disabled?:boolean};
export function CalendarGrid({period,onPeriod,selected,onDay,activity,disabled=false}:Props){
  const {colors}=useDesignSystem();
  const [jump,setJump]=useState(false);
  const [year,setYear]=useState(period.year);
  const today=dateKey(new Date());
  const max=Math.max(0,...Array.from(activity?.values()??[],value=>value.total));
  function openJump(){setYear(period.year);setJump(true);}
  return <View style={styles.stack}>
    <View style={styles.header}>
      <LiquidPressable profile="subtle" disabled={jump?year===1900:period.year===1900&&period.month===1} accessibilityRole="button" accessibilityLabel={jump?'Previous year':'Previous month'} onPress={()=>jump?setYear(y=>y-1):onPeriod(shiftMonth(period,-1))} style={styles.arrow}><SymbolView name={{ios:'chevron.left',android:'chevron_left',web:'chevron_left'}} size={22} tintColor={colors.primary}/></LiquidPressable>
      <LiquidPressable profile="capsule" containerStyle={{flex:1,minWidth:0}} highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel={jump?'Return to calendar':monthLabel(period)+', choose month and year'} onPress={()=>jump?setJump(false):openJump()} style={styles.title}>
        <Text style={{color:colors.text,fontSize:17,fontWeight:'800',textAlign:'center'}}>{jump?year:monthLabel(period)}</Text><SymbolView name={{ios:'chevron.down',android:'expand_more',web:'expand_more'}} size={18} tintColor={colors.primary}/>
      </LiquidPressable>
      <LiquidPressable profile="subtle" disabled={jump?year===9999:period.year===9999&&period.month===12} accessibilityRole="button" accessibilityLabel={jump?'Next year':'Next month'} onPress={()=>jump?setYear(y=>y+1):onPeriod(shiftMonth(period,1))} style={styles.arrow}><SymbolView name={{ios:'chevron.right',android:'chevron_right',web:'chevron_right'}} size={22} tintColor={colors.primary}/></LiquidPressable>
    </View>
    {jump?<View style={styles.stack}>{Array.from({length:4},(_,row)=><View key={row} style={styles.week}>{Array.from({length:3},(_,col)=>{
      const month=row*3+col+1,active=period.year===year&&period.month===month;
      const label=new Date(year,month-1,1,12).toLocaleDateString(undefined,{month:'short'});
      return <LiquidPressable key={month} profile="capsule" containerStyle={styles.cell} highlightRadius={radii.md} accessibilityRole="button" accessibilityState={{selected:active}} onPress={()=>{onPeriod({year,month});setJump(false);}} style={[styles.day,{backgroundColor:active?colors.primarySoft:colors.surfaceGlass,borderColor:active?colors.primary:colors.border}]}><Text style={{color:colors.text,fontWeight:active?'800':'600'}}>{label}</Text></LiquidPressable>;
    })}</View>)}</View>:<>
      <View style={styles.week}>{['M','T','W','T','F','S','S'].map((day,i)=><Text key={i} style={[styles.cell,{textAlign:'center',color:colors.mutedText,fontWeight:'600'}]}>{day}</Text>)}</View>
      {calendarRows(period).map((row,i)=><View key={i} style={styles.week}>{row.map((key,j)=>{
        if(!key)return <View key={j} style={styles.cell}/>;
        const active=key===selected, isToday=key===today, stats=activity?.get(key);
        const intensity=spendingIntensity(stats?.total??0,max);
        return <LiquidPressable key={key} profile="subtle" containerStyle={styles.cell} highlightRadius={radii.sm} disabled={disabled} accessibilityRole="button" accessibilityState={{selected:active,disabled}} accessibilityLabel={fromDateKey(key).toLocaleDateString(undefined,{dateStyle:'full'})+(activity?', '+formatAED(stats?.total??0):'')} onPress={()=>onDay(key)}
          style={[styles.day,{backgroundColor:active?colors.primarySoft:colors.surfaceGlass,borderColor:active||isToday?colors.primary:colors.transparent}]}>
          {intensity>0&&!active&&<View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:colors.primary,opacity:intensity,borderRadius:radii.sm}]}/>}
          <Text style={{color:colors.text,fontWeight:active||isToday?'800':'500'}}>{Number(key.slice(-2))}</Text>
          {activity&&<View style={[styles.dot,{backgroundColor:stats?.count?colors.text:colors.transparent}]}/>}
        </LiquidPressable>;
      })}</View>)}
    </>}
  </View>;
}
const styles=StyleSheet.create({stack:{gap:spacing.xs},header:{flexDirection:'row',alignItems:'center',gap:spacing.xs},arrow:{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'},title:{minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.xs},week:{flexDirection:'row',gap:spacing.xxs},cell:{flex:1,minWidth:0},day:{minHeight:44,borderRadius:radii.sm,borderWidth:1,alignItems:'center',justifyContent:'center',gap:spacing.xxs},dot:{width:4,height:4,borderRadius:2}});
