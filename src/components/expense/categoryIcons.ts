export const categoryIcons = {
  Food: 'restaurant-outline',
  Transport: 'car-outline',
  Shopping: 'bag-handle-outline',
  Bills: 'receipt-outline',
  Health: 'heart-outline',
  Other: 'ellipsis-horizontal-circle-outline',
} as const;

import { CATEGORIES } from '../../../shared/expense';
export function categoryIcon(category:string){
  const builtIn=CATEGORIES.find(c=>c===category);
  return builtIn?categoryIcons[builtIn]:'pricetag-outline';
}
