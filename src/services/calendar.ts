import type { Expense } from '../database/schema';
import { monthRange, type Month } from './spending';

export function calendarRows(period:Month):(string|null)[][] {
  const {start,days}=monthRange(period);
  const offset=(new Date(period.year,period.month-1,1,12).getDay()+6)%7;
  const cells=Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{
    const day=i-offset+1;
    return day<1||day>days?null:start.slice(0,8)+String(day).padStart(2,'0');
  });
  return Array.from({length:cells.length/7},(_,i)=>cells.slice(i*7,i*7+7));
}
export function periodForDate(key:string):Month {
  return {year:Number(key.slice(0,4)),month:Number(key.slice(5,7))};
}
export function dayTotals(expenses:readonly Expense[]){
  const result=new Map<string,{total:number;count:number}>();
  for(const e of expenses){
    const current=result.get(e.date)??{total:0,count:0};
    result.set(e.date,{total:current.total+e.amountCents,count:current.count+1});
  }
  return result;
}
export function spendingIntensity(total:number,max:number):number{
  return total>0&&max>0?0.2+0.55*Math.min(1,total/max):0;
}
