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
const {filterTransactions,groupTransactions}=load(path.resolve(__dirname,'../src/services/transactions.ts'));
const data=[{id:'a',date:'2026-12-01',createdAt:'2026-12-01T00:00:00Z',category:'Food',note:'Lunch',amountCents:2550},{id:'b',date:'2026-12-02',createdAt:'2026-12-02T00:00:00Z',category:'Transport',note:'Fuel',amountCents:12000},{id:'c',date:'2026-12-01',createdAt:'2026-12-01T01:00:00Z',category:'Food',note:'Coffee',amountCents:1500}];
test('search and category filter compose without mutation',()=>{
 assert.deepEqual(filterTransactions(data,' coffee ','Food','newest').map(x=>x.id),['c']);
 assert.deepEqual(filterTransactions(data,'25.50',null,'newest').map(x=>x.id),['a']);
 assert.deepEqual(data.map(x=>x.id),['a','b','c']);
});
test('chronological groups and highest amount ordering',()=>{
 const recent=filterTransactions(data,'',null,'newest');
 assert.deepEqual(recent.map(x=>x.id),['b','c','a']);
 assert.deepEqual(groupTransactions(recent,'newest').map(x=>x.data.length),[1,2]);
 assert.deepEqual(filterTransactions(data,'',null,'oldest').map(x=>x.id),['a','c','b']);
 assert.deepEqual(groupTransactions(filterTransactions(data,'',null,'highest'),'highest')[0].data.map(x=>x.id),['b','a','c']);
});
