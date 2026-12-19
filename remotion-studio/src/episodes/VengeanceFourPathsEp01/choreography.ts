import {wrathMotion} from './wrathMotion';
import {judgmentMotion} from './judgmentMotion';
import {forwardJoints, solveTwoBoneAngles, type Point2D} from '../../lib/stickman/rigMath';
import type {PanelConfig, SakugaExpression, SakugaStickStyle} from '../../lib/gauntlet/types';
import type {StickPose} from '../../lib/stickman/types';
import beats from '../../../../projects/vengeance-four-paths/beat_sheet.json';
import {cameraShake} from '../../lib/stickman/cameraShake';
import spec from '../../../../projects/vengeance-four-paths/blueprints/environment_spec.json';

export const {colliders: set, palette, street, panels} = spec;
export const duration = 1080;
// Wide, single-column shots. Keep the same world-space y=650 contact plane
// for every rig. The outer shots bleed into the sky and water under the UI.
export function panelRect(i:number) {
  return {left:0,top:panels.rowTops[i],width:1080,height:panels.rowHeights[i]};
}
export function panelCamera(i:number) {
  const {left,top,width,height}=panelRect(i);
  const border=3, scale=(width-border*2)/panels.width;
  const sky=panels.floorOffsets[i]-set.panelGround,sceneH=(height-border*2)/scale;
  return {scale,sky,sceneH,x:left+border,y:top+border+sky*scale};
}
export const textLane={x:16,stampX:206,stampScale:.626,stampY:110};
export const labelY=(i:number,f=0)=>i!==0?0:((f>=328&&f<651)||(f>=748&&f<796))?312:116;
export const witnessPivot=(f:number)=>({x:317+148*ease(f,392,688)+8*Math.sin(f*.08)-122*ease(f,333,364)*(1-ease(f,708,748)),y:382+8*Math.cos(f*.098)});
export const pathCards: [PanelConfig,PanelConfig,PanelConfig,PanelConfig] = [
  {id:'wrath',label:'WRATH',accentColor:panels.rim[0],outcome:'fail',stampFrame:830,stampText:'BECAME THE MONSTER ☠'},
  {id:'judgment',label:'JUDGMENT',accentColor:panels.rim[1],outcome:'pass',stampFrame:840,stampText:'EXPOSED IN FEAR ⚖'},
  {id:'haunting',label:'THE HAUNTING',accentColor:panels.rim[2],outcome:'pass',stampFrame:850,stampText:'HAUNTED FOREVER 👁'},
  {id:'ascension',label:'ASCENSION',accentColor:panels.rim[3],outcome:'twist',stampFrame:865,stampText:'BROKE THE TIMELINE ↺'},
];
export const mix = (a:number,b:number,t:number) => a+(b-a)*t;
export const clamp = (n:number) => Math.max(0,Math.min(1,n));
export const ease = (f:number,a:number,b:number) => (1-Math.cos(Math.PI*clamp((f-a)/(b-a))))/2;
export const pulse = (f:number,at:number,width:number) => 1-ease(Math.abs(f-at),0,width);
type Key=[number,number];
function track(f:number,...keys:Key[]) {
  for(let i=1;i<keys.length;i++) {
    const [a,x]=keys[i-1], [b,y]=keys[i];
    if(f<=b) return mix(x,y,ease(f,a,b));
  }
  return keys[keys.length-1][1];
}
const {sin,cos,PI}=Math;
const point=(x:number,y:number)=>({x,y});
const between=(a:Point2D,b:Point2D,t:number)=>point(mix(a.x,b.x,t),mix(a.y,b.y,t));
export type ActorRole = 'father' | 'thug' | 'broker' | 'boss' | 'cop' | 'courtJudge' | 'bailiff';
export type Rig = {
  travel?:boolean;
  id:string; role?:ActorRole; frame:number; x:number; lean:number; height:number; spread?:number;
  localHands?:boolean; elbowDirL?:1|-1; elbowDirR?:1|-1; footLift?:number;
  posture?:'standing'|'ready'|'crouch'|'kneel'|'airborne';
  crouch?:number; footLOffset?:number; footROffset?:number;
  velX?:number; headTilt?:number; chestLean?:number;
  left:Point2D; right:Point2D; expression:SakugaExpression; tone:string; rim:string;
  side?:1|-1; facing?:1|-1; scale?:number; ground?:number; stride?:number;
  phase?:number; reach?:number; opacity?:number; kneel?:number; front?:boolean;
  target?:Point2D; touch?:number; cover?:number;
};

// Dimensions and IK are in the same space as the rendered drawing. Each step has
// a support half and a swing half. Lift is applied to the swing foot only.
export function actor(r:Rig) {
  const {frame:f,x,lean,scale:s=1,ground=set.panelGround,phase=0,stride=0,
    spread=40,kneel=0,reach=0,facing=1,cover=0}=r;
  const breath=sin(f*.113+phase*.08), lineWidth=21*s;
  // Round SVG caps include the illuminated edge, even on the enlarged hero.
  const rimWidth=lineWidth+10*s;
  const sole=Math.max(lineWidth+7,rimWidth)/2;
  const leg=71*s, arm=62*s;
  const style:SakugaStickStyle={
    lineWidth,headRadius:31*s,torsoLength:92*s,upperArmLength:arm,forearmLength:arm,
    thighLength:leg,shinLength:leg,accentColor:r.tone,color:palette.ink,
    rimLight:{side:r.side??-1,color:r.rim,width:rimWidth},
    groundShadow: r.posture === 'airborne' ? undefined : {y: ground, radiusX: (spread + 48) * s},
  };
  // During stance, triangular travel cancels the distance covered by the hip.
  const fx:1|-1=facing<0?-1:1;
  const step=r.travel?2/PI*Math.asin(sin(phase)):sin(phase);
  const feet=([-1,1] as const).map(sign=>{
    const lift=Math.max(0,sign*cos(phase));
    const rawSpread=sign<0?(r.footLOffset??-spread):(r.footROffset??spread);
    const baseSpread=r.localHands?rawSpread*fx:rawSpread;
    const dx=mix(baseSpread,sign*step*51,stride);
    // Fold the back shin flat as the knee comes down. With a tucked ankle the
    // IK solution would place the knee below the pavement.
    const planted=mix(dx,sign<0?-125:68,kneel);
    return point(x+planted*s,ground-sole-stride*lift*lift*(r.footLift??56)*s);
  });
  const legLimit=Math.max(...feet.map(p=>p.y-Math.sqrt(Math.max(0,(2*leg-.1)**2-(p.x-x)**2))));
  let y:number;
  if (r.posture!==undefined) {
    const crouchDrop=(r.crouch??(r.posture==='standing'?0:r.posture==='ready'?.28:.65))*48;
    const targetY=legLimit+crouchDrop*s+(r.posture==='standing'?0:(breath*2.2-stride*10*step*step)*s);
    y=Math.max(targetY,legLimit);
  } else {
    y=Math.max(ground-sole-(r.height+breath*2.7-stride*10*step*step)*s,legLimit);
  }
  const ik=(a:Point2D,b:Point2D,len:number,dir:1|-1)=>solveTwoBoneAngles(a.x,a.y,b.x,b.y,len,len,dir);
  const hip=point(x,y);
  const kneeDirL:1|-1=r.front?1:(facing<0?1:-1);
  const kneeDirR:1|-1=facing<0?1:-1;
  const legL=ik(hip,feet[0],leg,kneeDirL), legR=ik(hip,feet[1],leg,kneeDirR);
  const pose:StickPose={
    x,y,torsoAngle:r.localHands?lean*fx:lean,chest:(r.chestLean??0)+breath*(r.posture==='standing'?1.0:2.2),
    headOffsetX:2.8*s*sin(f*.081),headOffsetY:(4+breath*1.5)*s,
    hipL:legL.parentAngle,kneeL:legL.childRelAngle,hipR:legR.parentAngle,kneeR:legR.childRelAngle,
    shoulderL:0,elbowL:0,shoulderR:0,elbowR:0,
  };
  const {shoulder,head}=forwardJoints(pose,style);
  const goal=(p:Point2D,sign:number)=>between(point(shoulder.x+p.x*s,shoulder.y+p.y*s),
    point(head.x+(sign*13+facing*6)*s,head.y+6*s),cover);
  const localGoal=(p:Point2D)=>r.localHands?point(p.x*fx,p.y):p;
  const left=goal(localGoal(r.left),-1);
  const right=between(goal(localGoal(r.right),1),r.target??shoulder,r.touch??0);
  if(reach>0){
    left.x=mix(left.x,537-120,reach); right.x=mix(right.x,537+120,reach);
  }
  const autoElbowDir=(p:Point2D):1|-1=>(p.x>=shoulder.x?1:-1);
  const armL=ik(shoulder,left,arm,r.localHands?(r.elbowDirL??autoElbowDir(left)):(r.front || r.cover!==undefined ? -1:1));
  const armR=ik(shoulder,right,arm,r.localHands?(r.elbowDirR??autoElbowDir(right)):1);
  pose.shoulderL=armL.parentAngle; pose.elbowL=armL.childRelAngle;
  pose.shoulderR=armR.parentAngle; pose.elbowR=armR.childRelAngle;
  return {id:r.id,role:r.role,pose,style,j:forwardJoints(pose,style),ground,sole,scale:s,expression:r.expression,
    facing,opacity:r.opacity??1,front:r.front??false,cover,reach,velX:r.velX??0,headTilt:r.headTilt??0};
}
export type Actor=ReturnType<typeof actor>;

export function evalAct1Scene(frame:number) {
  // Reverse the actual animation clock, including cloth, puddles and the camera.
  const f=frame<=165?frame:frame<984?165:frame<1038?mix(165,41,ease(frame,984,1038)):1079-frame;
  const reverse=frame>=1038&&frame<=1076;
  const rise=ease(f,92,139), tend=ease(f,0,69)*(1-ease(f,79,103));
  const shadow=ease(f,99,119);
  const wet=f<90;
  const father=actor({
    id:'father',frame:f,ground:set.streetGround,x:mix(414,457,rise)+6*sin(f*.054),scale:2.45,
    height:mix(51,127,rise),spread:38,kneel:1-rise,lean:mix(51+9*tend,-6,rise)+2*sin(f*.13),
    left:point(mix(-65,-46,rise),mix(78,108,rise)+4*sin(f*.17)),
    right:point(60,106),target:point(719+39*tend,1295+70*tend),touch:1-rise,
    expression:shadow>.45?'mad':'sleepy',tone:wet?'#205483':'#89112c',rim:wet?'#91e9ff':'#ff5d63',
  });
  return {f,father,shadow,rise,mood:wet?'cold-rain' as const:'eclipse-crimson' as const,
    lamp:f<90?1:f<99&&[92,93,97].includes(Math.floor(f))?.67:0,
    rainDirection:reverse?-1 as const:1 as const,rainTime:reverse?-f:f,
    flash:f===115?1:f===116?.55:0,rewind:frame>=1038?1-ease(frame,1038,1077):0};
}

export const hauntCues=[230,323,410,483,550,607,652,686];
export function evalPanels(f:number) {
  const t=f-165;
  const wave=sin(t*.115);
  const burst=(a:number,b:number,c:number,d:number)=>ease(f,a,b)*(1-ease(f,c,d));
  const {hero,runnerA,runnerB,charge,strikes,anger,taken,command}=wrathMotion(f);
  const wrath=actor(hero), run1=actor(runnerA), run2=actor(runnerB);
  const slash=(hit:number)=>burst(hit-4,hit,hit+2,hit+14);
  const {judge:judgeRig,culprit:culpritRig,grip,yank,signal,scene:judgmentScene}=judgmentMotion(f);
  const culprit=actor(culpritRig);
  const judge=actor(judgeRig);
  const fright=hauntCues.reduce((a,b)=>a+pulse(f,b+7,14),0);
  const hauntedDrop=ease(f,692,744);
  const distance=hauntCues.reduce((a,b)=>a+ease(f,b,b+5),0)/hauntCues.length;
  const walk=burst(165,184,305,321)+burst(351,365,398,412)+burst(572,584,629,648);
  const smash=burst(546,550,553,570), wind=burst(527,540,546,550);
  const turn=burst(572,591,628,658);
  const haunted=actor({id:'haunted',frame:f,x:track(f,[165,363],[225,532],[248,443],[310,544],[329,452],[363,535],[408,371],[475,527],[498,455],[540,432],[550,505],[575,453],[624,282],[649,337],[687,524],[722,436],[758,390],[785,459],[819,464])-9*fright+3*wave,
    height:122-69*hauntedDrop-14*fright-28*wind-23*smash,lean:8*walk-14*distance+39*hauntedDrop-13*fright+4*wave+26*smash-20*wind-15*turn+19*pulse(f,784,17),
    kneel:hauntedDrop,phase:t*.185,stride:walk*.88,scale:.98,
    left:point(-76-16*walk*sin(t*.185),83-32*distance+8*wave-116*fright),
    right:point(46+33*walk*sin(t*.185)+21*distance+52*smash-150*wind,91-85*distance+12*wave-104*smash-101*fright),
    cover:burst(689,716,736,762)+ease(f,794,821),facing:turn>.5?-1:1,expression:f<364?'focused':f<745?'shocked':'sleepy',tone:'#106b71',rim:'#8cfff1',side:1});
  const blows=[282,311,473,507];
  const punch=blows.reduce((v,h)=>v+slash(h),0);
  const draw=blows.reduce((v,h)=>v+burst(h-16,h-6,h-4,h),0);
  const stagger=pulse(f,343,24)+pulse(f,527,19), gather=burst(533,571,661,703);
  const fold=burst(570,597,611,643),up=burst(634,656,673,710)+burst(737,758,778,809);
  const lift=burst(776,819,853,886),reach=burst(870,897,905,937);
  // Sweep a hand around the dial and drive it down to close the aperture.
  const windClock=burst(914,938,970,988);
  const arc=-.18-3.76*ease(f,929,973);
  const slam=pulse(f,985,12);
  const power=ease(f,175,868);
  const ascended=actor({id:'ascension',frame:f,x:track(f,[165,452],[226,534],[268,460],[282,551],[300,467],[311,557],[343,372],[398,430],[460,465],[473,563],[497,464],[507,573],[534,491],[582,536],[661,495],[706,548],[753,493],[810,537])+(1-ease(f,839,870))*4*wave,
    height:115-53*stagger-51*gather-33*draw-28*pulse(f,716,20)-32*pulse(f,933,17)-58*slam,lean:22*slam+12*windClock*cos(arc)+23*punch-24*draw-36*stagger+23*fold+(1-reach)*wave*3,
    spread:55,front:true,reach,
    left:point(mix(-56-49*windClock-51*up+43*fold-42*draw,-120,reach),mix(75-105*windClock-152*lift-96*up-51*punch-97*stagger+wave*5,5,reach)),
    right:point(mix(mix(50+71*punch-108*draw-36*fold+42*up,116*cos(arc),windClock),120,reach),
      mix(mix(78-92*punch-141*lift-112*up-60*draw+wave*6,116*sin(arc),windClock),5,reach)),
    expression:gather>.5?'sleepy':'focused',tone:'#d98213',rim:'#fff2a2'});
  return {wrath,run1,run2,command,charge,strikes,anger,grip,judge,culprit,haunted,distance,
    flicker:hauntCues.some(b=>f===b||f===b+1||f===b+4),
    ascended,reach,punch,smash,stagger,up,fold,taken,signal,yank,judgmentScene,haloScale:1+1.4*power,power,
    daylight:.16+.84*power+(.36+.34*sin(.029*t+.000131*t*t))*(1-power)};
}

// Camera coordinates are world-space, converted to an independent SVG viewport in each strip.
export function cameraAt(i:number,f:number,p=evalPanels(f)){
  const list=beats.rows[i];
  const [cut,name]=[...list].reverse().find(([start])=>f>=Number(start))??list[0];
  const age=f-Number(cut);
  const view=panelCamera(i);
  const w=panels.width,h=view.sceneH;
  const [hero,impacts]=([
    [p.wrath,[375,590,713,775]],[p.judge,[242,262,498,556,658,670,789,822]],
    [p.haunted,[323,550,686]],[p.ascended,[282,311,473,507,716]]
  ] as const)[i];
  let z=1,x=w/2,y=-view.sky+h/2;
  const head=hero.j.head;
  const frame=(zoom:number,px:number,py:number)=>{z=zoom;x=px;y=py;};
  const focus=(zoom:number)=>frame(zoom,head.x-40,head.y+47);
  const drift=clamp(age/55);
  switch(name){
    case 'chase':frame(.66,560,472);break;
    case 'boots':frame(2.55+drift*.4,hero.j.hip.x+46,610);break;
    case 'race':frame(1.08,hero.j.hip.x+160,492);break;
    case 'feint':frame(1.02,570,484);break;
    case 'awakening':frame(1.75+drift*.18,390,395);break;
    case 'hunt':frame(.66,560,468);break;
    case 'claw':frame(1.08,546,462);break;
    case 'escape':frame(i===0?1.06:1.6,i===0?546:head.x+84,476);break;
    case 'pursuit':frame(1.08,head.x+120,492);break;
    case 'brake':frame(.67,610,470);break;
    case 'surrender':frame(1.18,620,488);break;
    case 'refuse':frame(1.08,595,482);break;
    case 'disobey':frame(1.05,579,486);break;
    case 'inspect':frame(1.65+drift*.20,head.x+32,head.y+68);break;
    case 'tether':frame(1.15,543,486);break;
    case 'whiplash':frame(1.05,500+40*(1-p.command.pull),480);break;
    case 'betrayal':frame(1.70,530,435);break;
    case 'possession':frame(1.75+drift*.20,head.x-36,head.y+36-32*p.taken);break;
    case 'monster':frame(.66,580,468);break;
    case 'redVerdict':frame(.96,571,472);break;
    case 'alleyAmbush':frame(.58,530,488);break;
    case 'alleyBreak':frame(.92,580,486);break;
    case 'curbDrop':frame(.60,540,488);break;
    case 'evidenceBoard':frame(1.0,540,480);break;
    case 'warehouseHunt':frame(.58,540,488);break;
    case 'warehouseBreak':frame(.94,550,486);break;
    case 'cuffBooking':frame(1.0,540,480);break;
    case 'rooftopArrive':frame(.58,530,488);break;
    case 'rooftopEdge':frame(.96,570,486);break;
    case 'precinctDrag':frame(.90,540,486);break;
    case 'courtGavel':frame(1.75,540,480);break;
    case 'prisonBars':frame(.50,550,488);break;
    case 'glass':case 'cracks':frame(name==='glass'?2.8+drift*.46:2.74,786,491-32*p.distance);break;
    case 'eyes':frame(2.72,head.x-40,head.y+11);break;
    case 'reach':frame(1.43,577,455);break;
    case 'strike':frame(i===2?1.49:1.75,i===2?543:584,i===2?head.y+41:483);break;
    case 'collapse':frame(1.43,524,head.y+47);break;
    case 'puddle':frame(1.68,537,503);break;
    case 'ribbon':frame(2.18,head.x,head.y+78);break;
    case 'failed':frame(1.7,head.x+51,551);break;
    case 'charge':focus(1.62);break;
    case 'fracture':frame(1.74,586,480);break;
    case 'meditation':frame(1.35,537,527);break;
    case 'droplet':frame(2.7,568,500);break;
    case 'reverse':frame(1.59,537,538);break;
    case 'power':frame(1.49,537,535);break;
    case 'seize':frame(1.87,537,444);break;
  }
  const cue=impacts.find(k=>f>=k&&f-k<8);
  const kick=cue===undefined?{x:0,y:0}:cameraShake(f,cue,13,8,'path'+i);
  if(cue!==undefined)z+=.107*(1-(f-cue)/8);
  const bound=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
  // Reserve the label corner for the subject throughout each camera move.
  if(z>=1 && !['boots','evidenceBoard','cuffBooking','courtGavel','glass','cracks'].includes(String(name))){
    const margin=[i===0&&labelY(i,f)===312?105:294,308,409,368][i];
    x=Math.min(x,head.x+(w/2-margin)/z);
    y=Math.min(y,head.y+h/(2*z)-(i===2?53:61));
  }
  if(z>=1){
    x=bound(x+kick.x,w/(2*z),w-w/(2*z));
    y=bound(y+kick.y,-view.sky+h/(2*z),-view.sky+h-h/(2*z));
  }else{
    const extX=640,extTop=420,extBot=280;
    x=bound(x+kick.x,-extX+w/(2*z),w+extX-w/(2*z));
    y=bound(y+kick.y,-view.sky-extTop+h/(2*z),-view.sky+h+extBot-h/(2*z));
  }
  return {cut:Number(cut),name:String(name),z,x,y};
}

export function finaleCamera(f:number){
  const expand=ease(f,873,897), pull=ease(f,903,947);
  return {top:1248*(1-expand),z:mix(1,537/120,expand)*(1-pull)+pull*(1.18-.28*ease(f,949,1001)),
    time:Math.max(165,899-Math.round(734*ease(f,907,987))), expand,pull};
}
