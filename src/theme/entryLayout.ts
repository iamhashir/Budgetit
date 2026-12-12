import { components } from './tokens/components';
import { spacing } from './tokens/primitives';

const entry=components.entry;
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
export function resolveEntryLayout(width:number,height:number,fontScale=1){
  // Inputs are measured content bounds in dp, not physical screen pixels.
  const w=width>0?Math.min(width,entry.maxWidth):entry.compactWidth;
  const h=height>0?height:entry.compactHeight;
  const compact=h<entry.compactHeight||w<entry.compactWidth||fontScale>entry.categoryMaxFontScale;
  const expanded=!compact&&h>=entry.expandedHeight;
  const gap=compact?entry.sectionGap.compact:expanded?entry.sectionGap.expanded:entry.sectionGap.regular;
  const columnGap=compact?spacing.sm:spacing.md;
  const minWidth=entry.categoryMinWidth*Math.max(1,fontScale/entry.categoryMaxFontScale);
  const columns=clamp(Math.floor((w+columnGap)/(minWidth+columnGap)),1,entry.categoryMaxColumns);
  return {
    gap,columnGap,columns,
    categoryWidth:Math.max(1,(w-columnGap*(columns-1))/columns),
    amountSize:Math.round(clamp(w*entry.amount.widthRatio,entry.amount.minSize,entry.amount.maxSize)),
    keyHeight:Math.round(clamp(h*entry.key.heightRatio,entry.key.minHeight,entry.key.maxHeight)),
    categoryHeight:Math.round(clamp(h*entry.category.heightRatio,entry.category.minHeight,entry.category.maxHeight)),
  };
}
export type EntryLayout=ReturnType<typeof resolveEntryLayout>;
