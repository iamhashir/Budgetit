import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { radii, spacing, useDesignSystem } from '../../theme';
import { ExpenseSheet } from './ExpenseSheet';
import { dateKey, fromDateKey, yesterdayKey } from './dates';
import { LiquidPressable } from '../../ui/motion';

export function ExpenseDatePicker({ visible, value, select, close, onClosed }: { visible: boolean; value: string; select: (date: string) => void; close: () => void; onClosed?:()=>void }) {
  const { colors } = useDesignSystem();
  const [month, setMonth] = useState(() => fromDateKey(value));
  useEffect(() => { if (visible) setMonth(fromDateKey(value)); }, [visible, value]);
  const y = month.getFullYear(), m = month.getMonth();
  const offset = (new Date(y,m,1).getDay()+6)%7;
  const days = new Date(y,m+1,0).getDate();
  const slots = Array.from({length: Math.ceil((offset+days)/7)*7}, (_,i) => i-offset+1);
  function pick(key: string) { select(key); close(); }
  return <ExpenseSheet visible={visible} title="Date" profile="calendar" close={close} onClosed={onClosed}>
    <View style={styles.quick}>{[{label:'Today',key:dateKey(new Date())},{label:'Yesterday',key:yesterdayKey()}].map(item =>
      <LiquidPressable profile="capsule" containerStyle={{flex:1}} highlightRadius={radii.md} key={item.label} accessibilityRole="button" onPress={() => pick(item.key)} style={[styles.quickButton,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'700'}}>{item.label}</Text></LiquidPressable>)}</View>
    <View style={styles.month}>
      <LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Previous month" disabled={y===1900&&m===0} onPress={() => setMonth(new Date(y,m-1,1))} style={styles.arrow}><SymbolView name={{ios:'chevron.left',android:'chevron_left',web:'chevron_left'}} size={24} tintColor={colors.text}/></LiquidPressable>
      <Text style={{color:colors.text,fontSize:17,fontWeight:'800'}}>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</Text>
      <LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Next month" disabled={y===9999&&m===11} onPress={() => setMonth(new Date(y,m+1,1))} style={styles.arrow}><SymbolView name={{ios:'chevron.right',android:'chevron_right',web:'chevron_right'}} size={24} tintColor={colors.text}/></LiquidPressable>
    </View>
    <View style={styles.week}>{['M','T','W','T','F','S','S'].map((day,i)=><Text key={i} style={{flex:1,textAlign:'center',color:colors.mutedText,fontWeight:'600'}}>{day}</Text>)}</View>
    {Array.from({length:slots.length/7},(_,i)=>slots.slice(i*7,i*7+7)).map((row,i)=><View key={i} style={styles.week}>{row.map(d=>{
      if(d<1||d>days)return <View key={d} style={{flex:1}}/>;
      const key=dateKey(new Date(y,m,d,12)), selected=key===value;
      return <LiquidPressable profile="subtle" containerStyle={{flex:1}} highlightRadius={radii.md} key={d} accessibilityRole="button" accessibilityLabel={key} accessibilityState={{selected}} onPress={()=>pick(key)} style={[styles.day,{backgroundColor:selected?colors.primarySoft:'transparent',borderColor:selected?colors.primary:'transparent'}]}><Text style={{color:colors.text,fontWeight:selected?'800':'500'}}>{d}</Text></LiquidPressable>;
    })}</View>)}
  </ExpenseSheet>;
}
const styles=StyleSheet.create({
  quick:{flexDirection:'row',gap:spacing.sm,marginVertical:spacing.sm},
  quickButton:{minHeight:48,borderRadius:radii.md,alignItems:'center',justifyContent:'center'},
  month:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  arrow:{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center'},
  week:{flexDirection:'row',alignItems:'center'},
  day:{minHeight:48,borderRadius:radii.md,borderWidth:1,alignItems:'center',justifyContent:'center'},
});
