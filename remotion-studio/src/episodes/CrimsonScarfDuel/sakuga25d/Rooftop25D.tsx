import React from 'react';
import { random } from 'remotion';
import { FLOOR_Y, type CameraShot25D } from './rig25dTypes';

const sequence = (n: number) => Array.from({length: n}, (_, i) => i);
const rand = (n: number) => random('roof-' + n);

// Shared definitions live outside the two clipped copies of the skyline.
export const NightPaint = () => <defs>
  <linearGradient id="night" x2="0" y2="1">
    <stop stopColor="#080f20" />
    <stop offset=".35" stopColor="#253951" />
    <stop offset=".65" stopColor="#738294" />
    <stop offset="1" stopColor="#e08686" />
  </linearGradient>
  <radialGradient id="moon-fire" cx=".36" cy=".29" r=".75">
    <stop stopColor="#ffceac" /><stop offset=".57" stopColor="#ff7065" />
    <stop offset=".92" stopColor="#e92d4c" /><stop offset="1" stopColor="#ff8371" />
  </radialGradient>
  <radialGradient id="afterglow">
    <stop stopColor="#ff3849" stopOpacity=".92" />
    <stop offset=".54" stopColor="#ff3346" stopOpacity=".46" />
    <stop offset="1" stopColor="#ff364b" stopOpacity="0" />
  </radialGradient>
  <linearGradient id="mist" x2="0" y2="1">
    <stop stopColor="#c9ddee" stopOpacity="0" /><stop offset=".6" stopColor="#9db6cb" stopOpacity=".48" />
    <stop offset="1" stopColor="#546b82" stopOpacity=".67" />
  </linearGradient>
  <linearGradient id="deck" x2="0" y2="1">
    <stop stopColor="#354659" /><stop offset=".075" stopColor="#5a6a80" />
    <stop offset=".21" stopColor="#253146" /><stop offset=".56" stopColor="#101728" />
    <stop offset="1" stopColor="#090c18" />
  </linearGradient>
  <linearGradient id="wet-fade" x2="0" y2="1">
    <stop stopColor="white" stopOpacity=".52" /><stop offset=".74" stopColor="white" stopOpacity=".13" />
    <stop offset="1" stopColor="white" stopOpacity="0" />
  </linearGradient>
  <mask id="mirror" maskUnits="userSpaceOnUse" x="-500" y={FLOOR_Y} width="2200" height="260">
    <rect x="-500" y={FLOOR_Y} width="2200" height="260" fill="url(#wet-fade)" />
    {sequence(48).map(i => <rect key={i} x={rand(i)*900} y={FLOOR_Y+rand(i+90)*250}
      width={44+rand(i+320)*150} height={1+rand(i+123)*3} fill="#111" />)}
  </mask>
  <radialGradient id="ink-vignette" r=".69">
    <stop offset=".47" stopColor="#040817" stopOpacity="0" />
    <stop offset="1" stopColor="#030612" stopOpacity=".79" />
  </radialGradient>
  <pattern id="room-lights" width="63" height="77" patternUnits="userSpaceOnUse">
    <path d="M3 2h10 M25 2h4 M13 15h6 M18 28h19 M42 54h12 M7 41h11 M22 41h5 M48 67h11 M0 67h4"
      stroke="#afdffa" strokeWidth="3.8" opacity=".43" />
    <path d="M23 15h6 M53 2h6 M39 41h17 M7 67h10" stroke="#ffa182" strokeWidth="3" opacity=".62" />
  </pattern>
</defs>;

const Moon = () => <g>
  <circle r={500} fill="url(#afterglow)" />
  <circle r={237} fill="url(#moon-fire)" stroke="#ffb394" strokeWidth="4" />
  <g fill="#ad143f" opacity=".2">
    <path d="M-190 -90l30 -27 32 -2 7 -23 37 -5 27 18 -2 31 30 34 -33 20 -8 35 -34 17 -31 -38 -42 -6Z
      M11 -166l46 -19 21 8 22 -11 37 24 9 41 26 17 -3 33 -46 16 -19 32 -30 -5 -28 -38 -31 14 -22 -27 35 -36Z
      M-67 73l19 -24 44 9 19 24 46 -12 6 -36 60 9 17 43 -27 32 6 30 -43 34 -47 -18 -26 23 -28 -19 12 -39 -36 -20Z" />
  </g>
  {sequence(102).map(i => {
    const a = i * 2.4;
    const r = 216 * Math.sqrt(rand(354+i));
    return <ellipse key={i} cx={r*Math.cos(a)} cy={r*Math.sin(a)} rx={2 + rand(i+42)*15}
      ry={1+rand(i+54)*12} fill={i%3 ? '#c71d42' : '#fffad7'} opacity={.04+rand(i+321)*.14} />;
  })}
  <path d="M-73 140l-105 -37 98 27 -16 -29 28 27 22 -42 -9 45 71 -24 -68 35 31 30 -43 -23 -15 56 4 -56 -44 15Z"
    fill="#ffddad" opacity=".35" />
</g>;

function skyline(layer: number) {
  return sequence(23).map(i => {
    const n = 70*layer+i;
    const x = (i-11)*88 + (layer-1)*30;
    const w = 57+rand(n+25)*71;
    const h = 75+rand(n+61)*245 + (Math.abs(x)>395 ? 94 : 0);
    return <g key={i} transform={`translate(${x} ${-h})`}>
      <path d={`M0 550 V0 H${w*.17} V-15 H${w*.68} V0 H${w} V550Z`} />
      <rect x={w*.73} width={w*.27} height={h} fill="#070e20" opacity=".45" />
      <rect x={6} y={9} width={w*.62} height={h-9} fill="url(#room-lights)" opacity={rand(n+106)*.68+.21} />
      {i%3!==0 && <g>
        <path d="M20 -12 V-48 H23 V-12 M29 -12 V-30 H31 V-12" />
        <circle cx={21} cy={-50} r={2.8} fill="#ff4b57" />
      </g>}
    </g>;
  });
}

const farCity = skyline(0), nearCity = skyline(1);
export const Skyline25D: React.FC<{frame: number; shot: CameraShot25D}> = ({frame, shot}) => {
  const pan = 540 - shot.focusX;
  const depth = shot.zoom - 1.35;
  const tilt = shot.dutchDeg;
  const drift = (frame/540)*190;
  return <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1920" fill="url(#night)" />
    <g transform={`translate(540 960) rotate(${tilt*.55})`}>
      <g transform={`translate(${pan*.72-38} ${-486 + depth*43}) scale(${1+depth*.29})`}>
        <Moon />
      </g>
      {/* Long torn bands of cloud travel more slowly than the rain. */}
      {sequence(12).map(i => {
        const dir = i%2 ? 1 : -1;
        const x = dir * (505 + rand(i+31)*320) + (drift-90)*(.28+rand(i)*.5);
        return <g key={i} transform={`translate(${x} ${-878+i*73}) scale(${dir*(.63+rand(i+402)*.68)} 1) skewY(-5)`}>
          <path d="M-591 0 L-277 -25 L-340 -28 L-122 -45 L-87 -65 L382 -75 L394 16 L-201 14 L-84 -2 L-373 6 L-242 -4Z"
            fill="#101d32" opacity={.24+rand(i+63)*.44} />
          <path d="M-552 19 L-77 3 L99 11 L-312 18 L-282 13Z" fill="#d3d6e4" opacity=".17" />
        </g>;
      })}
      <g transform={`translate(${pan*.57} ${126+depth*48}) scale(${1+.09*depth})`} fill="#3e5069">{farCity}</g>
      <rect x="-850" y="-200" width="1700" height="600" fill="url(#mist)" />
      <g transform={`translate(${pan*1.05} ${346+depth*34}) scale(${1+.16*depth})`} fill="#172438">{nearCity}</g>
      <rect x="-850" y="-10" width="1700" height="615" fill="url(#mist)" />
    </g>
  </svg>;
};

export const Roof25D: React.FC<{frame: number}> = ({frame}) => (
  <g transform={`translate(0 ${FLOOR_Y})`}>
    <path d="M-510 -44 H1590 V0 H-510Z" fill="#101b2b" />
    <path d="M-510 -43 H1590 M-510 -35 H1590" stroke="#778699" strokeWidth="2" />
    {sequence(15).map(i => <path key={i} d={`M${i*106-170} -41 v40 h5 v-40Z`} fill="#354155" />)}
    <rect x="-510" y="-5" width="2110" height="690" fill="url(#deck)" />
    <ellipse cx="510" cy="128" rx="201" ry="324" fill="url(#afterglow)" opacity=".43" />
    <path d="M-500 -5 H1600" stroke="#c7e5fa" strokeWidth="2" />
    <g stroke="#0c1425" strokeWidth="2.3" opacity=".83">
      {sequence(13).map(i => <path key={i} d={`M${540+(i-6)*105} -5 L${540+(i-6)*650} 684`} />)}
      {[25,67,132,232,396,634].map(y => <path key={y} d={`M-500 ${y}H1600`} />)}
    </g>
    {sequence(100).map(i => {
      const x = rand(i+700)*1140;
      const y = 3 + rand(i+900)**2 * 460;
      const w = 8 + rand(i+460)*104;
      return <path key={i} d={`M${x} ${y} l${w} -1 l${-w*.62} 2 l${w*.26} 1Z`}
        fill={x>396 && x<610 ? '#ff9583' : '#a5ceec'} opacity={.1 + rand(i+120)*.42} />;
    })}
    {sequence(38).map(i=>{
      const t = ((frame+Math.floor(rand(i+106)*30))%30)/30;
      return <ellipse key={i} cx={rand(i+59)*1110} cy={9+rand(i+175)*420} rx={2+t*34} ry={1+t*4}
        stroke="#daefff" fill="none" opacity={.48*(1-t)} strokeWidth={1.25-t*.6} />;
    })}
  </g>
);
