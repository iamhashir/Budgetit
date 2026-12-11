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
const { monthRange, shiftMonth, summarizeSpending, formatAED } = load(path.resolve(__dirname, '../src/services/spending.ts'));
test('calendar ranges handle leap years and year boundaries', () => {
  assert.deepEqual(monthRange({year:2024,month:2}), {start:'2024-02-01',end:'2024-02-29',days:29});
  assert.equal(monthRange({year:2025,month:2}).days,28);
  assert.deepEqual(shiftMonth({year:2026,month:12},1),{year:2027,month:1});
  assert.deepEqual(shiftMonth({year:1900,month:1},-1),{year:1900,month:1});
});
test('totals, daily values, and categories use integer fils', () => {
  const expenses = [
    {amountCents:2550, category:'Food',date:'2026-12-01'},
    {amountCents:12000, category:'Transport',date:'2026-12-01'},
    {amountCents:450, category:'Food',date:'2026-12-31'}
  ];
  const summary = summarizeSpending(expenses,31);
  assert.equal(summary.total,15000);
  assert.equal(summary.daily[0],14550);
  assert.equal(summary.daily[30],450);
  assert.equal(summary.categories[0].category,'Transport');
  assert.equal(summary.categories[0].share,0.8);
  assert.equal(summary.categories[1].cents,3000);
  assert.equal(summary.count,3);
  assert.equal(formatAED(2550),'AED 25.50');
});
test('empty months have zero totals and finite shares', () => {
  const summary = summarizeSpending([],28);
  assert.equal(summary.total,0);
  assert.equal(summary.daily.length,28);
  assert.ok(summary.daily.every(value=>value===0));
  assert.ok(summary.categories.every(item=>item.share===0));
});
