import { useEffect,useState,useSyncExternalStore } from 'react';
import { expenseRepository } from '../repositories/expenseRepository';
import { getActiveCategories } from '../repositories/categoryRepository';
export function useCategories(){
  const revision=useSyncExternalStore(expenseRepository.subscribe,expenseRepository.getRevision,expenseRepository.getRevision);
  const [categories,setCategories]=useState<string[]>([]);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState(false);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    let active=true;
    void getActiveCategories().then(value=>{if(active){setCategories(value);setReady(true);setError(false);}}).catch(()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[revision,attempt]);
  return {categories,ready,error,retry:()=>setAttempt(n=>n+1)};
}
