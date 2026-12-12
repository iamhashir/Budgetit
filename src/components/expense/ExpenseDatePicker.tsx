import { useEffect,useState } from 'react';
import { StyleSheet,Text,View } from 'react-native';
import { radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';
import { ExpenseSheet } from './ExpenseSheet';
import { dateKey,yesterdayKey } from './dates';
import { periodForDate } from '../../services/calendar';
import { CalendarGrid } from '../calendar/CalendarGrid';

export function ExpenseDatePicker({visible,value,select,close,onClosed}:{visible:boolean;value:string;select:(date:string)=>void;close:()=>void;onClosed?:()=>void}){
  const {colors}=useDesignSystem();
  const [period,setPeriod]=useState(()=>periodForDate(value));
  useEffect(()=>{if(visible)setPeriod(periodForDate(value));},[visible,value]);
  function pick(key:string){if(!visible)return;select(key);close();}
  return <ExpenseSheet visible={visible} title="Date" profile="calendar" close={close} onClosed={onClosed}>
    <View style={styles.quick}>{[{label:'Today',key:dateKey(new Date())},{label:'Yesterday',key:yesterdayKey()}].map(item=><LiquidPressable profile="capsule" containerStyle={{flex:1}} highlightRadius={radii.md} key={item.label} accessibilityRole="button" onPress={()=>pick(item.key)} style={[styles.button,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'700'}}>{item.label}</Text></LiquidPressable>)}</View>
    <CalendarGrid period={period} onPeriod={setPeriod} selected={value} onDay={pick}/>
  </ExpenseSheet>;
}
const styles=StyleSheet.create({quick:{flexDirection:'row',gap:spacing.sm,marginVertical:spacing.sm},button:{minHeight:48,borderRadius:radii.md,alignItems:'center',justifyContent:'center'}});
