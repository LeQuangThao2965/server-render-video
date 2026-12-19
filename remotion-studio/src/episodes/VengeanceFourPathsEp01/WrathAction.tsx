import React from 'react';
import {Dial,Witness} from './Cast';
import {MovingFigure,Hit} from './Action';
import {clamp,ease,evalPanels,mix,pulse,witnessPivot} from './choreography';
import {seq} from './Street';

type State=ReturnType<typeof evalPanels>;
type Props={p:State;f:number};
const {sin,cos,PI}=Math;

// An attempted grab, the same gesture used to call the Witness, then a stop.
// Keep the line of force attached to the wrist as it changes hands.
const Snare:React.FC<Props>=({p,f})=>{
  const {command:c,wrath:a,taken}=p;
  const h=a.j.head,w=a.j.wristR;
  const source=witnessPivot(f);
  const bind=ease(f,629,672)*(1-ease(f,764,788));
  const tense=c.fight+c.pull;
  const bend=72*(1-clamp(tense)) + 11*sin(f*.6);
  const x=mix(source.x+24,w.x,.48), y=mix(source.y+70,w.y,.45)+45;
  return <>
    <g opacity={bind}>
      {[-1,1].map(d=><g key={d}>
        <path d={`M${source.x+22} ${source.y+65}Q${x} ${y+d*bend} ${w.x} ${w.y}`}
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-ease(f,630,662)}
          stroke={d===1?'#f41b41':'#070513'} strokeWidth={d===1?9:16} fill="none"/>
        <ellipse cx={w.x} cy={w.y} rx={19+6*sin(f*.25)} ry={10+d*2} transform={`rotate(${d*31} ${w.x} ${w.y})`}
          fill="none" stroke="#ff6170" strokeWidth="4" opacity={ease(f,654,666)}/>
      </g>)}
      <path d={`M${w.x} ${w.y} Q${a.j.elbowR.x} ${a.j.elbowR.y} ${h.x} ${h.y+43}`}
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-ease(f,704,751)} stroke="#ff1b42" strokeWidth="8" fill="none"/>
    </g>
    <Hit at={713} f={f} x={w.x} y={w.y} color="#ff546a"/>
    <g transform={`translate(${h.x} ${h.y}) scale(${taken}) rotate(${a.pose.torsoAngle*.54})`}>
      <path d="M-35 14L-57 -69L-24 -41L0 -51L25 -39L56 -70L35 16L0 49Z" fill="#07020f" stroke="#ff254e" strokeWidth="3"/>
      <path d="M-27 -6L-3 3L-15 11ZM27 -6L3 3L16 11Z" fill="#fff7df"/>
    </g>
  </>;
};

// A low strike erupts from the road under the second runner. He is already
// kneeling. Its contact is independent of the father's raised blocking hand.
const GroundClaw:React.FC<Props>=({p,f})=>{
  if(f<544||f>616)return null;
  const {run2,command:c}=p;
  const h=run2.j.shoulder;
  const travel=ease(f,544,585),dissolve=1-ease(f,596,616);
  const x=mix(385,h.x,travel), y=648-(648-h.y)*c.second;
  return <g opacity={dissolve}>
    <path d={`M370 647Q${x-97} ${655-14*sin(f*.26)} ${x} 644`} stroke="#ff3d55" strokeWidth="5" fill="none" strokeDasharray="25 5" strokeDashoffset={-f*7}/>
    <ellipse cx={x} cy="645" rx={21+63*travel} ry={6+11*c.second} fill="#090512" stroke="#ff284d" strokeWidth="3"/>
    <path d={`M${x-64} 646Q${x-73} ${y+46} ${x-11} ${y}L${x+11} ${y}Q${x-21} ${y+73} ${x+49} 646`}
      opacity={c.second} fill="#080413" stroke="#ff214a" strokeWidth="5"/>
    <g transform={`translate(${x} ${y}) scale(${.3+c.second*.88})`} opacity={travel}>
      <path d="M-17 19Q-44 3 -49 -32L-39 -67L-35 -20L-17 -9L-22 -55L-5 -88L-8 -39L2 -15L19 -51L38 -63L26 -29L19 4L11 20Z" fill="#080510" stroke="#ff546a" strokeWidth="3"/>
    </g>
    <Hit f={f} at={590} x={h.x} y={h.y} color="#ffdb8a"/>
  </g>;
};

export const WrathAction:React.FC<Props>=({p,f})=>{
  const {wrath,run1,run2,command:c}=p;
  const {x,y}=witnessPivot(f);
  const ignite=ease(f,265,317)*(1-p.taken);
  const t=c.t;
  const force=clamp(c.speed/18);
  const fist=wrath.j.wristR;
  const h=run1.j.head;
  
  return <>
    <ellipse cx={x} cy="384" rx="210" ry="198" fill="url(#path0light)"/>
    <circle cx={x} cy="384" r="127" fill="#06030b" stroke="#ff2547" strokeWidth="6"/>
    <circle cx={x} cy="384" r="134" fill="none" stroke="#ff8c78" strokeWidth="2" strokeDasharray="114 13 60 8" transform={`rotate(${t*1.6} ${x} 384)`}/>
    <path d="M-640 581Q580 515 1720 567V650H-640Z" fill="#e21237" opacity=".2"/>
    <g opacity={ignite*.84}><Dial x={x} y={384} f={t} r={112+8*sin(t*.07)}/></g>
    {seq(20).map(i=><path key={i} d={`M${i*128-640-c.street%128} 667h84`} stroke="#ff9698" strokeWidth="4" opacity=".31"/>)}
    <g opacity={force*.56}>
      {seq(20).map(i=><path key={i} d={`M${1720-(c.street*(.83+i%4*.31)+91*i)%2360} ${375+i*83%261}l${-(28+force*(55+i%6*31))} 3l42 -5Z`} fill={i%3?'#ff687e':'#ffd9ab'}/>)}
    </g>
    <path d={`M${wrath.pose.x} 650 Q${x+60} 630 ${x} 594L${wrath.pose.x+17} 635Z`} fill="#060514" opacity={p.anger}/>
    <MovingFigure a={run1} f={f}/><MovingFigure a={run2} f={f}/>
    <Witness x={x} y={y} s={.86} alpha={ignite} f={t} sweep={c.first} target={{x:h.x+9,y:h.y-12}}/>
    {c.miss>0&&<path d={`M${fist.x-92} ${fist.y+26} Q${h.x-33} ${h.y-145} ${h.x+72} ${h.y-62}Q${h.x+9} ${h.y-97} ${fist.x-92} ${fist.y+26}`} fill="#ff7282" opacity={c.miss*.73}/>}
    {f>=371&&f<=384&&<g opacity={pulse(f,375,7)}>
      <path d={`M${h.x+96} 212L${h.x-22} 340l55 -17L${h.x} ${h.y} M81 212L172 265L125 278L242 371`} stroke="#ffdb8d" fill="none" strokeWidth="5"/>
      <path d={`M${x+27} 469Q${h.x-181} ${h.y-136} ${h.x} ${h.y} Q${h.x-122} ${h.y-88} ${x+27} 469`} fill="#ff2044"/>
    </g>}
    <Hit at={375} f={f} x={h.x} y={h.y} color="#ff6479"/>
    <GroundClaw f={f} p={p}/>
    {[375,590].map((cue,i)=>{
      if(f<=cue||f>cue+34)return null;
      const age=clamp((f-cue)/34),j=[run1,run2][i].j;
      return <g key={cue} opacity={sin(age*PI)}>{seq(26).map(k=><path key={k}
        d={`M${j.hip.x+sin(k*41)*149*age} ${j.hip.y-221*age+k*9%74}l${k%2?9:-9} -18l6 24Z`} fill={k%4?'#0b0613':'#ff8d77'}/>)}</g>;
    })}
    <rect x="-640" y="212" width="2354" height="478" fill="#08020c" opacity={ease(f,635,780)*.46}/>
    {c.stop>0&&<circle cx={fist.x} cy={fist.y-15} r="79" fill="url(#path0light)" opacity={c.stop}/>}
    <MovingFigure a={wrath} f={f}/>
    <Snare p={p} f={f}/>
    {[221,279,502,713].map(at=>{
      const u=(f-at)/15;
      if(u<0||u>=1)return null;
      return <g key={at} opacity={1-u}>{seq(10).map(k=><path key={k}
        d={`M${wrath.j.ankleR.x} 647q${-32-160*u} ${-(k%4+1)*14*u} ${-(k*18+26)*u} ${k%2?5:-6}`}
        stroke={k%2?'#ff6f82':'#ffd6af'} strokeWidth={2+k%3} fill="none"/>)}</g>;
    })}
  </>;
};
