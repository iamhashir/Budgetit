export const entryStages=['amount','merchant','category'] as const;
export type EntryStage=typeof entryStages[number];
export function canVisitEntryStage(target:EntryStage,furthest:EntryStage,amountValid:boolean){
  return target==='amount'||(amountValid&&entryStages.indexOf(target)<=entryStages.indexOf(furthest));
}
export function furthestEntryStage(current:EntryStage,next:EntryStage):EntryStage{
  return entryStages.indexOf(next)>entryStages.indexOf(current)?next:current;
}
export function afterAmount(furthest:EntryStage):EntryStage{
  return furthest==='category'?'category':'merchant';
}
