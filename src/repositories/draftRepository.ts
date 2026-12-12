import { serializeWrite } from '../database/writeQueue';
import { getDatabase } from '../database/client';
import { validateDraft, type ExpenseDraft } from '../services/expenseDraft';

// Serialize writes so a rapid keypad sequence cannot persist an older value last.
let queue:Promise<unknown>=Promise.resolve();
export function enqueueDraft<T>(operation:()=>Promise<T>):Promise<T>{
  const result=queue.then(operation);
  queue=result.catch(()=>{});
  return result;
}
export const draftRepository={
  read():Promise<ExpenseDraft|null>{
    return enqueueDraft(async()=>{
      const db=await getDatabase();
      const draft=await db.getFirstAsync<ExpenseDraft>('SELECT amount, category, date, note, title FROM expense_draft WHERE id=1');
      return draft&&validateDraft(draft)?draft:null;
    });
  },
  write(draft:ExpenseDraft):Promise<void>{
    return enqueueDraft(async()=>{
      if(!validateDraft(draft))throw new Error('Invalid draft');
      const db=await getDatabase();
      await serializeWrite(()=>db.runAsync('INSERT INTO expense_draft (id,amount,category,date,note,title) VALUES (1,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET amount=excluded.amount,category=excluded.category,date=excluded.date,note=excluded.note,title=excluded.title',draft.amount,draft.category,draft.date,draft.note,draft.title??''));
    });
  }
};
