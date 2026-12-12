// Test the actual TypeScript financial service without native or chart dependencies.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function load(file) {
  const source = fs.readFileSync(file, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  const localRequire = name => name.startsWith('.') ? load(path.resolve(path.dirname(file), name + '.ts')) : require(name);
  new Function('require', 'module', 'exports', compiled)(localRequire, module, module.exports);
  return module.exports;
}
const {validateDraft,recentAmounts}=load(path.resolve(__dirname,'../src/services/expenseDraft.ts'));
test('draft accepts incomplete keypad input and rejects invalid fields',()=>{
 const draft={amount:'12.',category:'Food',date:'2026-12-12',note:''};
 assert.ok(validateDraft(draft));
 assert.ok(validateDraft({...draft,amount:''}));
 assert.equal(validateDraft({...draft,amount:'12.345'}),false);
 assert.equal(validateDraft({...draft,category:'Unknown'}),false);
});
test('recent amounts deduplicate and retain order',()=>{
 assert.deepEqual(recentAmounts([{amountCents:2550},{amountCents:2550},{amountCents:1000},{amountCents:5000},{amountCents:10}]),['25.50','10.00','50.00']);
});

const {nextAmount,finishAmount}=load(path.resolve(__dirname,'../src/services/amountEditor.ts'));
test('keypad edits are pure and normalize unfinished decimal on close',()=>{
 const original='25.50';
 let local=original;
 local=nextAmount(local,'back');local=nextAmount(local,'9');
 assert.equal(original,'25.50');
 assert.equal(local,'25.59');
 assert.equal(finishAmount('12.'),'12');
 assert.equal(finishAmount(''),'');
 assert.equal(nextAmount('12.34','5'),'12.34');
});

const {calendarRows,dayTotals,spendingIntensity,periodForDate}=load(path.resolve(__dirname,'../src/services/calendar.ts'));
const {filterTransactions}=load(path.resolve(__dirname,'../src/services/transactions.ts'));
test('calendar rows start Monday and handle leap days',()=>{
 const rows=calendarRows({year:2024,month:2});
 assert.deepEqual(rows[0].slice(0,4),[null,null,null,'2024-02-01']);
 assert.equal(rows.flat().filter(Boolean).length,29);
 assert.ok(rows.flat().includes('2024-02-29'));
 assert.deepEqual(periodForDate('2026-12-13'),{year:2026,month:12});
});
test('daily totals use integer fils and date filters compose',()=>{
 const expenses=[{id:'a',date:'2026-12-01',createdAt:'a',amountCents:2550,category:'Food',note:''},{id:'b',date:'2026-12-01',createdAt:'b',amountCents:100,category:'Food',note:''},{id:'c',date:'2026-12-02',createdAt:'c',amountCents:900,category:'Transport',note:''}];
 assert.deepEqual(dayTotals(expenses).get('2026-12-01'),{total:2650,count:2});
 assert.deepEqual(filterTransactions(expenses,'','Food','newest','2026-12-02'),[]);
 assert.equal(filterTransactions(expenses,'',null,'newest','2026-12-01').length,2);
 assert.equal(spendingIntensity(0,2650),0);
 assert.ok(spendingIntensity(900,2650)<spendingIntensity(2650,2650));
});
