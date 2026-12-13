// Test the actual TypeScript financial service without native or chart dependencies.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const {load}=require('./loadTypeScript.cjs');
const {validateDraft,recentAmounts}=load(path.resolve(__dirname,'../src/services/expenseDraft.ts'));
test('draft accepts incomplete keypad input and rejects invalid fields',()=>{
 const draft={amount:'12.',category:'Food',date:'2026-12-12',note:''};
 assert.ok(validateDraft(draft));
 assert.ok(validateDraft({...draft,amount:''}));
 assert.equal(validateDraft({...draft,amount:'12.345'}),false);
 assert.equal(validateDraft({...draft,category:' unknown '}),false);
 assert.ok(validateDraft({...draft,category:'Travel'}));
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

const {resolveEntryLayout}=load(path.resolve(__dirname,'../src/theme/entryLayout.ts'));
test('responsive entry uses measured viewport with bounded key sizes and adaptive columns',()=>{
 const small=resolveEntryLayout(260,270,1);
 const regular=resolveEntryLayout(340,500,1);
 const tall=resolveEntryLayout(400,750,1);
 const largeText=resolveEntryLayout(340,500,2);
 assert.ok(small.columns<regular.columns);
 assert.ok(largeText.columns<regular.columns);
 assert.ok(small.keyHeight>=44);
 assert.ok(tall.keyHeight>regular.keyHeight);
 assert.ok(tall.keyHeight<=72);
 assert.ok(tall.gap>small.gap);
 assert.ok(tall.categoryHeight<=104);
 assert.ok(resolveEntryLayout(100,150,3).columns>=1);
 assert.deepEqual(resolveEntryLayout(0,0),resolveEntryLayout(320,420));
 assert.ok(resolveEntryLayout(1000,800).columns<=4);
});

const {canVisitEntryStage,furthestEntryStage,afterAmount}=load(path.resolve(__dirname,'../src/services/entryProgress.ts'));
test('progress navigation preserves completed stages, including skipped merchant',()=>{
 assert.equal(afterAmount('amount'),'merchant');
 assert.equal(afterAmount('category'),'category');
 assert.equal(furthestEntryStage('category','amount'),'category');
 assert.equal(canVisitEntryStage('category','category',true),true);
 assert.equal(canVisitEntryStage('category','category',false),false);
 assert.equal(canVisitEntryStage('category','merchant',true),false);
 assert.equal(canVisitEntryStage('amount','category',false),true);
});

test('category tile width uses the same slots regardless of final row count',()=>{
 for(const width of [260,340,400,560]){
   const l=resolveEntryLayout(width,500);
   assert.ok(Math.abs(l.categoryWidth*l.columns+l.columnGap*(l.columns-1)-width)<0.001);
 }
});

test('glass foreground has opaque bases and readable text on gradient stops',()=>{
 const {semanticColors}=load(path.resolve(__dirname,'../src/theme/tokens/semantic.ts'));
 function luminance(hex){
   assert.match(hex,/^#[0-9a-f]{6}$/i);
   const [r,g,b]=[1,3,5].map(i=>{const n=parseInt(hex.slice(i,i+2),16)/255;return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4;});
   return .2126*r+.7152*g+.0722*b;
 }
 function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
 for(const colors of Object.values(semanticColors)){
   const m=colors.material;
   for(const fill of [m.base,...m.raised,...m.selected,...m.nav]){
      assert.ok(ratio(colors.text,fill)>=4.5);
      assert.ok(ratio(colors.mutedText,fill)>=4.5);
   }
   for(const bg of m.backdrop)assert.ok(ratio(m.edge,bg)>=2);
 }
});

test('glass elevation separates panel, key, action and navigation without bright resting highlights',()=>{
 const {glassMaterials}=load(path.resolve(__dirname,'../src/theme/tokens/material.ts'));
 const {components}=load(path.resolve(__dirname,'../src/theme/tokens/components.ts'));
 const {depth}=components.material;
 assert.ok(depth.panel.elevation>depth.control.elevation);
 assert.ok(depth.action.elevation>depth.control.elevation);
 assert.ok(depth.nav.elevation>depth.panel.elevation);
 assert.ok(depth.control.y>0);
 assert.ok(glassMaterials.dark.shadowOpacity>glassMaterials.light.shadowOpacity);
 const alpha=s=>Number(s.slice(s.lastIndexOf(',')+1,-1));
 assert.ok(alpha(glassMaterials.dark.highlight)<=0.08);
 assert.ok(alpha(glassMaterials.dark.actionHighlight)<=0.08);
 assert.ok(alpha(glassMaterials.dark.scrim[1])>alpha(glassMaterials.dark.scrim[0]));
 assert.equal(components.material.ambientStops.length,glassMaterials.dark.ambientPurple.length);
 assert.equal(components.material.scrimStops.length,glassMaterials.dark.scrim.length);
});
