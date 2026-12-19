import {buildSync} from 'esbuild';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';

const studio=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(studio);
const require=createRequire(import.meta.url);
const {outputFiles}=buildSync({
  stdin:{contents:`
    export * from './src/episodes/VengeanceFourPathsEp01/choreography';
    export {line,stampScale,Surround} from './src/episodes/VengeanceFourPathsEp01/Titles';
    export {episodes} from './src/episodes/registry';
  `,resolveDir:studio,loader:'ts'},
  platform:'node',format:'cjs',bundle:true,packages:'external',write:false,
  jsx:'automatic',
});
const mod={exports:{}};
new Function('module','exports','require',outputFiles[0].text)(mod,mod.exports,require);
const {duration,evalAct1Scene,evalPanels,panelCamera,panelRect,textLane,labelY,episodes,pathCards,panels,set,line,stampScale,Surround}=mod.exports;
const {renderToStaticMarkup}=require('react-dom/server');
const {createElement}=require('react');
const errors=[];
const check=(condition,message)=>{if(!condition)errors.push(message);};
const ep=episodes.find(e=>e.id==='VengeanceFourPathsEp01');
check(ep?.fps===30&&ep.width===1080&&ep.height===1920&&ep.durationInFrames===1080&&duration===1080,'Registry timing or dimensions');
const previous=new Map(),still=new Map();
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let maxHip=0,maxGround=0,maxStill=0,maxKnee=-Infinity,maxGrip=0,maxPin=0,minRibbon=Infinity,samples=0;
const active={};
// Measure the episode's actual Latin captions with the bundled typefaces. Both
// fonts have a Unicode format 4 cmap. Use unkerned advances plus tracking.
function metrics(file){
  const buf=readFileSync(path.join(studio,'public/vengeance/fonts',file+'.ttf'));
  const u16=i=>buf.readUInt16BE(i);
  const tables={};
  for(let i=0;i<u16(4);i++){
    const p=12+i*16;
    tables[buf.toString('ascii',p,p+4)]=buf.readUInt32BE(p+8);
  }
  const {head,cmap,hmtx,hhea}=tables;
  const units=u16(head+18),count=u16(hhea+34);
  let map;
  for(let i=0;i<u16(cmap+2);i++){
    const p=cmap+buf.readUInt32BE(cmap+8+8*i);
    if(u16(p)===4){map=p;break;}
  }
  if(!map)throw new Error('Missing Unicode cmap for '+file);
  const n=u16(map+6)/2,ends=map+14,starts=ends+2*n+2;
  function advance(c){
    const code=c.charCodeAt(0);
    let k=0;
    while(k<n&&code>u16(ends+k*2))k++;
    const base=starts+k*2,start=u16(base),delta=u16(base+2*n);
    const ptr=base+4*n,offset=u16(ptr);
    const glyph=((offset?u16(ptr+offset+2*(code-start)):code)+delta)&65535;
    if(code<start||!glyph)throw new Error('Missing glyph '+c);
    return u16(hmtx+4*Math.min(glyph,count-1))/units;
  }
  return (text,size,tracking=0)=>[...text].reduce((sum,c)=>sum+advance(c)*size+tracking,0);
}
const title=metrics('Anton-Regular'),copy=metrics('BarlowCondensed-SemiBold');
let maxX=0, minY=Infinity, bottom=0;
function safe(x,y,where) {
  maxX=Math.max(maxX,x);minY=Math.min(minY,y);bottom=Math.max(bottom,y);
  check(x>=20&&x<=955&&y>=120&&y<=1595,where+' outside live area '+x+','+y);
}
for(const f of [165,520,611,865,900]){
  check(!renderToStaticMarkup(createElement(Surround,{f})).includes('<text'),'Text outside the four panels at f'+f);
}
for(const [i,card] of pathCards.entries()){
  const {x,scale}=panelCamera(i),rect=panelRect(i);
  const y=rect.top+3+labelY(i);
  check(rect.width===1080&&rect.left===0&&(!i||rect.top>=panelRect(i-1).top+panelRect(i-1).height+8),'Expected four full-width separate rows');
  check(rect.top>=0&&rect.left>=0&&rect.left+rect.width<=1080&&rect.top+rect.height<=1920,'Scene extends past canvas');
  safe(x+(textLane.x+6)*scale,y+10*scale,card.id+' label start');
  safe(x+(textLane.x+43+title(card.label,43,1.4))*scale,y+62*scale,card.id+' label end');
  const stamp=card.stampText.split(' ').slice(0,-1).join(' ');
  check(title(stamp,45,1.2)/2-20<192,'Stamp touches icon '+card.id);
}
check(193+title('REWINDING TIMELINE',66)<883-copy('00:36',66),'Rewind label touches timer');
check(panelRect(3).top+panelRect(3).height===1920,'Bottom row coverage');
function finite(v,where){
  if(typeof v==='number')check(Number.isFinite(v),where+' is not finite');
  else if(v && typeof v==='object')for(const [k,n] of Object.entries(v))finite(n,where+'.'+k);
}
function actor(a,f,awake){
  const {id,j,ground,sole,style}=a;
  const at=id+' f'+f;
  samples++;
  const before=previous.get(id);
  const foot=Math.max(j.footL.y,j.footR.y)+sole;
  const delta=Math.abs(foot-ground);
  maxGround=Math.max(maxGround,delta);
  check(delta<=2.5,at+' sole error '+delta);
  const knee=Math.max(j.kneeL.y,j.kneeR.y)+sole-ground;
  maxKnee=Math.max(maxKnee,knee);
  check(knee<=2.5,at+' knee below ground '+knee);
  check(style.groundShadow?.y===ground&&!!style.rimLight?.side,at+' lighting');
  if(before){
    const hip=dist(before.hip,j.hip);
    maxHip=Math.max(maxHip,hip);
    const isJudgCut=(id==='judge'||id==='accused')&&mod.exports.cameraAt?.(1,f)?.cut===f;
    if(!isJudgCut)check(hip<=45,at+' hipDelta '+hip);
    // Unique anatomical points only. Ignore camera, aura, rain and cloth.
    const travel=['hip','shoulder','head','elbowL','elbowR','wristL','wristR','kneeL','kneeR','ankleL','ankleR']
      .reduce((s,k)=>s+dist(before[k],j[k]),0);
    const streak=awake&&travel<.2?(still.get(id)??0)+1:0;
    still.set(id,streak);
    maxStill=Math.max(maxStill,streak);
    check(streak<10,at+' frozen '+streak+' frames');
  }
  if(awake){
    active[id]=(active[id]??0)+1;
    const extent=id==='father'?1080:panels.width;
    const margin=style.headRadius+4;
    if(id!=='father' && f>=165 && f<=900) {
      const index=({wrath:0,runner0:0,runner1:0,judge:1,accused:1,haunted:2,ascension:3})[id];
      const {x,y,scale}=panelCamera(index);
      safe(x+(j.head.x+margin)*scale,y+(j.head.y-margin)*scale,at+' face');
      safe(x+j.hip.x*scale,y+ground*scale,at+' grounding');
    }
    check(j.head.x>=margin && j.head.x+margin<=extent && j.head.y-margin>=(id==='father'?370:158),at+' head obscured');
    for(const k of ['ankleL','ankleR','kneeL','kneeR','wristL','wristR','elbowL','elbowR']){
      // Border grips intentionally wrap around the panel frame.
      const pad=id==='ascension'&&k.startsWith('wrist')?0:sole;
      check(j[k].x>=pad-.01&&j[k].x<=extent-pad+.01,at+' clipped '+k+' x='+j[k].x);
    }
    if(id==='haunted')check(Math.max(j.head.x+margin,j.wristR.x+sole)<set.mirror[0],at+' through mirror');
  }
  previous.set(id,j);
}
for(let f=0;f<duration;f++){
  const a=evalAct1Scene(f),p=evalPanels(f);
  if(f<149||f>=1031){
    const words=line(a.f).toUpperCase().split(' ');
    const last=words.pop();
    const width=Math.max(title(words.join(' '),78,2),title(last,133,3))+7;
    check(width/2+505<=955 && 505-width/2>=28,'Opening text overflow f'+f);
  }
  if(f>=165)check(line(f)==='','Unexpected row subtitle at f'+f);
  for(const [i,card] of pathCards.entries()){
    const age=f-card.stampFrame;
    if(age<0||f>=918)continue;
    const scale=stampScale(age)*textLane.stampScale;
    const dx=(280+36*Math.sin(Math.PI/90))*scale;
    const dy=(36+280*Math.sin(Math.PI/90))*scale;
    const c=panelCamera(i),{stampX,stampY}=textLane;
    check(stampX-dx>0 && stampY-dy>=64 && stampY+dy<158,card.id+' stamp outside lane f'+f);
    const rowY=panelRect(i).top+3+labelY(i);
    safe(c.x+(stampX-dx)*c.scale,rowY+(stampY-dy)*c.scale,card.id+' stamp start f'+f);
    safe(c.x+(stampX+dx)*c.scale,rowY+(stampY+dy)*c.scale,card.id+' stamp end f'+f);
  }
  finite({a,p},'f'+f);
  actor(a.father,f,f<161||f>=984);
  for (const k of ['wrath','run1','run2','judge','culprit','haunted','ascended']){
    actor(p[k],f,f>=149&&f<1038&&p[k].opacity>0);
  }
  if(f<90)minRibbon=Math.min(minRibbon,dist(a.father.j.wristR,{x:set.ribbon[0],y:set.ribbon[1]}));
  if(f>=897&&f<=900){
    const z=mod.exports.finaleCamera(f).z;
    const project=x=>(x-537)*z+537;
    const grip=Math.max(Math.abs(project(p.ascended.j.wristL.x)),Math.abs(project(p.ascended.j.wristR.x)-panels.width));
    maxGrip=Math.max(maxGrip,grip);check(grip<=.01,'border miss f'+f+' '+grip);
  }
  check(a.rainDirection===(f>=1038&&f<=1076?-1:1),'rain f'+f);
  check((a.flash>0)===(f===115||f===116),'flash f'+f);
  if(f>=1077)check(a.rewind===0,'residual chromatic fx f'+f);
  if(f>=1039&&f<=1077)check(a.rewind<=evalAct1Scene(f-1).rewind,'reverse ramp f'+f);
}
check(minRibbon<50,'Ribbon unreachable');
check(active.wrath>=735&&active.judge>=735&&active.haunted>=735&&active.ascension>=735,'Missing panel actor');
check(pathCards.every((p,i)=>p.stampFrame===[830,840,850,865][i]),'Stamp timing');
check(evalPanels(165).haloScale===1&&evalPanels(870).haloScale===2.4,'Halo scale');
// Reject breathing-only stretches. Track a complete change of pose, apart from camera and weather.
for (const [name,start,end] of [['judge',505,614],['judge',750,840],['haunted',744,850],['ascended',583,706],['wrath',610,830]]){
  const poses=Array.from({length:end-start},(_,n)=>evalPanels(start+n)[name].j);
  const spans=['hip','head','wristR','wristL'].map(k=>Math.hypot(...['x','y'].map(d=>{
    const ns=poses.map(j=>j[k][d]);return Math.max(...ns)-Math.min(...ns);
  })));
  console.log(name,start,end,'pose spans',spans.map(Math.round));
  check(Math.max(...spans)>104,name+' no action from '+start);
}
if(mod.exports.cameraAt){
  for(let i=0;i<4;i++){
    const lenses=Array.from({length:705},(_,n)=>mod.exports.cameraAt(i,165+n));
    check(new Set(lenses.map(l=>l.cut)).size>=9 && Math.max(...lenses.map(l=>l.z))>=1.7,'missing coverage '+i);
    finite(lenses,'camera '+i);
    // Project faces through the moving lens. Off-screen actors and inserts
    // such as the boot detail are allowed, partially cropped eyes are not.
    const roles=[['wrath','run1','run2'],['judge','culprit'],['haunted'],['ascended']][i];
    const labelWidth=[186,249,315,260][i];
    const h=panelCamera(i).sceneH;
    for(let f=165;f<873;f++){
      const p=evalPanels(f),lens=mod.exports.cameraAt(i,f,p);
      const top=labelY(i,f),labelBottom=top+75;
      if(i===0&&f>=293&&f<787){
        const pivot=mod.exports.witnessPivot(f);
        const x=537+(pivot.x-lens.x)*lens.z,y=h/2+(pivot.y+8-lens.y)*lens.z;
        const covered=x-33*lens.z<labelWidth&&x+33*lens.z>0&&y+11*lens.z>top+10&&y-11*lens.z<labelBottom-11;
        check(!covered,'Wrath label covering Witness eyes f'+f);
      }
      for(const role of roles){
        if(i===1&&['evidenceBoard','cuffBooking','courtGavel'].includes(lens.name))continue;
        if(p[role].opacity<.6)continue;
        const head=p[role].j.head,r=p[role].scale*lens.z*33;
        const x=panels.width/2+(head.x-lens.x)*lens.z,y=h/2+(head.y-lens.y)*lens.z;
        if(x<=-r||x>=panels.width+r||y<=-r||y>=h+r)continue;
        const underLabel=x-r<labelWidth&&y+r>top&&y-r<labelBottom;
        check(!underLabel&&x>=r&&x<=panels.width-r&&y>=r&&y<=h-r,role+' face at edge or title f'+f);
      }
    }
  }
  const lens=mod.exports.finaleCamera;
  check(lens(873).top===1248&&lens(900).top===0&&lens(950).z<lens(900).z*.42,'missing full frame pullback');
  check(lens(907).time===899&&lens(987).time===165,'wrong reverse endpoints');
  for(let f=908;f<=987;f++)check(lens(f).time<=lens(f-1).time,'reverse skipped forward '+f);
  for(let f=904;f<=947;f++)check(lens(f).z<lens(f-1).z,'stalled pullback '+f);
  const wind=evalPanels(933).ascended.j,close=evalPanels(970).ascended.j;
  check(dist(wind.wristR,close.wristR)>165,'hand never sweeps the clock');
  for(let f=870;f<990;f++)check(evalPanels(f).ascended.style.upperArmLength<=63,'lengthened arms '+f);
}else check(false,'missing independent cameras');
const first=evalAct1Scene(0),last=evalAct1Scene(1079);
check(isDeepStrictEqual(first,last)&&first.mood==='cold-rain'&&first.rainDirection===1,'Nonidentical loop state');
const out=path.join(root,'projects/vengeance-four-paths/out');
const png=[0,1079].map(f=>path.join(out,'f'+f+'.png'));
let pixels='pending PNGs';
if(png.every(f=>existsSync(f))){
  const [a,b]=png.map(f=>readFileSync(f));
  check(a.readUInt32BE(16)===1080&&a.readUInt32BE(20)===1920,'PNG resolution');
  check(a.equals(b),'Loop PNGs differ');
  pixels=a.equals(b)?'identical bytes, delta=0, SHA256 '+createHash('sha256').update(a).digest('hex'):'different';
}else check(process.argv.includes('--state-only'),'Missing loop PNGs. Render f0 and f1079, or use --state-only for preflight.');
console.log({frames:duration,panels:4,samples,maxHip,maxGround,maxKnee,maxStill,maxGrip,maxPin,minRibbon,active,maxX,minY,bottom,loopState:isDeepStrictEqual(first,last),pixels});
if(errors.length){
  console.error('FAILED',errors.length,errors.slice(0,14));process.exitCode=1;
}else console.log('PASS: all frames, finite state, contacts, grounded IK, active motion, framing and rewind.');
