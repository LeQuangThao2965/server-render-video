import type {Rig} from './choreography';

// One row only. These are authoring frames, never wall-clock time.
// The rig is evaluated between keys too, so its shutter samples use this spacing.
type Key=[number,number];
const {min,max,sin,cos,PI}=Math;
const clip=(v:number)=>min(1,max(0,v));
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;

// Monotone Hermite tangents carry speed through intermediate keys, and only
// brake at a real stop or reversal. Single-frame gaps set the spacing exactly.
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

export function wrathTime(f:number){
  // Never hold the other three strips, or the clock that drives the rewind.
  for(const impact of [375,590,713]){
    if(f>=impact&&f<impact+3)return impact;
    if(f>=impact+3&&f<impact+13)return f-2+2*(f-impact-3)/10;
  }
  return f;
}

export function streetDistance(t:number){
  return path(t,[165,0],[176,37],[196,315],[212,511],[225,570],[236,575],
    [249,695],[262,996],[274,1060],[294,1065],[360,1065],[372,1072],[375,1148],
    [395,1148],[410,1193],[441,1760],[465,2295],[481,2453],[503,2485],[900,2485]);
}

export function wrathMotion(f:number){
  const t=wrathTime(f);
  const s=(a:number,b:number)=>{const u=clip((t-a)/(b-a));return u*u*(3-2*u);};
  const beat=(a:number,b:number,c:number,d:number)=>s(a,b)*(1-s(c,d));

  const street=streetDistance(t);
  const speed=street-streetDistance(t-1);
  const run=beat(148,172,210,225)+beat(228,245,263,282)+beat(394,414,475,507);
  const brace=beat(202,223,231,242)+beat(261,280,290,311)+beat(479,499,507,531);
  const miss=beat(245,262,267,282);
  const summon=beat(280,310,334,359);
  const coil=beat(336,365,370,375);
  const first=path(t,[370,0],[371,.028],[372,.117],[373,.31],[374,.62],[375,1],[378,1],[383,.46],[398,0]);
  const stop=beat(502,545,591,621);
  const hesitate=beat(494,507,521,537);
  const second=path(t,[578,0],[584,.05],[587,.19],[588,.35],[589,.63],[590,1],[593,1],[598,.34],[610,0]);
  const contact=first+second;
  const startle=beat(587,594,600,620);
  const examine=beat(607,630,651,666);
  const snare=beat(634,683,754,787);
  const fight=beat(664,689,698,713);
  const pull=beat(703,713,719,750);
  const resist=beat(719,747,758,776);
  const taken=s(762,789);
  const crush=beat(789,805,812,829);
  const straighten=s(799,834);
  const step=beat(834,849,855,881);
  const xAt=(tf:number)=>path(tf,[165,251],[173,263],[191,352],[207,395],[222,415],[233,376],
    [239,398],[256,431],[266,439],[278,395],[299,421],[321,444],[335,464],[362,398],
    [370,394],[371,397],[372,406],[373,425],[374,459],[375,499],[378,499],[384,514],
    [405,374],[419,390],[456,533],[471,558],[484,544],[504,518],[533,485],[556,514],
    [580,527],[590,494],[597,450],[622,480],[649,545],[666,538],[686,615],[700,671],
    [706,666],[709,632],[711,579],[713,504],[720,472],[748,576],[764,531],[775,626],
    [787,656],[808,601],[828,657],[843,656],[857,726],[885,742]);
  const x=xAt(t);
  const velX=x-xAt(t-1);
  const phase=(x+street)*PI/102;
  const breath=sin(t*.117);
  const jab=first+miss;
  const spread=43+19*brace+17*coil+15*first+13*pull;
  // Upright stands at refuse/stop (f538..578) and redVerdict (f825..872)
  const standStop=beat(530,540,576,588);
  const standVerdict=s(806,825);
  const upright=max(standStop,standVerdict);
  const crouch=clip((1-upright)*(.52*run+.58*brace+.72*coil+.48*first+.24*hesitate+.50*startle+
    .28*examine+.46*fight+.95*pull+.42*resist+.82*crush+.30*step));
  const rawLean=run*28+brace*(-19)+jab*32-26*coil-8*summon+hesitate*17-16*stop-19*startle+
    21*examine+31*fight-40*pull+28*resist+25*taken-21*straighten+10*step+breath*3;
  const lean=mix(rawLean,standVerdict>0.5?2*sin(t*.07):-2+2*sin(t*.08),upright);
  const footLOffset=mix(-spread,mix(-58,-18,coil),first+coil)-24*brace+22*standStop+18*standVerdict;
  const footROffset=mix(spread,mix(22,56,coil),first+coil)+12*brace-18*standStop-16*standVerdict;
  const headTilt=8*examine-6*straighten-10*pull;
  const hero:Rig={id:'wrath',frame:t,x,velX,headTilt,
    posture:crouch<0.08?'standing':'crouch',crouch,footLOffset,footROffset,
    height:117-24*run-28*brace-34*coil-23*first-11*hesitate-24*startle-13*examine-
      22*fight-48*pull-20*resist-40*crush-14*step,
    lean,spread,stride:run,phase,travel:true,
    left:{x:-45-43*run*sin(phase)-40*jab+78*resist+40*examine-54*pull-42*step,
      y:73-37*run-43*jab-73*examine-65*fight-107*resist-101*taken+118*straighten-68*step+6*breath},
    right:{x:48+56*run*sin(phase)+65*jab-131*coil+21*summon+62*stop+36*examine+
        63*fight+25*pull-59*resist+42*taken-56*straighten,
      y:82-57*run-68*jab-42*coil-165*summon-105*stop-51*startle-83*examine-
        76*snare-28*fight-52*resist-134*taken+139*straighten-67*step+5*breath},
    expression:t<508||t>770?'mad':t>=584&&t<720?'shocked':'focused',tone:'#bd122c',rim:'#ff5366',side:1};
  function runner(n:0|1):Rig{
    const hit=n?590:375;
    const recoil=beat(hit,hit+7,hit+10,hit+21), kneel=n?s(480,511):0;
    const dodge=n?beat(382,395,406,422):beat(243,263,270,286);
    const block=n?beat(493,518,589,600):beat(341,360,375,383);
    const flee=n?1-s(470,500):1-s(323,356);
    const px=n?path(t,[165,804],[185,843],[221,809],[251,856],[287,851],[340,849],[375,849],
      [391,814],[407,770],[427,831],[466,844],[479,780],[499,773],[519,788],[543,778],[584,798],
      [590,789],[595,816],[609,855]):
      path(t,[165,504],[184,579],[224,655],[244,672],[268,668],[280,683],[313,691],[345,688],
        [364,705],[375,720],[379,732],[383,741],[397,748]);
    const scale=n?.83:.78;
    const cycle=(px+street)*PI/(102*scale)+n*PI;
    return {id:'runner'+n,frame:t,x:px,scale,travel:true,phase:cycle,stride:flee*(1-.65*dodge),kneel,
      lean:24*flee+36*dodge-18*block-49*recoil+4*sin(t*.21),
      height:111-38*dodge-13*block-47*kneel-9*recoil,
      left:{x:-38-56*flee*sin(cycle)-22*block,y:45-121*block+16*dodge+8*sin(t*.23)},
      right:{x:45+52*flee*sin(cycle)+14*block,y:34+10*cos(cycle)-111*block+48*dodge},
      expression:'shocked',tone:'#1a0e20',rim:'#ff8890',opacity:1-s(hit+3,hit+19)};
  }
  return {hero,runnerA:runner(0),runnerB:runner(1),charge:run,strikes:contact,anger:beat(258,330,638,788),taken,
    command:{t,street,speed,first,second,stop,contact,miss,snare,pull,fight,examine,crush,
      open:beat(509,531,622,645),plea:beat(490,512,589,603)}};
}
