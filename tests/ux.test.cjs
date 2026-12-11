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
const {shouldDismissSheet,resistedSheetDrag}=load(path.resolve(__dirname,'../src/ui/motion/sheetPhysics.ts'));
const {validateDraft,recentAmounts}=load(path.resolve(__dirname,'../src/services/expenseDraft.ts'));
test('sheet release requires distance or deliberate downward velocity',()=>{
 assert.equal(shouldDismissSheet(20,100),false);
 assert.equal(shouldDismissSheet(100,0),true);
 assert.equal(shouldDismissSheet(20,900),true);
 assert.equal(shouldDismissSheet(-20,1000),false);
 assert.equal(resistedSheetDrag(-200),-24);
 assert.equal(resistedSheetDrag(1000),260);
});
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
