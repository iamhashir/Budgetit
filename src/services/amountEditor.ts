// Local editing state is independent of the persisted form draft.
export function nextAmount(value:string,key:string):string {
  if(key==='back')return value.slice(0,-1);
  if(key==='.')return value.includes('.')?value:(value||'0')+'.';
  if(!/^\d$/.test(key))return value;
  const next=value==='0'?key:value+key;
  return /^\d{1,10}(?:\.\d{0,2})?$/.test(next)&&next.length<=13?next:value;
}
export function finishAmount(value:string):string {
  // A trailing decimal is an incomplete input, not a change in value.
  return value.endsWith('.')?value.slice(0,-1):value;
}
