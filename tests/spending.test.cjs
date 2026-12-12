// Test the actual TypeScript financial service without native or chart dependencies.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const {load}=require('./loadTypeScript.cjs');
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

test('custom categories remain separate and included in total shares',()=>{
 const summary=summarizeSpending([{category:'Travel',amountCents:2500,date:'2026-12-01'},{category:'Rent',amountCents:7500,date:'2026-12-02'}],31);
 assert.equal(summary.total,10000);
 assert.deepEqual(summary.categories.slice(0,2).map(({category,cents,share})=>({category,cents,share})),[{category:'Rent',cents:7500,share:.75},{category:'Travel',cents:2500,share:.25}]);
});
