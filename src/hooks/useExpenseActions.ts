import { useRef, useState } from 'react';
import type { Expense } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';
import { successFeedback } from '../ui/motion';

export function useExpenseActions() {
  const [detail,setDetail]=useState<Expense|null>(null);
  const [confirmDelete,setConfirmDelete]=useState(false);
  const [visible,setVisible]=useState(false);
  const [undo,setUndo]=useState<Expense|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const lock=useRef(false);
  const afterClose=useRef<(()=>void)|null>(null);
  function open(expense:Expense,confirm=false){if(lock.current||afterClose.current)return;setError('');setConfirmDelete(confirm);setDetail(expense);setVisible(true);}
  function close(){if(!lock.current)setVisible(false);}
  function edit(navigate:(id:string)=>void){
    if(!detail||lock.current||afterClose.current)return;
    const id=detail.id;
    afterClose.current=()=>navigate(id);
    setVisible(false);
  }
  function closed(){const action=afterClose.current;afterClose.current=null;action?.();}
  async function remove(){
    if(!detail||lock.current)return;
    lock.current=true;setBusy(true);setError('');
    try{
      const fresh=await expenseRepository.getById(detail.id);
      if(!fresh||fresh.updatedAt!==detail.updatedAt||!await expenseRepository.delete(fresh.id,fresh.updatedAt))throw new Error('Missing expense');
      setUndo(fresh);setVisible(false);successFeedback();
    }catch{setError('Unable to delete expense. Try again.');}
    finally{lock.current=false;setBusy(false);}
  }
  async function restore(){
    if(!undo||lock.current)return;
    lock.current=true;setBusy(true);setError('');
    try{await expenseRepository.restore(undo);setUndo(null);successFeedback();}
    catch{setError('Unable to restore expense. Try again.');}
    finally{lock.current=false;setBusy(false);}
  }
  return {detail,confirmDelete,visible,undo,busy,error,open,close,edit,closed,remove,restore};
}
