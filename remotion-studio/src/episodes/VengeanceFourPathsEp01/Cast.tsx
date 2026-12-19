import React from 'react';
import {SakugaStickman2D} from '../../lib/gauntlet';
import type {Point2D} from '../../lib/stickman/rigMath';
import {type Actor, mix, palette} from './choreography';

export const Ribbon:React.FC<{x:number;y:number;scale?:number;f:number}>=({x,y,scale=1,f})=>{
  const flap=Math.sin(f*.16)*4;
  return <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round">
    <path d={`M3 -4 Q37 ${10+flap} 88 -5 L76 4 L83 10 Q38 16 0 3 Q-22 21 -72 11 L-63 5 L-74 -2 Q-32 ${10-flap} 3 -4`} fill="#a3032a" stroke="#ff4361" strokeWidth="2"/>
    <path d="M0 -8 C-52 -56 -62 -18 -44 -4 Q-28 5 0 -4 C29 5 52 -2 48 -27 Q41 -47 0 -8" fill={palette.ribbon} stroke="#ff6980" strokeWidth="3"/>
    <path d="M-6 -7 Q-44 -27 -42 -10 Q-37 -3 -6 -7 M6 -7 Q44 -27 42 -10 Q37 -3 6 -7" fill="#8f0825"/>
    <rect x="-9" y="-17" width="18" height="18" rx="6" fill="#ff3854" stroke="#ffb0b8" strokeWidth="2"/>
  </g>;
};

const ink='#060917';
export const Figure:React.FC<{a:Actor;f:number}>=({a,f})=>{
  const {j,style,scale:s,pose,expression,facing,front}=a;
  if(a.opacity<=0)return null;
  const father=['father','wrath','judge','ascension'].includes(a.id);
  const rim=style.rimLight!.color, side=style.rimLight!.side!;
  const {shoulder:h,hip:b,head}=j;
  const fx=facing<0?-1:1;
  const velDrag=Math.max(-28,Math.min(28,-(a.velX??0)*fx*1.15));
  const coatWave=velDrag+3*Math.sin(f*.18)+1.5*Math.sin(f*.37);
  const bowed=expression==='sleepy',rage=expression==='mad';
  const segment=(p:Point2D,q:Point2D,w:number,lit:boolean)=>{
    const len=Math.hypot(q.x-p.x,q.y-p.y);
    return <g transform={`translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI})`}>
      <path d={`M0 ${w} Q${len*.55} ${w*.78} ${len} ${w*.72} V${-w*.7} L0 ${-w} Z`} fill={lit?style.accentColor:'#111629'}/>
      <path d={`M0 ${w} L${len} ${w*.68} L${len*.36} ${-w*.04} L0 ${-w*.5}Z`} fill={ink} opacity=".6"/>
      <path d={`M0 ${-w} L${len*.86} ${-w*.71} L${len*.38} ${-w*.58}Z`} fill={rim} opacity=".94"/>
    </g>;
  };
  return <g opacity={a.opacity}>
    <SakugaStickman2D pose={pose} style={style} expression={expression} facing={facing} frame={f}/>
    {segment(b,j.kneeL,12*s,false)}{segment(j.kneeL,j.ankleL,11*s,false)}
    {segment(b,j.kneeR,13*s,true)}{segment(j.kneeR,j.ankleR,11*s,true)}
    {[j.ankleL,j.ankleR].map((ank,i)=><g key={i} transform={`translate(${ank.x} ${ank.y+a.sole}) scale(${(front?(!i?-1:1):fx)*s} ${s})`}>
      <path d="M-17 0 L-14 -26 L9 -24 L14 -13 Q32 -11 31 0Z" fill={ink}/>
      <path d="M-10 -3H29 M12 -14 L24 -11" stroke={rim} strokeWidth="2.5" opacity=".83"/>
    </g>)}
    {segment(h,j.elbowL,12*s,false)}{segment(j.elbowL,j.wristL,10*s,false)}
    <g transform={`translate(${b.x} ${b.y}) rotate(${pose.torsoAngle}) scale(${fx*s} ${s})`}>
      <path d={`M-26 -90 Q-33 -65 -22 -34 L${-36+coatWave} 20 L-10 10 L-19 24 L24 13 L20 -34 L28 -90 Q0 -110 -26 -90Z`} fill={ink} stroke={rim} strokeWidth="2.6"/>
      <path d="M-23 -87 L-2 -66 L18 -90 L23 -69 L11 -42 L17 4 L-16 -4 L-12 -39Z" fill={style.accentColor}/>
      <path d="M-23 -83 L-7 -51 L11 -33 L-1 -42 L-2 -3 L-24 -8 L-19 -54Z" fill="#0a1125" opacity=".84"/>
      <path d="M-21 -87 L3 -56 L-8 -81 M0 -57 L19 -89 L12 -64" fill={rim} opacity=".72"/>
      <path d="M-23 -14L20 -9L21 0L-24 -5Z" fill={ink}/>
      <path d="M-18 -77L-12 -58L-5 -54" fill="none" stroke={rim} strokeWidth="2"/>
      {a.role==='courtJudge'&&<>
        <path d="M-34 -94L34 -94L42 18L-42 18Z" fill="#070812" stroke="#f8fafc" strokeWidth="2.4"/>
        <path d="M-12 -92L0 -62L12 -92Z" fill="#f8fafc"/>
      </>}
    </g>
    {father&&<g transform={`translate(${h.x} ${h.y}) rotate(${pose.torsoAngle*.5}) scale(${fx*s} ${s})`}>
      <path d={`M-14 -6 Q-57 ${-12+coatWave} -83 ${-3-coatWave} L-68 0 L-86 ${10-coatWave} Q-63 ${12+coatWave} -17 9 Z`} fill="#9f0e30" stroke="#ff5467" strokeWidth="1.6"/>
      <path d="M-24 -13 L20 -11 L24 2 L6 14 L-27 2Z" fill="#ff244a" stroke={ink} strokeWidth="3"/>
      <path d="M-24 -3L12 7L21 0" stroke="#810d28" strokeWidth="4" fill="none"/>
    </g>}
    <g transform={`translate(${head.x} ${head.y}) rotate(${pose.torsoAngle*.65+(a.headTilt??0)}) scale(${fx*s} ${s})`}>
      <circle r="33" fill={ink} stroke={rim} strokeWidth="2.2"/>
      <path d="M-27 -11 Q-7 -29 28 -16 L32 6 L17 29 L6 33 L-16 28Z" fill={style.accentColor}/>
      <path d="M-28 -7L-12 -15L7 -11L-1 2L23 -5L30 7L15 23L18 15L3 22L-15 18Z" fill="#060b1b" opacity=".9"/>
      {father?<path d="M-28 12L-43 -4L-34 -5L-43 -27L-21 -22L-30 -42L-8 -36L-2 -48L8 -38L28 -43L24 -32L42 -31L31 -18L37 -13L15 -10L6 -2L5 -13L-17 -5L-18 8Z" fill={ink} stroke={rim} strokeWidth="2" strokeLinejoin="round"/>:
        <path d="M-33 14Q-45 -44 3 -43Q38 -37 36 7L24 -6L-4 -15L-27 1L-24 26Z" fill="#101328" stroke={rim} strokeWidth="2.5"/>}
      <path d={side*fx===1?'M27 -12L31 5L19 24L8 29':'M-30 -8L-28 12L-17 25'} stroke={rim} strokeWidth="3.5" fill="none"/>
      <g transform={`translate(${front?0:6} 4)`}>
        {bowed?<path d="M-17 0Q-9 6 -3 1 M4 1 Q11 7 18 0" stroke="#e4fbff" strokeWidth="3" fill="none"/>:
          expression==='shocked'?<><ellipse cx="-10" rx="5" ry="8" fill="white"/><ellipse cx="10" rx="5" ry="8" fill="white"/><circle cx="-8" r="2.6"/><circle cx="12" r="2.6"/></>:
          <path d="M-20 -6L-3 0L-8 4L-16 2Z M3 0L20 -6L16 2L8 4Z" fill={rage?'#fff2bf':'white'} stroke={rage?'#ff7781':rim} strokeWidth="1.5"/>}
        {bowed&&father&&<path d="M11 5L12 16L10 20" stroke="#c3f9ff" strokeWidth="2.5" fill="none"/>}
      </g>
      {a.role==='cop'&&<g>
        <path d="M-32 -16L-26 -42L24 -44L32 -16Z" fill="#0f2744" stroke="#93c5fd" strokeWidth="2"/>
        <path d="M-8 -16H42L36 -7H-8Z" fill="#020617" stroke="#64748b" strokeWidth="1.6"/>
        <circle cx="4" cy="-29" r="5" fill="#e2e8f0"/>
      </g>}
      {a.role==='bailiff'&&<g>
        <path d="M-30 -16L-24 -38L22 -38L28 -16Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2"/>
        <path d="M-6 -16H36L31 -9H-6Z" fill="#020617"/>
      </g>}
      {a.role==='thug'&&<g>
        <path d="M-33 -12Q-28 -44 4 -42Q32 -40 31 -12Z" fill="#334155" stroke="#cbd5e1" strokeWidth="2"/>
        <path d="M-33 -14H31V-6H-33Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5"/>
      </g>}
      {a.role==='broker'&&<g>
        <rect x="-18" y="-3" width="15" height="9" rx="2" fill="none" stroke="#fde68a" strokeWidth="2"/>
        <rect x="3" y="-3" width="15" height="9" rx="2" fill="none" stroke="#fde68a" strokeWidth="2"/>
        <path d="M-3 1H3" stroke="#fde68a" strokeWidth="2"/>
      </g>}
      {a.role==='boss'&&<g>
        <path d="M-32 -16L-18 -48L10 -44L32 -22L18 -14Z" fill="#090714" stroke="#a5b4fc" strokeWidth="2"/>
        <path d="M8 -10L16 14" stroke="#ef4444" strokeWidth="2.2" opacity=".8"/>
      </g>}
      {a.role==='courtJudge'&&<g>
        <path d="M-34 -14Q-36 -46 -4 -44Q0 -38 4 -44Q36 -46 34 -14L26 -16Q16 -28 0 -24Q-16 -28 -26 -16Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2"/>
        {[-1,1].map(sg=><g key={sg} transform={`scale(${sg} 1)`}>
          <rect x="23" y="-18" width="13" height="9" rx="4.5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.8"/>
          <rect x="24" y="-9" width="13" height="9" rx="4.5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.8"/>
          <rect x="23" y="0" width="12" height="9" rx="4.5" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.8"/>
        </g>)}
        <path d="M-18 -5L-4 -1 M4 -1L18 -5" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round"/>
      </g>}
    </g>
    {(a.cover>0||a.id==='haunted'||a.id==='accused')&&<g>
      {segment(h,j.elbowL,12*s,false)}{segment(j.elbowL,j.wristL,11*s,true)}
    </g>}
    <path d={`M${h.x} ${h.y}L${j.elbowR.x} ${j.elbowR.y}L${j.wristR.x} ${j.wristR.y}`}
      fill="none" stroke={ink} strokeWidth={26*s} strokeLinejoin="round" strokeLinecap="round"/>
    {segment(h,j.elbowR,12*s,true)}{segment(j.elbowR,j.wristR,11*s,true)}
    {[j.wristL,j.wristR].map((w,i)=><g key={i} transform={`translate(${w.x} ${w.y}) scale(${(i?1:-1)*s} ${s})`}>
      {((a.id==='wrath'&&i===1&&f>=520&&f<638)||(a.id==='runner1'&&f>=506&&f<592))?
        <g transform={`rotate(${a.id==='wrath'?-8:16})`} stroke={rim} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M-9 8L-15 -6L-21 -14Q-24 -22 -17 -20L-10 -14L-13 -32Q-11 -39 -7 -33L-4 -19L-4 -39Q0 -44 3 -38L4 -20L8 -36Q13 -39 14 -32L11 -17L17 -28Q24 -29 22 -23L16 -6L8 9Z" fill="#120e20"/>
          <path d="M-7 -10L4 -6L8 -11M1 -5L0 2" fill="none"/>
        </g>:i===1&&a.id==='father'&&f<90?<g transform={`rotate(${-13+6*Math.sin(f*.1)})`}>
        <path d="M-12 -8Q0 -15 10 -7L20 5L21 14L16 15L12 7L12 17L7 18L3 8L2 16L-3 15L-11 7Z" stroke={rim} strokeWidth="2.5" fill={style.accentColor} strokeLinejoin="round"/>
      </g>:<>
        <path d="M-12 -5L-2 -15L11 -11L14 4L7 13L-9 10Z" fill={a.cover>.4?'#11182b':style.accentColor} stroke={rim} strokeWidth="2.5"/>
        <path d="M2 -11L7 -2 M-4 -11L1 -2" fill="none" stroke={ink} strokeWidth="2.4"/>
      </>}
      {a.reach>.4&&<path d="M-17 -16 Q6 -35 12 -21 M-14 15Q9 26 14 12" stroke="#fffac9" strokeWidth="7" fill="none"/>}
    </g>)}
  </g>;
};

export const Dial:React.FC<{x:number;y:number;r:number;f:number;violet?:boolean}>=({x,y,r,f,violet})=>{
  const edge=violet?'#d492ff':'#ff4055';
  return <g transform={`translate(${x} ${y}) scale(${r/100})`} fill="none">
    <circle r="98" stroke={edge} strokeWidth="9" opacity=".22"/>
    <circle r="99" stroke={edge} strokeWidth="2.7" strokeDasharray="163 4 66 7 140 3" transform={`rotate(${f*.53})`}/>
    <circle r="91" stroke="#fff0ad" strokeWidth=".9"/><circle r="75" stroke={edge} strokeWidth="1.2"/>
    {Array.from({length:60},(_,i)=><path key={i} transform={`rotate(${i*6})`} d={i%5?'M0 -89V-85':'M-2 -89L0 -76L2 -89Z'} stroke="#ffdb77" strokeWidth={i%5?1:1.8}/>)}
    <path d="M-51 -88L-48 -71L-28 -60L-33 -50L-15 -31 M98 22L84 14L74 24L44 13 L62 10 M-83 56L-61 48L-50 31L-38 34" stroke={edge} strokeWidth="2.4"/>
    <path d="M-3 14L0 -74L3 14Z" transform={`rotate(${f*1.8})`} fill="#fff9d1"/>
    <path d="M-4 8L0 -49L4 8Z" transform={`rotate(${105+f*.15})`} fill="#ffbd4a"/>
    <circle r="6" fill={ink} stroke="#fff0a8" strokeWidth="2"/>
  </g>;
};

// The Witness has its own shoulders and wrists. A sweep ends at the moving
// runner's position, so it crosses the silhouette rather than the scenery.
export const Witness:React.FC<{x:number;y:number;s:number;f:number;alpha:number;target?:Point2D;sweep?:number}>=({x,y,s,f,alpha,target,sweep=0})=>{
  if(alpha<=0)return null;
  return <g opacity={alpha} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-43 313 Q-22 213 -73 134L-123 78L-56 95L-84 56L-22 76L25 70L86 48L59 88L112 69L70 134Q14 214 44 316L6 284Z" fill="#090514" stroke="#ff294e" strokeWidth="3"/>
    {[-1,1].map(sign=>{
      const pull=sign===1?sweep:0;
      const ex=mix(151+9*Math.cos(f*.11),target?(target.x-x)/s:170,pull);
      const ey=mix(176+18*Math.sin(f*.09+sign),target?(target.y-y)/s:165,pull);
      return <g key={sign} transform={`scale(${sign} 1)`} fill="#090512" stroke="#ff3857" strokeWidth="2.5" strokeLinejoin="round">
        <path d={`M42 98 Q${ex*.92} 4 ${ex+15} ${ey} L${ex-10} ${ey+6} Q${ex*.77} 70 57 142 L65 109Z`}/>
        <path d={`M55 96 Q${ex*.87} 39 ${ex+7} ${ey-10} L${ex*.82} 88Z`} fill="#7e0a2e" stroke="none"/>
        <g transform={`translate(${ex} ${ey}) rotate(${-15+pull*8})`}>
          <path d="M-13 -8L-39 12L-38 42L-27 24L-19 46L-30 77L-6 51L-1 20L4 55L-8 84L16 55L19 17L27 42L21 70L40 43L32 11L12 -12Z"/>
        </g>
      </g>;
    })}
    <path d="M-39 10 L-63 -62 L-21 -28 L-5 -41 L16 -27 L62 -65 L40 9 L24 45 L1 63 L-26 42Z" fill="#070412" stroke="#ff3151" strokeWidth="3"/>
    <path d="M-35 1L-8 13L-18 19L-28 15Z M35 1L8 13L18 19L28 15Z" fill="white" stroke="#ffadc2" strokeWidth="2.7"/>
    <path d="M-54 63L-29 82L-2 154L24 85L56 59L26 122L-3 198L-36 113Z" fill="#5a092a"/>
  </g>;
};
