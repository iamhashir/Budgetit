import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { radii, spacing, useDesignSystem } from '../../theme';
import { ExpenseSheet } from './ExpenseSheet';
import { dateKey, fromDateKey, yesterdayKey } from './dates';
import { tapFeedback } from './feedback';

export function ExpenseDatePicker({ visible, value, select, close }: { visible: boolean; value: string; select: (date: string) => void; close: () => void }) {
  const { colors } = useDesignSystem();
  const [month, setMonth] = useState(() => fromDateKey(value));
  useEffect(() => { if (visible) setMonth(fromDateKey(value)); }, [visible, value]);
  const y = month.getFullYear(), m = month.getMonth();
  const offset = (new Date(y,m,1).getDay()+6)%7;
  const days = new Date(y,m+1,0).getDate();
  const slots = Array.from({length: Math.ceil((offset+days)/7)*7}, (_,i) => i-offset+1);
  function pick(key: string, dismiss: () => void) { tapFeedback(); select(key); dismiss(); }
  return <ExpenseSheet visible={visible} title="Date" close={close}>{dismiss => <>
    <View style={styles.quick}>{[{label:'Today',key:dateKey(new Date())},{label:'Yesterday',key:yesterdayKey()}].map(item =>
      <Pressable key={item.label} accessibilityRole="button" onPress={() => pick(item.key, dismiss)} style={[styles.quickButton,{backgroundColor:colors.surfaceGlass}]}><Text style={{color:colors.text,fontWeight:'700'}}>{item.label}</Text></Pressable>)}</View>
    <View style={styles.month}>
      <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={y===1900&&m===0} onPress={() => setMonth(new Date(y,m-1,1))} style={styles.arrow}><SymbolView name={{ios:'chevron.left',android:'chevron_left',web:'chevron_left'}} size={24} tintColor={colors.text}/></Pressable>
      <Text style={{color:colors.text,fontSize:17,fontWeight:'600'}}>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={y===9999&&m===11} onPress={() => setMonth(new Date(y,m+1,1))} style={styles.arrow}><SymbolView name={{ios:'chevron.right',android:'chevron_right',web:'chevron_right'}} size={24} tintColor={colors.text}/></Pressable>
    </View>
    <View style={styles.week}>{['M','T','W','T','F','S','S'].map((day,i)=><Text key={i} style={{flex:1,textAlign:'center',color:colors.mutedText,fontWeight:'600'}}>{day}</Text>)}</View>
    {Array.from({length:slots.length/7},(_,i)=>slots.slice(i*7,i*7+7)).map((row,i)=><View key={i} style={styles.week}>{row.map(d=>{
      if(d<1||d>days)return <View key={d} style={{flex:1}}/>;
      const key=dateKey(new Date(y,m,d,12)), selected=key===value;
      return <Pressable key={d} accessibilityRole="button" accessibilityLabel={key} accessibilityState={{selected}} onPress={()=>pick(key, dismiss)} style={[styles.day,{backgroundColor:selected?colors.primarySoft:'transparent',borderColor:selected?colors.primary:'transparent'}]}><Text style={{color:colors.text,fontWeight:selected?'800':'500'}}>{d}</Text></Pressable>;
    })}</View>)}
  </>}</ExpenseSheet>;
}
const styles=StyleSheet.create({
  quick:{flexDirection:'row',gap:spacing.sm,marginVertical:spacing.sm},
  quickButton:{flex:1,minHeight:46,borderRadius:radii.pill,alignItems:'center',justifyContent:'center'},
  month:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  arrow:{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center'},
  week:{flexDirection:'row',alignItems:'center'},
  day:{flex:1,minHeight:44,borderRadius:14,borderWidth:1,alignItems:'center',justifyContent:'center'},
});
