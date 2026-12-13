const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {inflateSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p));
const res='android/app/src/main/res/';
function png(file,size,transparent){
 const b=read(file);
 assert.deepEqual([...b.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
 assert.equal(b[24],8);assert.equal(b[25],3);
 let off=8,alpha,parts=[];
 while(off+12<=b.length){
   const length=b.readUInt32BE(off),type=b.toString('ascii',off+4,off+8);
   assert.ok(off+12+length<=b.length);
   const data=b.subarray(off+8,off+8+length);
   if(type==='tRNS')alpha=data;
   if(type==='IDAT')parts.push(data);
   off+=12+length;
   if(type==='IEND')break;
 }
 assert.equal(off,b.length);
 const pixels=inflateSync(Buffer.concat(parts));
 assert.equal(pixels.length,size*(size+1));
 assert.equal(Boolean(alpha),transparent);
 if(transparent){assert.equal(alpha[0],0);assert.ok(alpha.includes(255));}
}
test('Expo and tracked Android launcher resources are valid matching PNGs',()=>{
 const {expo}=JSON.parse(read('app.json'));
 const adaptive=expo.android.adaptiveIcon;
 png(expo.icon,1024,false);
 png(adaptive.foregroundImage,1024,true);
 png(adaptive.monochromeImage,1024,true);
 assert.deepEqual(read(adaptive.foregroundImage),read(res+'drawable-nodpi/budgetit_launcher_foreground.png'));
 assert.deepEqual(read(adaptive.monochromeImage),read(res+'drawable-nodpi/budgetit_launcher_monochrome.png'));
 assert.ok(read(res+'values/colors.xml').toString().includes(adaptive.backgroundColor));
 for(const [density,size] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})){
   for(const [name,alpha] of [['ic_launcher',false],['ic_launcher_round',true]]){
     png(res+'mipmap-'+density+'/'+name+'.png',size,alpha);
     assert.ok(!fs.existsSync(path.join(root,res+'mipmap-'+density+'/'+name+'.webp')));
   }
 }
 for(const version of [26,33])for(const name of ['ic_launcher','ic_launcher_round']){
   const xml=read(res+'mipmap-anydpi-v'+version+'/'+name+'.xml').toString();
   assert.match(xml,/@drawable\/budgetit_launcher_foreground/);
   assert.equal(xml.includes('<monochrome '),version===33);
 }
});

test('startup uses the same static brand image as the launcher before icon fonts load',()=>{
 const {expo}=JSON.parse(read('app.json'));
 const startup=read('src/screens/StartupScreen.tsx').toString();
 assert.ok(startup.includes("require('../../"+expo.icon.replace(/^\.\//,'')+"')"));
 assert.ok(!startup.includes('wallet-outline'));
 assert.ok(!startup.includes('iconsReady'));
 assert.ok(read(res+'values/styles.xml').toString().includes('@color/budgetit_launcher_background'));
});
