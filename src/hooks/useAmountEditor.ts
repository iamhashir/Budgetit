import { useRef,useState } from 'react';
import { finishAmount,nextAmount } from '../services/amountEditor';
type Session={value:string;closing:boolean};

export function useAmountEditor(commit:(amount:string)=>void){
  const session=useRef<Session|null>(null);
  const [value,setValue]=useState('');
  const [visible,setVisible]=useState(false);
  const [active,setActive]=useState(false);
  function open(initial:string){
    if(session.current)return;
    session.current={value:initial,closing:false};
    setValue(initial);setActive(true);setVisible(true);
  }
  function key(input:string){
    const current=session.current;
    if(!current||current.closing)return;
    current.value=nextAmount(current.value,input);setValue(current.value);
  }
  function close(){
    const current=session.current;
    if(!current||current.closing)return;
    current.closing=true;setVisible(false);
  }
  function preset(amount:string){
    const current=session.current;
    if(!current||current.closing)return;
    current.value=amount;setValue(amount);close();
  }
  function closed(){
    const current=session.current;
    if(!current)return;
    session.current=null;
    commit(finishAmount(current.value));
    setVisible(false);setActive(false);
  }
  return {value,visible,active,open,key,preset,close,closed};
}
