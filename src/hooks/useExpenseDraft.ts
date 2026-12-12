import { useEffect, useRef, useState } from 'react';
import type { Expense } from '../database/schema';
import { dateKey } from '../components/expense/dates';
import type { ExpenseDraft } from '../services/expenseDraft';
import { draftRepository } from '../repositories/draftRepository';

function initialDraft(expense?:Expense):ExpenseDraft{
  return {amount:expense?(expense.amountCents/100).toFixed(2):'',category:expense?.category??'Food',date:expense?.date??dateKey(new Date()),note:expense?.note??'',title:expense?.title??''};
}
export function useExpenseDraft(initial?:Expense){
  const [draft,setDraft]=useState(()=>initialDraft(initial));
  const latest=useRef(draft);
  const [ready,setReady]=useState(Boolean(initial));
  const [warning,setWarning]=useState(false);
  const alive=useRef(true);
  const version=useRef(0);
  useEffect(()=>{
    alive.current=true;
    let active=true;
    if(!initial)void draftRepository.read().then(value=>{
      if(!active)return;
      if(value){latest.current=value;setDraft(value);}
      setReady(true);
    }).catch(()=>{if(active){setWarning(true);setReady(true);}});
    return()=>{active=false;alive.current=false;};
  },[initial]);
  function change(update:Partial<ExpenseDraft>|((current:ExpenseDraft)=>Partial<ExpenseDraft>)){
    const next={...latest.current,...(typeof update==='function'?update(latest.current):update)};
    latest.current=next;setDraft(next);
    if(!initial){
      const current=++version.current;
      void draftRepository.write(next).then(()=>{if(alive.current&&version.current===current)setWarning(false);}).catch(()=>{if(alive.current&&version.current===current)setWarning(true);});
    }
  }
  function resetAfterSave(){
    version.current++;
    const next={...initialDraft(),category:latest.current.category};
    latest.current=next;setDraft(next);setWarning(false);
  }
  return {draft,ready,warning,change,resetAfterSave};
}
