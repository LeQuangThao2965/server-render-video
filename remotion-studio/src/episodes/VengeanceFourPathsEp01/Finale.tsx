import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ease, evalPanels, finaleCamera, mix, panelCamera, pulse} from './choreography';
import {MovingFigure} from './Action';
import {Dial} from './Cast';
import {Haunting, Judgment, MemoryLens, Wrath} from './Realities';
import {Glow, Opening, seq} from './Street';
import {copy,heading,Lettering} from './Titles';

const {cos,sin,PI}=Math;

// Keep the old action running backwards inside the broken pieces of the dial.
// Each one has the original panel's aspect ratio and its own world coordinates.
const Memories:React.FC<{f:number;t:number}>=({f,t})=>{
  const history=evalPanels(t);
  return <MemoryLens.Provider value={true}>
    {[Wrath,Judgment,Haunting].map((Scene,i)=>{
      const reveal=ease(f,916+i*4,935+i*4), swallow=ease(f,970-i*4,991-i*4);
      const s=(.568+.019*sin((f-916)*.048+i))*(1-swallow*.96);
      const h=panelCamera(i).sceneH;
      const x=540+(i===1?1:-1)*(1-reveal)*1030+sin(f*.054+i*2)*54;
      const y=mix([244,514,750][i],1040,swallow);
      if(reveal===0||swallow===1)return null;
      return <g key={i} transform={`translate(${x} ${y}) rotate(${(i===1?1.6:-2)-swallow*92}) scale(${s}) translate(-537 ${-h/2})`} opacity={1-swallow}>
        <rect x="-6" y="-6" width="1086" height={h+12} fill="#130b20" stroke="#ffdf8f" strokeWidth="5"/>
        <svg width="1074" height={h}><Scene f={t} p={history}/></svg>
      </g>;
    })}
  </MemoryLens.Provider>;
};

export const Finale:React.FC<{f:number}>=({f})=>{
  const {top,z,expand,pull,time}=finaleCamera(f);
  const actor=evalPanels(f).ascended;
  const cy=1413-454*expand+182*pull;
  const ground=cy+160*z;
  const release=ease(f,900,921), iris=ease(f,984,1026);
  const radius=mix(141.6*z,496+42*sin((f-932)*.071),pull)+iris*710;
  const center=cy-104*pull;
  const dialTime=f<900?f*1.6:1440-3.15*(f-900)-(899-time)*.86;
  const seconds=String(Math.max(0,Math.round(30*(1-ease(f,903,992))))).padStart(2,'0');
  if(f>=1026)return <Opening frame={f}/>;
  return <AbsoluteFill style={{clipPath:`inset(${top}px 0 0 0)`}}>
    {f>=984&&<Opening frame={f}/>}
    <svg width="1080" height="1920" style={{position:'absolute',inset:0}}>
      <defs>
        <radialGradient id="cosmos" cy="52%" r="64%">
          <stop stopColor="#ffe5a2"/><stop offset=".19" stopColor="#c57c48"/><stop offset=".42" stopColor="#532859"/><stop offset=".72" stopColor="#190e31"/><stop offset="1" stopColor="#060618"/>
        </radialGradient>
        <Glow id="fire" color="#ffcf6c"/>
        <mask id="door" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
          <rect width="1080" height="1920" fill="white"/><circle cx="540" cy={center} r={iris*1300} fill="black"/>
        </mask>
      </defs>
      <g mask="url(#door)">
        <rect width="1080" height="1920" fill="url(#cosmos)"/>
        <g opacity={1-ease(f,875,885)} strokeLinejoin="bevel">
          {[-1,1].map(d=><g key={d} transform={`translate(540 ${cy}) scale(${d*z} ${z})`}>
            <path d="M-127 -49L-198 -15L-232 -44L-325 27L-395 16L-433 72L-533 -48L-465 25L-516 59L-537 205" fill="none" stroke="#b268ff" strokeWidth="13"/>
            <path d="M-127 -49L-198 -15L-232 -44L-325 27L-395 16L-433 72L-533 -48L-465 25L-516 59L-537 205" fill="none" stroke="#fff5a6" strokeWidth="4"/>
          </g>)}
        </g>
        {seq(46).map(i=><path key={i} d={`M-4 -1360L0 ${-radius*(.6+(i%4)*.12)}L${i%3?9:49} -1250Z`}
          transform={`translate(540 ${center}) rotate(${i*137.51+dialTime*.097})`} opacity={.06+.12*pull} fill={i%2?'#ffeeb4':'#db9cff'}/>)}
        <g opacity={.8-.33*pull} transform={`translate(540 ${ground}) scale(${.68+.32*z}) translate(-537 0)`}>
          {seq(27).map(i=>{
            const h=89+i*83%115;
            return <g transform={`translate(${i*56-142} ${-h})`} key={i}>
              <rect width="61" height={h} fill="#0d0921"/>
              {seq(8).map(k=><rect key={k} x={9+k%2*24} y={12+Math.floor(k/2)*23} width="11" height="13" fill="#ffd476" opacity={(k+i)%3?.15:.75}/>)}
            </g>;
          })}
        </g>
        <rect y={ground} width="1080" height="740" fill="#0c081c"/>
        <ellipse cx="540" cy={ground} rx="680" ry="297" fill="url(#fire)" opacity=".72"/>
        <g transform={`translate(540 ${ground}) scale(1 .22)`} opacity=".56"><Dial x={0} y={0} r={radius} violet f={dialTime}/></g>
        {seq(66).map(i=><path key={i} d={`M${i*157%1164-113+15*sin(i+f*.17)} ${ground+8+i*37%552}h${51+i*61%142}`} stroke="#fcbe6e" strokeWidth={i%3+1} opacity={.18+.1*sin(f*.23+i)}/>)}
        <Dial x={540} y={center} r={radius} f={dialTime} violet/>
        <g transform={`translate(540 ${center}) rotate(${-dialTime*.12})`} opacity={release} stroke="#ffedab" fill="none">
          {[1.05,1.11,1.28].map((n,i)=><circle key={i} r={radius*n} strokeWidth={i===1?12:2} strokeDasharray={i===1?'5 16 2 18':'136 17 680 8'}/>)}
        </g>
        {f>916&&f<989&&<g opacity={ease(f,916,936)*(1-ease(f,974,989))}>
          {[0,1,2].map(i=>{
            const hand=i===1?actor.j.wristL:actor.j.wristR;
            const x=540+(hand.x-537)*z, y=cy+(hand.y-490)*z;
            const a=(dialTime*1.8+i*120)*PI/180;
            return <path key={i} d={`M${x} ${y}Q${x+cos(a)*145} ${y+sin(a)*145} ${540+sin(a)*radius*.89} ${center-cos(a)*radius*.89}`}
              stroke={i===1?'#dbadff':'#fff8ba'} strokeWidth={i===0?6:3} fill="none" opacity=".75"/>;
          })}
        </g>}
        {f>916&&f<991&&<Memories f={f} t={time}/>}
        <g transform={`translate(540 ${cy}) scale(${z}) translate(-537 -490)`}>
          <g opacity=".19" transform="translate(0 1170) scale(1 -.8)"><MovingFigure a={actor} f={f}/></g>
          <MovingFigure a={actor} f={f}/>
          <g opacity={ease(f,921,936)*(1-ease(f,984,991))}>
            <circle cx={actor.j.wristR.x} cy={actor.j.wristR.y} r="51" fill="url(#fire)"/>
            <circle cx={actor.j.wristR.x} cy={actor.j.wristR.y} r="11" fill="#fffbdc"/>
          </g>
          {[actor.j.wristL,actor.j.wristR].map((w,i)=><g key={i} transform={`translate(${w.x} ${w.y}) scale(${i?1:-1} 1)`} opacity={expand*(1-release)}>
            <circle r="57" fill="url(#fire)"/>
            <path d="M0 -190V190" stroke="#fff7be" strokeWidth="3"/>
            {[-14,-5,4,13].map(n=><path key={n} d={`M5 ${n}q-12 -7 -21 0`} strokeLinecap="round" stroke="#fff5b2" fill="none" strokeWidth="5"/>)}
          </g>)}
        </g>
        <g opacity={release}>
          {seq(62).map(i=>{
            const t=(i*.618+(f-900)*.018)%1;
            const a=2.4*i-t*1.46;
            const r=163+(1-t)*1140;
            return <path key={i} d={`M0 0l${5+i%5*2} ${21+i%6*7}L${-5-i%3} ${38+i%8*11}Z`}
              transform={`translate(${540+r*cos(a)} ${center+r*sin(a)}) rotate(${f*3+i*147})`}
              fill={i%2?'#ffe894':'#cc94ff'} opacity={sin(t*PI)*.83}/>;
          })}
        </g>
        <g opacity={ease(f,922,939)*(1-ease(f,980,993))} transform="translate(540 1446)">
          <path d="M-342 -43H350L335 41H-357Z" fill="#0a071c" stroke="#f6d27a" strokeWidth="2"/>
          <path d="M-279 -21L-308 0L-279 21ZM-248 -21L-277 0L-248 21Z" fill="#ffdb7e"/>
          <text x="-221" y="17" fontFamily={heading} fill="#fff7e3" fontSize="45">REWINDING TIMELINE</text>
          <text x="302" y="17" textAnchor="end" fontFamily={copy} fill="#ffdb7e" fontSize="48">00:{seconds}</text>
        </g>
        <g transform={`translate(3 ${top+3})`}><Lettering idx={3} f={f}/></g>
        <rect x="2" y={top+2} width="1076" height={1920-top} fill="none" stroke="#ffdf86" strokeWidth={4+expand*11} opacity={1-release}/>
      </g>
      {iris>0&&<circle cx="540" cy={center} r={iris*1300} fill="none" stroke="#ffecad" strokeWidth="11"/>}
      <rect width="1080" height="1920" fill="#fff6df" opacity={.84*pulse(f,900,3)+.52*pulse(f,986,4)}/>
    </svg>
  </AbsoluteFill>;
};
