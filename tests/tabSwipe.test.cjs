const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {load}=require('./loadTypeScript.cjs');
const {resolveTabSwipe:s}=load(path.resolve(__dirname,'../src/navigation/tabSwipe.ts'));
test('horizontal tab swipes advance one adjacent screen without wraparound',()=>{
 assert.equal(s(0,3,-100,0,-300),1);
 assert.equal(s(1,3,-180,5,-800),2);
 assert.equal(s(2,3,100,0,300),1);
 assert.equal(s(1,3,180,5,800),0);
 assert.equal(s(0,3,100,0,800),0);
 assert.equal(s(2,3,-100,0,-800),2);
});
test('short, diagonal, vertical and contradictory flicks do not switch tabs',()=>{
 assert.equal(s(1,3,-20,0,-1000),1);
 assert.equal(s(1,3,-90,80,-500),1);
 assert.equal(s(1,3,-15,120,-300),1);
 assert.equal(s(1,3,-40,0,900),1);
 assert.equal(s(1,3,-40,0,-900),2);
 assert.equal(s(1,3,40,0,900),0);
 assert.equal(s(1,3,NaN,0,0),1);
});
