export const expenseCategoryColors = {
  light: { Food: '#A65308', Transport: '#225BAA', Shopping: '#A82E70', Bills: '#6946BD', Health: '#167653', Other: '#526478' },
  dark: { Food: '#FFC16D', Transport: '#8BBFFF', Shopping: '#FF9BD1', Bills: '#C1AAFF', Health: '#70E2B5', Other: '#B4C4D8' },
} as const;

import { CATEGORIES } from '../../../shared/expense';
export function categoryColor(mode:keyof typeof expenseCategoryColors,category:string):string {
  const builtIn=CATEGORIES.find(c=>c===category);
  if(builtIn)return expenseCategoryColors[mode][builtIn];
  // Stable category accent across devices, reusing the existing category palette.
  const hash=Array.from(category).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
  return expenseCategoryColors[mode][CATEGORIES[hash%CATEGORIES.length]??'Other'];
}
