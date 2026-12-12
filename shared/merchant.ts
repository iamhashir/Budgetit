import { isValidTitle,isValidCategory } from './expense';

export type Merchant={key:string;name:string};
export type MerchantSuggestion=Merchant & {category?:string};
export function merchant(value:string):Merchant|null{
  if(!isValidTitle(value))return null;
  const name=value.normalize('NFC').trim().replace(/\s+/g,' ');
  if(!name||!isValidTitle(name)||!/[\p{L}\p{N}]/u.test(name))return null;
  return {key:name.toLowerCase().normalize('NFC'),name};
}
export function validateMerchant(record:Merchant){
  const canonical=merchant(record.name);
  if(!canonical||canonical.name!==record.name||canonical.key!==record.key)throw new Error('Invalid merchant');
}
// History arrives most recently updated first. A merchant is independent of its classification.
export function merchantSuggestions(saved:readonly Merchant[],history:readonly {title:string;category:string}[]):MerchantSuggestion[]{
  const catalogue=new Map(saved.map(entry=>[entry.key,entry]));
  const suggestions=new Map<string,MerchantSuggestion>();
  for(const row of history){
    const entry=merchant(row.title);
    if(entry&&!suggestions.has(entry.key))suggestions.set(entry.key,{...(catalogue.get(entry.key)??entry),...(isValidCategory(row.category)?{category:row.category}:{})});
  }
  for(const entry of saved)if(!suggestions.has(entry.key))suggestions.set(entry.key,entry);
  return [...suggestions.values()];
}
export function suggestedCategory(entry:MerchantSuggestion,active:readonly string[],currentName:string,currentCategory:string):string{
  if(merchant(currentName)?.key===entry.key&&active.includes(currentCategory))return currentCategory;
  return entry.category&&active.includes(entry.category)?entry.category:'';
}
