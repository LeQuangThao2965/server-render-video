import React from 'react';
import {Actor,clamp,ease,evalPanels,mix,pulse} from './choreography';
import {Figure, Ribbon, Dial} from './Cast';
import {seq} from './Street';

type Panel=ReturnType<typeof evalPanels>;
type Role='wrath'|'run1'|'run2'|'judge'|'culprit'|'haunted'|'ascended';
const roles:Record<string,Role>={wrath:'wrath',runner0:'run1',runner1:'run2',judge:'judge',accused:'culprit',haunted:'haunted',ascension:'ascended'};
const {cos,sin,PI}=Math;

// Sample moving anatomy in world coordinates during the shutter interval.
// No temporal samples of the title, the street, or a different camera cut.
export const MovingFigure:React.FC<{f:number;a:Actor}>=({a,f})=>{
  if(a.opacity<=0)return null;
  const cues:Record<string,number[]>={wrath:[375,590,713,775],runner0:[381],runner1:[595],judge:[366,438,450,526,536,785],accused:[441,450,527,536,650,667],haunted:[326,410,550,686,713,784],ascension:[282,311,336,473,507,531,654,716,883,916]};
  const red=a.id==='wrath'||a.id==='runner0'||a.id==='runner1';
  const blue=a.id==='judge'||a.id==='accused';
  const lock=red&&[375,590,713].some(hit=>f>=hit&&f<hit+3);
  const moving=red?!lock&&((f>=160&&f<=285)||(f>=358&&f<=514)||(f>=582&&f<=609)||(f>=698&&f<=788)):
    cues[a.id]?.some(k=>Math.abs(f-k)<10);
  const samples=moving?((red||blue)?[.58,.42,.26,.12]:[.8,.54,.27]).map(dt=>evalPanels(f-dt)[roles[a.id]]):[];
  const prev=samples[0]?.j;
  const velocity=prev?Math.max(...(['wristL','wristR','hip'] as const).map(k=>Math.hypot(prev[k].x-a.j[k].x,prev[k].y-a.j[k].y))):0;
  const wristSpeed=prev?Math.max(
    Math.hypot(prev.wristR.x-a.j.wristR.x,prev.wristR.y-a.j.wristR.y),
    Math.hypot(prev.wristL.x-a.j.wristL.x,prev.wristL.y-a.j.wristL.y)
  ):0;
  const hipSpeed=prev?Math.hypot(prev.hip.x-a.j.hip.x,prev.hip.y-a.j.hip.y):0;
  const smear=(p0: {x:number;y:number}, p1: {x:number;y:number}, w:number)=>{
    const dx=p1.x-p0.x, dy=p1.y-p0.y, len=Math.hypot(dx,dy);
    if(len<14) return null;
    const nx=-dy/len*w, ny=dx/len*w;
    return <path d={`M${p0.x} ${p0.y}L${p1.x+nx} ${p1.y+ny}L${p1.x-nx} ${p1.y-ny}Z`} fill={a.style.rimLight?.color??'#ff5366'} opacity={clamp(len/42)*.55}/>;
  };
  return <>
    {(red||blue) ? <>
      {hipSpeed>18&&samples[0]&&<g opacity={.14}><Figure a={samples[0]} f={f}/></g>}
      {wristSpeed>14&&prev&&<>
        {smear(prev.wristR,a.j.wristR,11*a.scale)}
        {smear(prev.wristL,a.j.wristL,9*a.scale)}
      </>}
    </> : (velocity>7&&samples.map((m,k)=><g key={k} opacity={clamp(velocity/26)*(.105+k*.076)}><Figure a={m} f={f}/></g>))}
    <Figure a={a} f={f}/>
  </>;
};

export const Hit:React.FC<{f:number;at:number;x:number;y:number;color:string}>=({f,at,x,y,color})=>{
  const t=(f-at)/10;
  if(t<0||t>=1)return null;
  const e=1-(1-t)**3;
  return <g transform={`translate(${x} ${y})`} opacity={1-t}>
    <ellipse rx={18+185*e} ry={12+90*e} fill="none" stroke={color} strokeWidth={8*(1-t)}/>
    {seq(17).map(k=><path key={k} d={`M${14+e*92} -3l${(k%4+1)*(24+18*e)} 3l${-(k%4+1)*(24+18*e)} 4Z`} fill={k%3?color:'white'} transform={`rotate(${k*137})`}/>)}
    <path d="M-97 0L-18 -10L-6 -64L10 -14L107 1L11 9L3 61L-10 9Z" fill="white" opacity={1-ease(t,0,.25)}/>
  </g>;
};

export const BrokenGlass:React.FC<{p:Panel;f:number}>=({p,f})=>{
  const t=clamp((f-686)/34),q=ease(f,726,787),d=p.haunted.j.head;
  return <>
    <Hit f={f} at={550} x={649} y={433} color="#9affeb"/>
    <Hit f={f} at={686} x={740} y={506} color="#d8fffb"/>
    {t>0&&t<1&&seq(22).map(i=><path key={i} d="M-12 -21L14 -8L-5 26Z" fill={i%2?'#a7ffeb':'#348c97'} opacity={1-t} transform={`translate(${740+sin(i*148)*332*t} ${484+334*t*t-(i%5)*54*t}) rotate(${i*32+f*14})`}/>)}
    <g opacity={ease(f,684,721)}>
      <path d={`M760 626Q${721-130*q} ${672-66*q} ${d.x+12} ${633-57*q}`} stroke="#03101a" strokeWidth={7+29*q} fill="none"/>
      <g transform={`translate(${mix(746,d.x+105,q)} ${625-154*q}) scale(${q})`}>
        <path d="M-61 120L-32 31L-49 -56L-23 -29L23 -29L53 -56L33 30L88 138Z" fill="#020914" stroke="#6ef7dd" strokeWidth="2"/>
        <path d="M-27 -9L-5 -2L-13 5ZM27 -9L5 -2L13 5Z" fill="white"/>
        <Ribbon x={0} y={45} scale={.68} f={f}/>
      </g>
    </g>
  </>;
};

export const Training:React.FC<{p:Panel;f:number}>=({p,f})=>{
  const {ascended:a}=p;
  const h=a.j.wristR;
  const targets=[282,311,473,507];
  const energy=ease(f,218,262)*(1-ease(f,524,554));
  const hit=targets.reduce((v,k)=>v+pulse(f,k+3,9),0);
  const reverse=ease(f,598,638);
  const dropY= f<609 ? mix(362,534,ease(f,563,609)) : mix(534,358,ease(f,609,679));
  return <>
    {f<236&&<g opacity={1-ease(f,214,236)}>
      <g transform={`translate(${755+ease(f,165,219)*422} 432) skewX(-21)`} stroke="#ab94ce" strokeWidth="16" strokeLinecap="round">
        <circle r="22" fill="#100b20"/><path d={`M0 29V123l${63*sin(f*.43)} 89M0 123l${-63*sin(f*.43)} 89 M0 52l61 31 M0 46l-51 41`} fill="none"/>
      </g>
      <Ribbon x={a.j.wristL.x} y={a.j.wristL.y+9} scale={.57} f={f}/>
    </g>}
    {energy>0&&<g opacity={energy}>
      <path d={`M699 328V${420+hit*12}`} stroke="#fff3bf" strokeWidth="3"/>
      <g transform={`translate(${701+hit*49} ${471-13*hit}) rotate(${hit*39})`}>
        <circle r="56" fill="#211132"/><Dial x={0} y={0} f={-f} r={54} violet/>
        <path d="M-24 -47L-6 -11L-21 6L24 43" stroke="#fff1bb" strokeWidth="5" fill="none" opacity={ease(f,308,318)}/>
      </g>
      {targets.map(at=><Hit key={at} at={at} f={f} x={h.x} y={h.y} color="#ffd262"/>)}
    </g>}
    {f>=546&&f<723&&<g opacity={ease(f,546,565)*(1-ease(f,688,723))}>
      {seq(21).map(i=>{
        const y=338+((i*69+3000+Math.min(609,f)*8-Math.max(0,f-609)*8)%305);
        return <path key={i} d={`M${129+i*43} ${y}l-3 ${15-30*reverse}`} stroke="#f9d581" strokeWidth="2" opacity=".66"/>;
      })}
      <g transform={`translate(${628+sin(f*.23)*6} ${dropY}) rotate(${180*reverse})`}>
        <path d="M0 -25Q-29 10 0 15Q29 10 0 -25" stroke="#fff9ed" fill="#faac2a" strokeWidth="3"/>
        <circle cx="-4" r="4" fill="#fff"/>
        <circle r={20+13*Math.sin(PI*reverse)} fill="none" stroke="#ffeca8" strokeWidth="2.4" opacity={pulse(f,610,21)}/>
      </g>
    </g>}
  </>;
};
