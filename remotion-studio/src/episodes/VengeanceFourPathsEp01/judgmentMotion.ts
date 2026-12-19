import type {Rig} from './choreography';

type Key=[number,number];
const {min,max,sin,cos,PI}=Math;
const clip=(v:number)=>min(1,max(0,v));
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;

function path(t:number,...keys:Key[]){
  const slope=(i:number)=>(keys[i+1][1]-keys[i][1])/(keys[i+1][0]-keys[i][0]);
  const tangent=(i:number)=>{
    if(i===0||i===keys.length-1)return 0;
    const a=slope(i-1), b=slope(i);
    return a*b<=0?0:2*a*b/(a+b);
  };
  if(t<=keys[0][0])return keys[0][1];
  for(let i=0;i<keys.length-1;i++){
    const [a,x]=keys[i], [b,y]=keys[i+1];
    if(t>b)continue;
    const u=(t-a)/(b-a);
    return mix(x,y,u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
  }
  return keys[keys.length-1][1];
}

export const JUDGMENT_CUTS:[number,string][]=[
  [165,'alleyAmbush'],[225,'alleyBreak'],[280,'curbDrop'],[335,'evidenceBoard'],
  [413,'warehouseHunt'],[475,'warehouseBreak'],[535,'cuffBooking'],[585,'rooftopArrive'],
  [645,'rooftopEdge'],[710,'precinctDrag'],[765,'courtGavel'],[814,'prisonBars'],
];

export function judgmentSceneAt(f:number){
  let idx=0;
  for(let i=0;i<JUDGMENT_CUTS.length;i++){
    if(f>=JUDGMENT_CUTS[i][0])idx=i;
  }
  const [start,name]=JUDGMENT_CUTS[idx];
  const end=idx+1<JUDGMENT_CUTS.length?JUDGMENT_CUTS[idx+1][0]-1:872;
  const localF=f-start, dur=end-start+1;
  return {name,index:idx,start,end,localF,dur,u:clip(localF/Math.max(1,dur-1))};
}

export function judgmentTime(f:number){
  for(const impact of [242,262,498,556,658,670,789,822]){
    if(f>=impact&&f<impact+3)return impact;
    if(f>=impact+3&&f<impact+11)return f-2+2*(f-impact-3)/8;
  }
  return f;
}

export function judgmentMotion(f:number){
  const t=judgmentTime(f);
  const sc=judgmentSceneAt(f);
  const s=(a:number,b:number)=>{const u=clip((t-a)/(b-a));return u*u*(3-2*u);};
  const beat=(a:number,b:number,c:number,d:number)=>s(a,b)*(1-s(c,d));
  const pulse=(at:number,width:number)=>{const u=clip(Math.abs(t-at)/width);return 1-u*u*(3-2*u);};

  const judgeXAt=(tf:number)=>{
    if(tf<225)return path(tf,[165,240],[200,375],[224,455]);
    if(tf<280)return path(tf,[225,440],[242,490],[255,495],[257,502],[259,518],[261,548],[262,592],[279,592]);
    if(tf<335)return path(tf,[280,520],[300,450],[334,290]);
    if(tf<413)return 420+8*sin(tf*.15);
    if(tf<475)return path(tf,[413,740],[435,740],[474,720]);
    if(tf<535)return path(tf,[475,380],[491,390],[493,402],[495,425],[497,462],[498,504],[508,504],[534,515]);
    if(tf<585)return 420+8*sin(tf*.15);
    if(tf<645)return path(tf,[585,230],[620,440],[644,490]);
    if(tf<710)return path(tf,[645,460],[658,505],[670,565],[709,575]);
    if(tf<765)return path(tf,[710,340],[745,470],[764,480]);
    if(tf<814)return 420+8*sin(tf*.15);
    return path(tf,[814,320],[872,320]);
  };

  const culpritXAt=(tf:number)=>{
    if(tf<225)return path(tf,[165,740],[205,640],[224,620]);
    if(tf<280)return path(tf,[225,625],[242,610],[255,635],[262,750],[279,750]);
    if(tf<335)return path(tf,[280,640],[334,640]);
    if(tf<413)return 640+8*cos(tf*.15);
    if(tf<475)return path(tf,[413,280],[455,540],[474,560]);
    if(tf<535)return path(tf,[475,580],[498,660],[534,660]);
    if(tf<585)return 640+8*cos(tf*.15);
    if(tf<645)return path(tf,[585,740],[624,720],[644,650]);
    if(tf<710)return path(tf,[645,620],[658,640],[670,715],[709,725]);
    if(tf<765)return path(tf,[710,560],[745,660],[764,660]);
    if(tf<814)return 640+8*cos(tf*.15);
    return 700;
  };

  const jx=judgeXAt(t), jVelX=jx-judgeXAt(t-1);
  const cx=culpritXAt(t), cVelX=cx-culpritXAt(t-1);

  const march=beat(165,172,202,210)+beat(298,305,330,335)+beat(585,592,620,628)+beat(710,716,742,748);
  const duck=beat(204,212,220,225);
  const slam1=beat(248,262,268,278);
  const slam2=beat(486,498,504,515);
  const dropLand=beat(432,442,448,458);
  const standCurb=beat(302,306,332,335);
  const standPrison=s(814,820);
  const judgeUpright=max(standCurb,standPrison);
  const judgeCrouch=clip((1-judgeUpright)*(.12*march+.65*duck+.52*slam1+.55*dropLand+.50*slam2+.38*pulse(658,10)+.30*pulse(670,12)));
  const judgeLean=mix(6*march+28*slam1+26*slam2-14*duck+18*pulse(670,10),sin(t*.06),judgeUpright);

  const targetId=sc.index<=3?1:sc.index<=6?2:3;
  const cTone=targetId===1?'#263238':targetId===2?'#1f2e3d':'#181326';
  const cRim=targetId===1?'#cbd5e1':targetId===2?'#fde68a':'#a5b4fc';
  const cScale=targetId===1?0.94:targetId===2?0.90:1.06;
  const cKneel=clip(s(262,272)*(t<335?1:0)+s(498,510)*(t>=475&&t<535?1:0)+s(710,720)*(t>=710&&t<765?1:0)+(t>=814?1:0));
  const cStride=beat(413,420,455,465);

  const judge:Rig={
    id:'judge',frame:t,x:jx,velX:jVelX,
    posture:judgeCrouch<0.08?'standing':'ready',crouch:judgeCrouch,
    footLOffset:mix(-30,-54,max(slam1,slam2))+8*judgeUpright,
    footROffset:mix(30,22,max(slam1,slam2))-8*judgeUpright,
    height:124,spread:30,lean:judgeLean,stride:march,phase:jx*PI/102,travel:true,
    left:{x:-32+38*march*sin(jx*PI/102)-25*slam1,y:88+3*sin(t*.14)-55*pulse(658,10)},
    right:{x:34-36*march*sin(jx*PI/102)+68*max(slam1,slam2)+58*pulse(670,14),y:88+3*cos(t*.14)-85*max(slam1,slam2)-60*pulse(658,10)-48*beat(508,520,532,535)-42*beat(678,690,707,710)},
    expression:judgeUpright>0.5?'focused':'mad',tone:'#235d95',rim:'#e4f7ff',side:1,
  };

  const culprit:Rig={
    id:'accused',frame:t,x:cx,velX:cVelX,
    posture:undefined,crouch:0,
    height:117-60*cKneel,lean:14*cStride+24*cKneel-22*pulse(262,12),
    kneel:cKneel,scale:cScale,stride:cStride,phase:cx*PI/92,travel:true,
    left:{x:-45-35*cStride*sin(cx*PI/92),y:75-40*beat(678,690,707,710)},
    right:{x:45+35*cStride*sin(cx*PI/92),y:75-40*beat(678,690,707,710)},
    cover:t>=710&&t<765?1:0,
    expression:t>=262?'shocked':'focused',tone:cTone,rim:cRim,
  };

  const scene={
    ...sc,targetId,
    cutFlash:sc.localF<2?1-sc.localF*0.5:0,
    crowbarSnap:s(240,244),
    wallCrack:s(261,264),
    sirenPhase:sin(f*0.45),
    redX1:s(348,368),
    redYarn:s(380,398),
    redCircle:s(398,410),
    briefcasePop:s(478,488),
    crateSmash:s(497,502),
    cuffClamp:s(550,556),
    mugFlash:pulse(567,3),
    redX2:s(570,582),
    lightning:(f===598||f===632||f===668)?1:(f===599||f===633)?.45:0,
    glassBreak:s(669,674),
    pressFlash:t>=710&&t<765?(f%14<2?1:0):0,
    gavelProgress:s(780,789),
    gavelHit:pulse(789,4),
    barsClose:s(815,822),
  };

  return {judge,culprit,grip:0,yank:0,signal:0,scene};
}
