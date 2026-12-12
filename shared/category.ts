import { categoryOptions,isValidCategory,type Category } from './expense';
export type CategoryPreference={name:Category;enabled:boolean;version:number};
export type CategoryOperation={name:Category;enabled:boolean;operationId:string};
export function activeCategories(history:readonly Category[],preferences:readonly CategoryPreference[]):Category[]{
  const overrides=new Map(preferences.map(p=>[p.name,p.enabled]));
  return categoryOptions([...history,...preferences.filter(p=>p.enabled).map(p=>p.name)]).filter(name=>overrides.get(name)!==false);
}
export function validateCategoryName(name:string){
  if(!isValidCategory(name))throw new Error('Invalid category name');
}
