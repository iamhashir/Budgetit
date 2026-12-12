import { useRef,useState } from 'react';
import type { Expense } from '../database/schema';
export type ExpenseMenuAction='details'|'edit'|'repeat'|'delete';
export function useExpenseMenu(onAction:(expense:Expense,action:ExpenseMenuAction)=>void){
  const [expense,setExpense]=useState<Expense|null>(null);
  const [visible,setVisible]=useState(false);
  const active=useRef(false);
  const pending=useRef<ExpenseMenuAction|null>(null);
  function open(value:Expense){if(active.current)return;active.current=true;setExpense(value);setVisible(true);}
  function close(){setVisible(false);}
  function choose(action:ExpenseMenuAction){if(!active.current||pending.current||!visible)return;pending.current=action;setVisible(false);}
  function closed(){if(!active.current)return;active.current=false;const action=pending.current;pending.current=null;if(expense&&action)onAction(expense,action);setExpense(null);}
  return {expense,visible,open,close,choose,closed};
}
