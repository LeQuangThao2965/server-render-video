import React from 'react';
import {CinematicAtmosphereOverlay, CinematicLightingBackdrop} from '../../lib/gauntlet';
import {Dial, Figure, Ribbon, Witness} from './Cast';
import {ease,evalAct1Scene,mix,palette,set,street} from './choreography';
import {OpeningType} from './Titles';

export const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const {sin,cos}=Math;
export const Glow:React.FC<{id:string;color:string}>=({id,color})=>
  <radialGradient id={id}><stop stopColor={color}/><stop offset=".36" stopColor={color} stopOpacity=".46"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient>;

export const Lamp:React.FC<{x:number;y:number;post:number;base:number;id:string;color:string;alpha:number}>=({x,y,post,base,id,color,alpha})=>
  <g>
    <defs><Glow id={id} color={color}/></defs>
    <path d={`M${post} ${base}V${y+27}Q${post} ${y-72} ${x} ${y-10}`} stroke="#020818" strokeWidth="15" fill="none"/>
    <path d={`M${post+6} ${base}V${y+27}Q${post+6} ${y-66} ${x} ${y-10}`} stroke={color} opacity=".57" strokeWidth="2.7" fill="none"/>
    <rect x={post-14} y={base-104} width="28" height="104" fill="#040916"/>
    <path d={`M${x-46} ${y}q36 -49 96 0Z`} fill="#07091a"/>
    <g opacity={alpha}>
      <path d={`M${x-36} ${y}H${x+36}L${x+367} ${base+90}H${x-251}Z`} fill={color} opacity=".12"/>
      <ellipse cx={x} cy={y} rx="218" ry="167" fill={`url(#${id})`} opacity=".75"/>
      <ellipse cx={x} cy={y} rx="121" ry="12" fill={`url(#${id})`}/>
      <ellipse cx={x} cy={y} rx="35" ry="7.5" fill="white"/>
    </g>
  </g>;

const Street:React.FC<{state:ReturnType<typeof evalAct1Scene>}>=({state})=>{
  const {f,shadow,lamp,mood}=state;
  const [vx,vy]=street.vanishing;
  const tint=mood==='cold-rain'?palette.lamp:'#ff3a57';
  const [lx,ly]=street.lamp;
  const dusk=mood!=='cold-rain';
  return <>
    <defs>
      <Glow id="nightAir" color={dusk?'#fa113d':palette.mist}/>
      <Glow id="roadGlare" color={tint}/>
      <Glow id="ribbonGlare" color={palette.ribbon}/>
      <linearGradient id="wetRoad" x2="0" y2="1"><stop stopColor={dusk?'#640e29':palette.road}/><stop offset="1" stopColor="#040817"/></linearGradient>
    </defs>
    <ellipse cx="525" cy="902" rx="774" ry="818" fill="url(#nightAir)"/>
    <ellipse cx={vx} cy={vy} rx="500" ry="401" fill="url(#roadGlare)" opacity=".66"/>
    {[-1,1].map(sign=><g key={sign}>
      {seq(9).map(i=>{
        const u=.82**i,x=vx+sign*787*u,w=175*u,y=vy-544*u;
        return <g key={i}>
          <path d={`M${x} ${vy+70*u}V${y}l${-sign*w} ${115*u}V${vy+52*u}Z`} fill={i%2?'#0c142a':'#060e20'}/>
          <path d={`M${x} ${y}l${-sign*w} ${115*u}v${24*u}l${sign*w} ${-115*u}Z`} fill={tint} opacity=".18"/>
          {seq(6).map(k=><rect key={k} x={x-sign*(45+k%2*78)*u} y={y+(126+Math.floor(k/2)*99+k%2*46)*u} width={34*u} height={49*u} fill={k%3===1?palette.secondary:tint} opacity={(i*3+k*5)%7===1?.8:.14}/>)}
          <path d={`M${x} ${vy-104*u}l${-sign*w} ${28*u}`} stroke={tint} strokeWidth={6*u} opacity=".48"/>
        </g>;
      })}
      {seq(8).map(i=>{
        const u=.74**i,x=vx+sign*521*u,y=vy-u*319;
        return <g key={i} opacity={.88-shadow*.41}>
          <path d={`M${x+sign*55*u} ${vy+45*u} V${y+24*u}Q${x+sign*55*u} ${y-15*u} ${x} ${y}`} fill="none" stroke="#050c1c" strokeWidth={6*u}/>
          <circle cx={x} cy={y} r={84*u} fill="url(#roadGlare)"/>
          <circle cx={x} cy={y} r={8*u} fill="white"/>
        </g>;
      })}
    </g>)}
    {[0,1,2].map(i=><path key={i} d={`M-20 ${288+i*118}Q480 ${760+i*39} 1100 ${331+i*54}`} fill="none" stroke="#050a19" strokeWidth={3+i} opacity=".82"/>)}
    <path d={`M0 ${vy+80}L${vx} ${vy} L1080 ${vy+75}V1920H0Z`} fill="url(#wetRoad)"/>
    <ellipse cx="531" cy="1350" rx="730" ry="318" fill="url(#roadGlare)" opacity=".65"/>
    {[0,1].map(i=><path key={i} d={`M${vx+18} ${vy+7} L${1048+i*56} 1920 h29Z`} fill={tint} opacity=".19"/>)}
    {[144,253,570,696,905].map((x,i)=><g key={i} opacity={.38+sin(f*.08+i)*.08}>
      <ellipse cx={x} cy="1370" rx={94-i*6} ry="403" fill="url(#roadGlare)"/>
      {seq(26).map(n=>{
        const y=1147+n*21;
        return <rect key={n} x={x-20+21*sin(n*63+i+f*.035)} y={y} width={54+33*cos(n*43+i)} height={2+n%3*1.1} fill={tint} opacity={.36*(1-n/28)}/>;
      })}
    </g>)}
    <Lamp id="act1Lamp" x={lx} y={ly} post={street.lampPostX} base={1228} color={palette.lamp} alpha={lamp}/>
    {seq(50).map(i=>{
      const a=(i*27+f)%43/43;
      return <ellipse key={i} cx={i*223%1080} cy={1190+i*349%681} rx={a*41} ry={a*7} stroke={tint} strokeWidth={1.7} fill="none" opacity={(1-a)*.42}/>;
    })}
  </>;
};

export const Opening:React.FC<{frame:number}>=({frame})=>{
  const state=evalAct1Scene(frame);
  const {f,father,mood,rise,shadow,flash,rewind,rainTime,rainDirection}=state;
  const g=set.streetGround;
  const insert=f>=32&&f<68;
  const zoom=insert?2.41+.38*ease(f,32,68):f<32?1+.13*ease(f,0,32):1+.21*(1-ease(f,68,107));
  const center=500+17*sin(f*.079);
  const screenY=mix(815,603,shadow);
  return <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{display:'block',background:palette.night}}>
    <g transform={`translate(540 1330) scale(${zoom}) translate(${-540-(insert?161:0)} -1330)`}>
      <CinematicLightingBackdrop idPrefix="act1" width={1080} height={1920} groundY={g} mood={mood} frame={f} silhouetteCity={false} lightAngle={mood==='cold-rain'?'top-left':'eclipse-center'}/>
      <Street state={state}/>
      <ellipse cx="446" cy={g} rx="377" ry="54" fill="#040514" opacity=".85"/>
      <g transform={`translate(413 ${g+14}) scale(1 .21) rotate(${-f*.65})`} opacity={.34+.25*cos(f*Math.PI/15)}>
        {seq(24).map(i=><path key={i} d="M0 -256V-296" transform={`rotate(${i*15})`} stroke="#ffe786" strokeWidth={i%2?5:10}/>)}
      </g>
      <g opacity={shadow}>
        <Dial x={center} y={screenY} r={280+6*sin(f*.23)} f={f}/>
        <Witness x={center} y={screenY+36} s={2.26} f={f} alpha={1}/>
        {seq(18).map(i=><path key={i} transform={`translate(540 910) rotate(${i*20+f*.45})`} d="M-4 -456L0 -940L7 -464Z" fill="#ff2840" opacity={.12+.08*sin(f*.31+i)}/>)}
      </g>
      <g opacity=".16" transform={`translate(0 ${g*1.57}) scale(1 -.57)`}><Figure a={father} f={f}/></g>
      <Figure a={father} f={f}/>
      <ellipse cx="780" cy={g+12} rx="159" ry="47" fill="url(#ribbonGlare)" opacity=".65"/>
      <Ribbon x={set.ribbon[0]} y={set.ribbon[1]} scale={1.43} f={f}/>
      <g opacity={.32+.18*rise}>{seq(137).map(i=>{
        const x=(i*733)%1120,y=((i*431+f*(19+i%7*5))%2020)-40;
        return <path key={i} d={`M${x} ${y}l-7 ${29+i%4*14}`} stroke={i%3?palette.lamp:'#fff'} strokeWidth={1+i%3*.5}/>;
      })}</g>
    </g>
    <CinematicAtmosphereOverlay idPrefix="rain" width={1080} height={1920} frame={rainTime} mood={mood} rain rainDirection={rainDirection} particles={shadow>.5?'embers':'none'} rewindIntensity={rewind}/>
    {flash>0&&<g opacity={flash}><rect width="1080" height="1920" fill={flash===1?'#ffeedc':'#ff1643'} opacity=".73"/>
      {seq(36).map(i=><path key={i} transform={`translate(525 865) rotate(${10*i})`} d={`M-22 -1170L0 ${-185-i%5*56}L46 -1170Z`} fill="#060717"/>)}
      <Witness x={center} y={screenY+36} s={2.26} f={f} alpha={1}/><Figure a={father} f={f}/></g>}
    <g opacity={frame<900?1:ease(frame,1031,1038)}><OpeningType f={f}/></g>
  </svg>;
};
