import { isValidTitle,isValidCategory } from './expense';

export type ExpenseName={category:string;key:string;name:string};
export function expenseName(category:string,value:string):ExpenseName|null{
  if(!isValidCategory(category)||!isValidTitle(value))return null;
  const name=value.normalize('NFC').trim().replace(/\s+/g,' ');
  if(!name||!isValidTitle(name)||!/[\p{L}\p{N}]/u.test(name))return null;
  return {category,key:name.toLowerCase().normalize('NFC'),name};
}
export function validateExpenseName(record:ExpenseName){
  const canonical=expenseName(record.category,record.name);
  if(!canonical||canonical.name!==record.name||canonical.key!==record.key)throw new Error('Invalid expense name');
}
