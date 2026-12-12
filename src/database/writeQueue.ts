// Native SQLite uses separate connections for exclusive transactions.
// Serialize writers so sync reconciliation cannot race local expense/draft writes.
let tail:Promise<unknown>=Promise.resolve();
export function serializeWrite<T>(operation:()=>Promise<T>):Promise<T>{
  const result=tail.then(operation);
  tail=result.catch(()=>{});
  return result;
}
