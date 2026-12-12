import type { FunctionReturnType } from 'convex/server';
import { convexClient } from './client';
import { expenseApi } from './expenseApi';
import { getDatabase } from '../database/client';
import { serializeWrite } from '../database/writeQueue';
import { expenseRepository } from '../repositories/expenseRepository';
import { acknowledgeCloudOperation,markCloudConflict,mergeCloudPage,nextCloudOperation } from '../repositories/cloudOutbox';

let active=false,running=false,requested=false;
let initialSnapshotComplete=false;
let onInitialSnapshot:(()=>void)|undefined;
let retry:ReturnType<typeof setTimeout>|undefined;

async function synchronize(){
  if(!active||running)return;
  running=true;
  requested=false;
  try{
    // Pull only after queued edits are acknowledged or marked conflicted.
    // Limit each upload batch so other devices' changes are not starved.
    for(let i=0;i<50&&active;i++){
      const operation=await nextCloudOperation();
      if(!operation)break;
      const result=await convexClient.mutation(expenseApi.apply,{operation});
      if(result.status==='applied')await acknowledgeCloudOperation(operation,result.version);
      else{
        await markCloudConflict(operation);
        console.warn('Budgetit demo sync: an expense has a version conflict; local changes retained.');
      }
      if(i===49)requested=true;
    }
    let cursor:string|null=null;
    while(active){
      const page:FunctionReturnType<typeof expenseApi.snapshot>=await convexClient.query(expenseApi.snapshot,{paginationOpts:{cursor,numItems:50}});
      if(await mergeCloudPage(page.page))expenseRepository.invalidate();
      if(page.isDone){
        if(!initialSnapshotComplete){
          const db=await getDatabase();
          await serializeWrite(()=>db.runAsync('INSERT OR IGNORE INTO cloud_bootstrap(id) VALUES(1)'));
          initialSnapshotComplete=true;
        }
        const ready=onInitialSnapshot;
        onInitialSnapshot=undefined;
        ready?.();
        break;
      }
      if(page.continueCursor===cursor)throw new Error('Cloud cursor did not advance');
      cursor=page.continueCursor;
    }
  }catch{
    // No expense content in diagnostics. Durable operations remain in SQLite.
    console.warn('Budgetit demo sync unavailable; pending changes retained.');
    if(active)retry=setTimeout(()=>{retry=undefined;requestSync();},5000);
  }finally{
    running=false;
    if(active&&requested&&!retry)void synchronize();
  }
}
function requestSync(){
  requested=true;
  if(!retry)void synchronize();
}
export function startCloudSync(onReady:()=>void){
  active=true;
  onInitialSnapshot=onReady;
  const unsubscribeLocal=expenseRepository.subscribe(requestSync);
  const watch=convexClient.watchQuery(expenseApi.revision,{});
  const unsubscribeCloud=watch.onUpdate(requestSync);
  requestSync();
  return ()=>{
    active=false;requested=false;onInitialSnapshot=undefined;
    if(retry){clearTimeout(retry);retry=undefined;}
    unsubscribeLocal();unsubscribeCloud();
  };
}
