import React from 'react';
import {CinematicAtmosphereOverlay, CinematicLightingBackdrop, type LightingMood} from '../../lib/gauntlet';
import {MovingFigure as Figure, Training, BrokenGlass, Hit} from './Action';
import {Dial, Ribbon} from './Cast';
import {WrathAction} from './WrathAction';
import {JudgmentScenes} from './JudgmentScenes';
import {streetDistance,wrathTime} from './wrathMotion';
import {cameraAt,ease,evalPanels,mix,panels,panelCamera,pulse,set,clamp} from './choreography';
import {Glow,Lamp,seq} from './Street';
import {Lettering} from './Titles';

const {sin,cos,PI}=Math;
const moods:LightingMood[]=['eclipse-crimson','interrogation-spotlight','horror-teal','ascension-gold'];
const angles=['eclipse-center','overhead','top-left','sunrise-back'] as const;
type Props={p:ReturnType<typeof evalPanels>;f:number};
// During the reverse pull, the three memories share a steady wide lens.
export const MemoryLens=React.createContext(false);
const Frame:React.FC<{i:number;f:number;children:React.ReactNode;flash?:number}>=({i,f,children,flash})=>{
  const id='path'+i;
  const color=panels.rim[i];
  const {sky,sceneH}=panelCamera(i);
  const road=sceneH-sky-650;
  const travel=i===0?streetDistance(wrathTime(f)):0;
  const memory=React.useContext(MemoryLens);
  const cam=memory?{x:537,y:-sky+sceneH/2,z:1}:cameraAt(i,f);
  return <svg viewBox={`0 ${-sky} ${panels.width} ${sceneH}`} width="100%" height="100%" style={{display:'block'}}>
    <g transform={`translate(537 ${-sky+sceneH/2}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
    <g transform={`translate(${i<=1?-640:0} ${i<=1?-sky-420:-sky})`}>
      <CinematicLightingBackdrop idPrefix={id} mood={moods[i]} frame={f} lightAngle={angles[i]} flicker={i===2} silhouetteCity={false} drawEclipse={false} width={i<=1?panels.width+1280:panels.width} height={i<=1?sceneH+700:sceneH} groundY={i<=1?650+sky+420:650+sky}/>
    </g>
    <defs>
      <Glow id={id+'light'} color={color}/>
      <linearGradient id={id+'wet'} x2="0" y2="1">
        <stop stopColor="#fff" stopOpacity=".31"/><stop offset=".53" stopColor="#fff" stopOpacity=".074"/><stop offset=".9" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>
      <mask id={id+'reflection'} maskUnits="userSpaceOnUse" x={i<=1?-640:0} y="657" width={i<=1?panels.width+1280:panels.width} height={i<=1?road+320:road}>
        <rect x={i<=1?-640:0} y="657" width={i<=1?panels.width+1280:panels.width} height={i<=1?road+320:road} fill={`url(#${id}wet)`}/>
        {seq(58).map(k=><path key={k} d={`M${k*183%(i<=1?2354:1250)-(i<=1?640:170)+9*cos(k+f*.1)} ${659+k*31%road}h${93+k*81%171}`} stroke="black" strokeWidth={2+k%5}/>)}
      </mask>
    </defs>
    {i===0&&<g stroke="#060616" strokeWidth="6" fill="none">
      <path d="M-640 215Q395 386 970 270L1720 190 M-640 245Q429 381 1720 220"/>
      <path d="M950 204V649 M916 265H982 M939 246H967" strokeWidth="9"/>
    </g>}
    {i!==1&&<g>
      <ellipse cx="537" cy="463" rx={i===0?1150:712} ry="433" opacity={i===0?.34:.44} fill={`url(#${id}light)`}/>
      {seq(i===0?42:22).map(n=>{
        const x=n*56-(i===0?640:30)-(travel*.23%56);
        const building=n+Math.floor(travel*.23/56),h=89+(building*83%115);
        return <g key={n} opacity={i===0?.36:.66}>
          <rect x={x} y={650-h} width="61" height={h} fill="#08091a"/>
          {seq(6).map(k=><rect key={k} x={x+9+k%2*24} y={662-h+Math.floor(k/2)*23} width="11" height="13" fill={color} opacity={(building+k)%3?.12:.68}/>)}
        </g>;
      })}
      {i===0&&<rect x="-640" y="320" width="2354" height="330" fill="#2a0a16" opacity=".28"/>}
      <path d={i===0?"M-640 349Q381 510 1720 330 M-640 327Q443 485 1720 374":"M0 349Q381 510 1074 330 M0 327Q443 485 1074 374"} stroke="#080916" strokeWidth="4" fill="none" opacity=".8"/>
    </g>}
    <ellipse cx="537" cy="656" rx={i===0?1100:518} ry="106" fill={`url(#${id}light)`} opacity=".49"/>
    <g id={id+'actors'}>{children}</g>
    <g mask={`url(#${id}reflection)`}>
      <use href={`#${id}actors`} transform="translate(0 1098) scale(1 -.68)"/>
    </g>
    {seq(i<2?19:54).map(n=><path key={n} d={`M${n*129%(i<=1?2200:1074)-(i<=1?580:21)+7*sin(n+f*.079)} ${665+n*47%(road-16)}h${17+n*7%93}`} stroke={color} strokeWidth={n%3+1} opacity={.12+.1*sin(n+f*.14)}/>)}
    <g transform={`translate(${i<=1?-640:0} ${i<=1?-sky-420:-sky})`}>
      <CinematicAtmosphereOverlay idPrefix={id+'atm'} width={i<=1?panels.width+1280:panels.width} height={i<=1?sceneH+700:sceneH} frame={f} mood={moods[i]} rain={i===0||i===2} flashIntensity={flash} particles={i===0?'ash':i===3?'gold-motes':'none'}/>
    </g>
    </g>
    <g transform={`translate(0 ${-sky})`}>{!memory&&<Lettering f={f} idx={i}/>}</g>
  </svg>;
};

export const Wrath:React.FC<Props>=({p,f})=>
  <Frame i={0} f={f} flash={.17*(pulse(f,375,4)+pulse(f,590,3))}>
    <WrathAction p={p} f={f}/>
  </Frame>;

export const Judgment:React.FC<Props>=({p,f})=>
  <Frame i={1} f={f}>
    <JudgmentScenes p={p} f={f}/>
  </Frame>;

export const Haunting:React.FC<Props>=({p,f})=>{
  const {distance:d,flicker}=p;
  const [x,y,,h]=set.mirror;
  const arch='M342 615V318C342 194 532 194 532 318V615Z';
  return <Frame i={2} f={f}>
    <Lamp id="curseLamp" x={365} y={389} post={132} base={650} color="#72fbe0" alpha={flicker?.04:.95}/>
    <defs><clipPath id="mirrorGlass"><path d={arch}/></clipPath></defs>
    <g strokeLinejoin="round" transform={`translate(${x-326} ${y+h}) scale(1 .645) translate(0 -650)`}>
      <path d="M326 650l30 -48h162l30 48 M437 235l-20 -26 20 -25 20 25Z" fill="#0a1420" stroke="#83f3d2" strokeWidth="6"/>
      <path d={arch} fill="#0b3339" stroke="#070e1d" strokeWidth="26"/>
      <path d={arch} fill="none" stroke="#74f1d1" strokeWidth="9"/>
      <g clipPath="url(#mirrorGlass)">
        <ellipse cx="437" cy="400" rx="171" ry="221" fill="url(#path2light)"/>
        <path d="M348 619L426 461L473 461L533 619" fill="#06141d" opacity=".66"/>
        <g opacity={1-ease(f,686,737)} transform={`translate(${451-21*d+4*sin(f*.071)} ${443-d*97+5*cos(f*.1)}) scale(${.43+1.29*d})`}>
          <path d="M-99 252L-65 53L-34 33L-46 -65L-11 -39L21 -38L46 -58L31 32L64 56L96 252Z" fill="#030912"/>
          <path d="M-30 -8L-7 -2L-13 6L-24 4Z M7 -2L30 -8L24 4L13 6Z" fill="white" stroke="white" strokeWidth="2"/>
          <Ribbon f={f} x={-4} y={65+5*sin(f*.12)} scale={.69}/>
        </g>
        <path d="M360 212H399L327 496H300Z M430 200L334 556 M513 422L447 655H465L540 430" stroke="#ddfffb" strokeWidth="4" fill="white" opacity=".21"/>
        <path d="M533 283L499 321L513 359L484 385L537 465 M499 321L468 274L479 231 M330 495L384 505L365 563L431 619M384 505L401 481" fill="none" stroke="#ddffff" strokeWidth="3.5" opacity={.08+.56*ease(f,550,556)+.36*ease(f,684,691)}/>
      </g>
    </g>
    <rect y={-panelCamera(2).sky} width={panels.width} height={panelCamera(2).sceneH} fill="#01060e" opacity={flicker?.74:.04}/>
    <BrokenGlass p={p} f={f}/><Figure a={p.haunted} f={f}/>
    {seq(7).map(i=><ellipse key={i} cx={((i*203+f*.91)%1350)-170} cy={632+21*sin(i*13+f*.036)} rx="188" ry="25" fill="url(#path2light)" opacity=".19"/>)}
  </Frame>;
};

export const Ascension:React.FC<Props>=({p,f})=>{
  const {daylight,power,ascended:a,reach}=p;
  const r=59*p.haloScale;
  const y=457+33*power+5*cos(f*.068);
  return <Frame i={3} f={f}>
    <rect y={-panelCamera(3).sky} width={panels.width} height={panelCamera(3).sceneH} fill="#090722" opacity={clamp(1-daylight)*.97}/>
    <ellipse cx="537" cy={y} rx={145+170*power} ry={166+159*power} fill="url(#path3light)" opacity={daylight*.81}/>
    <g opacity={(1-ease(f,907,924))*(.49+daylight*.45)}><Dial x={537} y={y} r={r} f={f*(1+power*.6)} violet/></g>
    <ellipse cx="537" cy="642" rx={143+64*power} ry={32} stroke="#ffd766" strokeWidth="3" fill="none" strokeDasharray="63 11 15 6" strokeDashoffset={f*3}/>
    {[-1,1].map(sign=><g key={sign} transform={`translate(${sign===1?0:panels.width} 0) scale(${sign} 1)`} opacity={ease(f,753,849)*(.79+.2*sin(f*.451))}>
      <path d={`M410 ${y-49}L339 475L305 446L212 517L142 506L104 562L4 442L72 515L21 549L0 695`} fill="none" stroke="#b268ff" strokeWidth="13"/>
      <path d={`M410 ${y-49}L339 475L305 446L212 517L142 506L104 562L4 442L72 515L21 549L0 695 M341 474L317 433L279 428L232 334 M51 538L112 577L103 554L138 581`} fill="none" stroke="#fff5a6" strokeWidth="4.2"/>
    </g>)}
    <Figure a={a} f={f}/><Training p={p} f={f}/>
    {[a.j.wristL,a.j.wristR].map((hand,i)=><g key={i} opacity={reach}>
      <circle cx={hand.x} cy={hand.y} r="67" fill="url(#path3light)"/>
      <path d={`M${hand.x} ${hand.y-45}v90`} stroke="white" strokeWidth="9"/>
      <g transform={`translate(${hand.x} ${hand.y}) scale(${i?1:-1} 1)`}>
        {[-16,-5,6,17].map(n=><path key={n} d={`M4 ${n}q-12 -6 -21 0`} fill="none" stroke="#fff4ae" strokeWidth="7"/>)}
      </g>
    </g>)}
  </Frame>;
};
