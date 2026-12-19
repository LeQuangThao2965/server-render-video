import {buildSync} from 'esbuild';
import {createRequire} from 'node:module';
import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const mod={exports:{}};
const source=buildSync({absWorkingDir:root,entryPoints:['src/episodes/VengeanceFourPathsEp01/choreography.ts'],bundle:true,write:false,platform:'node',format:'cjs'});
new Function('module','exports','require',source.outputFiles[0].text)(mod,mod.exports,createRequire(import.meta.url));
const {evalPanels,cameraAt}=mod.exports;
const at=f=>evalPanels(f);
const span=(f,n,k)=>Array.from({length:n},(_,i)=>k(at(f+i+1))-k(at(f+i)));
const advance=span(370,7,p=>p.wrath.j.hip.x);
console.log('First launch, hip px per frame', advance);
assert.deepEqual(advance,[3,9,19,34,40,0,0]);
for(const [hit,runner] of [[375,'run1'],[590,'run2']]){
  const p=at(hit);
  for(const d of [1,2]){
    for(const k of ['wrath',runner])assert.deepEqual(at(hit+d)[k].j,p[k].j,'missing impact lock, '+k);
  }
  assert.ok(p.command.contact===1);
  assert.ok(at(hit+8)[runner].opacity>0 && at(hit+21)[runner].opacity===0);
}
const plea=at(537).run2.j;
assert.ok(plea.wristL.y<plea.head.y && plea.wristR.y<plea.head.y,'surrender silhouette');
assert.ok(at(558).command.stop>.95 && at(590).command.stop>.95);
assert.ok(at(713).wrath.j.hip.x<at(703).wrath.j.hip.x-90,'shadow should pull him left');
assert.ok(at(840).taken===1);
assert.equal(at(225).command.contact,0);
// Project stance feet back onto the moving road. Ignore the swing half and
// frames that switch support feet. Do not attribute a camera pan to the gait.
for(const [start,end] of [[172,210],[245,263],[414,475]]){
  let pairs=0, maxSlide=0;
  for(let f=start+1;f<=end;f++){
    const prev=at(f-1),next=at(f);
    for(const key of ['ankleL','ankleR']){
      const a=prev.wrath.j[key],b=next.wrath.j[key];
      if(a.y+prev.wrath.sole<prev.wrath.ground-.01||b.y+next.wrath.sole<next.wrath.ground-.01)continue;
      maxSlide=Math.max(maxSlide,Math.abs((b.x+next.command.street)-(a.x+prev.command.street)));
      pairs++;
    }
  }
  assert.ok(pairs>=(end-start)*.5 && maxSlide<1,'foot skating during sprint at '+start);
  console.log('Stance',start,end,pairs,'pairs, maximum world-space slide',maxSlide.toFixed(3));
}
const cadence=span(165,684,p=>p.command.street);
assert.ok(Math.max(...cadence)>10 && cadence.some(v=>v===0));
assert.ok(cadence.every(x=>x>=0));
for(let f=165;f<873;f++){
 const p=at(f),c=cameraAt(0,f,p);
 assert.ok(Number.isFinite(c.z+c.x+c.y));
 if(p.taken>0){
   const tilt=p.wrath.pose.torsoAngle*.54*Math.PI/180;
   const tipHeight=(70*Math.cos(tilt)+57*Math.abs(Math.sin(tilt)))*p.taken;
   assert.ok(239+(p.wrath.j.head.y-tipHeight-c.y)*c.z>=8,'mask clipped at '+f);
 }
 for(const runner of [p.run1,p.run2]){
   if(runner.opacity>0)assert.ok(runner.pose.x-p.wrath.pose.x>=220,'father too close at '+f);
 }
 if(p.run1.opacity>.5)assert.ok(p.run2.j.head.x-p.run1.j.head.x>110,'merged heads at '+f);
 if(f>=510&&f<=592)assert.ok(p.run2.j.head.x-p.wrath.j.head.x>200,'stop obscured at '+f);
}
assert.ok(!existsSync(root+'public/vengeance/clock.wav'));
assert.doesNotMatch(readFileSync(root+'src/episodes/VengeanceFourPathsEp01/index.tsx','utf8'),/<Audio|clock\.wav/);
console.log('PASS two distinct contacts, surrender, reversal, variable pursuit and silent episode');
