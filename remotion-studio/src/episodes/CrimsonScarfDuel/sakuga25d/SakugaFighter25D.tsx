import React from 'react';
import { BREAK_FRAME, HERO_KEYFRAMES_25D } from './choreography25d';
import { evaluateRig25D, getBladeSegment25D, getSolvedLimbs25D, type TwoBoneIK2D } from './rig25dMath';
import { FLOOR_Y, type FighterPalette25D, type FighterPose25D } from './rig25dTypes';

export interface SakugaFighter25DProps {
  pose: FighterPose25D;
  palette: FighterPalette25D;
  frame: number;
  hasScarf?: boolean;
  showRigJoints?: boolean;
  opacity?: number;
}

const ink = '#060914';
const deg = 180 / Math.PI;
type Point = {x: number; y: number};

// Cut the highlight out of each muscle, keeping the far side in a darker value group.
function limb(start: Point, ik: TwoBoneIK2D, isLeg: boolean, rear: boolean, palette: FighterPalette25D) {
  const mid = {x: ik.jointX, y: ik.jointY};
  const end = {x: ik.endX, y: ik.endY};
  const lit = rear ? palette.bodyHighlight : palette.scarfColor ? '#504050' : '#34526a';
  const glint = palette.scarfColor ? '#ffac9f' : '#99eaff';
  const segment = (a: Point, b: Point, w: number, lower: boolean) => {
    const angle = Math.atan2(b.y - a.y, b.x - a.x) * deg;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    return (
      <g transform={`translate(${a.x} ${a.y}) rotate(${angle}) scale(${length / 60} ${w / 10})`}>
        <path d="M-6 -4 Q-2 -11 11 -10 C22 -13 31 -8 43 -7 L60 -6 Q68 0 60 7 L40 7 C25 8 20 13 6 10 Q-9 9 -6 -4Z"
          fill={palette.bodyFill} stroke={ink} strokeWidth={2.4} />
        <path d={lower ? 'M0 -5 L12 -9 Q25 -11 38 -6 L57 -4 L43 -1 L22 3 L9 2Z'
          : 'M-3 -4 Q8 -12 24 -9 L45 -5 L52 -2 L30 -2 L19 4 L6 4Z'} fill={lit} />
        <path d="M2 -6 Q14 -12 28 -8 L46 -5 L20 -6 L8 -2Z" fill={glint} opacity={rear ? 0.21 : 0.49} />
        <path d="M-4 -4 Q3 -11 18 -10 L36 -8 L13 -9 L4 -6Z" fill={palette.rimColor} />
        {lower && <>
          <path d="M12 -9 L20 1 L17 10 L23 7 L28 -1Z M46 -6 L51 0 L47 7 L53 7 L57 0 L52 -6Z" fill={ink} />
          <path d="M17 -8 L24 0 L22 4 L26 -1Z" fill={palette.rimColor} opacity={rear ? 0.45 : 0.85} />
        </>}
      </g>
    );
  };
  return <g>
    {segment(start, mid, isLeg ? 14 : 10.8, false)}
    {segment(mid, end, isLeg ? 10.4 : 8.4, true)}
    <g transform={`translate(${mid.x} ${mid.y})`}>
      <path d="M-8 -5 L1 -9 L9 -4 L7 6 L0 9 L-6 6Z" fill={palette.bodyHighlight} stroke={ink} strokeWidth={1.5} />
      <path d="M-6 -5 L1 -8 L8 -4 L3 -3 L-1 3Z" fill={lit} />
      <path d="M0 -8 L9 -4 L7 2 L6 -3Z" fill={palette.rimColor} />
    </g>
    {isLeg ? <g transform={`translate(${end.x} ${end.y})`}>
      <path d="M-8 -8 L4 -9 L10 0 L20 4 L22 8 L19 9 L-9 9 L-10 3Z" fill={ink} />
      <path d="M-6 -6 L2 -8 L8 1 L17 4 L5 4 L-3 1Z" fill={lit} />
      <path d="M-7 7 L21 7 L17 9 L-8 9Z" fill={palette.rimColor} opacity={0.65} />
    </g> : rear && <g transform={`translate(${end.x} ${end.y})`}>
      <path d="M-8 -3 L-2 -10 L7 -7 L10 1 L5 8 L-5 7Z" fill={palette.bodyHighlight} stroke={ink} strokeWidth={2} />
      <path d="M-2 -8 L6 -6 L8 -2 L0 -4Z" fill={lit} />
    </g>}
  </g>;
}

// Two cloth tails share a knot at the rotated neck, but not the torso's angle.
// Each strip samples a delayed wave along its length. The hem and fold follow the same curve.
function scarf(p: FighterPose25D, frame: number) {
  const tilt = p.torsoLean / deg;
  const tails = [0, 1].map(k => {
    const point = (i: number, edge: number) => {
      const u = i / 16;
      const wave = Math.sin(frame * 0.32 - u * 7.6 + k * 1.2);
      const x = -u * (82 + p.scarfWind * 39 - k * 29);
      const y = u * (k ? 32 : -20) + u * wave * 19 + Math.sin(u * 13 - frame * 0.19) * u * 4;
      const width = (10 - k * 3) * (1 - 0.56 * u) * (1 + 0.22 * wave);
      return `${x} ${y + edge * width}`;
    };
    const strip = (a: number, b: number) => 'M' +
      Array.from({length: 17}, (_, i) => point(i, a)).join(' L') + ' L' + point(14.7, (a + b) / 2) +
      ' L' + Array.from({length: 17}, (_, i) => point(16 - i, b)).join(' L') + 'Z';
    return <g key={k}>
      <path d={strip(-1, 1)} fill={k ? '#a71136' : '#f12142'} stroke="#480c23" strokeWidth={1.6} />
      <path d={strip(0.29, 1)} fill="#710d2c" />
      <path d={strip(-1, -0.77)} fill="#ff9375" />
    </g>;
  });
  return <g transform={`translate(${Math.sin(tilt) * 92 - 10} ${-Math.cos(tilt) * 92})`}>{tails}</g>;
}

export const SakugaFighter25D: React.FC<SakugaFighter25DProps> = ({
  pose: p, palette, frame, hasScarf = false, showRigJoints = false, opacity = 1,
}) => {
  const {bodyFill, bodyHighlight, rimColor, eyeColor, bladeCore, bladeGlow} = palette;
  const {lLeg, rLeg, lShoulder, rShoulder, lArm, rArm} = getSolvedLimbs25D(p);
  const blade = getBladeSegment25D(p);
  const angle = Math.atan2(blade.tipY - blade.hiltY, blade.tipX - blade.hiltX) * deg;
  const len = Math.hypot(blade.tipX - blade.hiltX, blade.tipY - blade.hiltY);
  const broken = blade.length === 68;
  const highlight = hasScarf ? '#644d5c' : '#436377';
  const light = hasScarf ? '#ff978e' : '#94faff';
  const id = hasScarf ? 'crimson' : 'ice';
  const line = (joint: TwoBoneIK2D) => <g>
    <circle cx={joint.jointX} cy={joint.jointY} r={4.5} fill="#ffbd23" />
    <circle cx={joint.endX} cy={joint.endY} r={3.6} fill="#53fff9" />
  </g>;

  return <g opacity={opacity}>
    <defs>
      <radialGradient id={id + '-light'}>
        <stop stopColor={rimColor} stopOpacity={0.85} />
        <stop offset="0.44" stopColor={rimColor} stopOpacity={0.34} />
        <stop offset="1" stopColor={rimColor} stopOpacity={0} />
      </radialGradient>
    </defs>
    <g transform={`translate(${p.rootX} ${p.rootY}) rotate(${p.bodyRollDeg}) scale(${p.facing * p.scale * p.squashX} ${p.scale * p.squashY})`}>
      <ellipse cy={-39} rx={126} ry={182} fill={`url(#${id}-light)`} opacity={p.aura * 0.47} />
      {hasScarf && scarf(p, frame)}
      {limb({x: -10, y: 6}, lLeg, true, true, palette)}
      {limb(lShoulder, lArm, false, true, palette)}
      <g transform={`rotate(${p.torsoLean})`}>
        {/* Lumbar taper, obliques, chest planes and an asymmetrical waist wrap. */}
        <path d="M-10 -99 L11 -99 L14 -89 Q36 -84 30 -63 L17 -35 L16 -18 L23 1 L10 17 L-16 13 L-24 -3 L-17 -30 L-30 -62 Q-37 -83 -12 -89Z"
          fill={bodyFill} stroke={ink} strokeWidth={3} />
        <path d="M-22 -81 L-6 -87 L14 -82 L22 -74 L16 -59 L2 -57 L-15 -66Z M-15 -61 L-3 -53 L-1 -41 L-13 -48Z M-13 -43 L-1 -37 L-3 -24 L-13 -33Z M1 -53 L15 -56 L14 -45 L2 -41Z M2 -36 L13 -41 L11 -27 L0 -23Z"
          fill={bodyHighlight} />
        <path d="M-26 -77 L-12 -87 L8 -83 L14 -78 L-5 -80 L-20 -68Z M-21 -61 L-8 -55 L-15 -52Z M-16 -28 L-7 -19 L-18 -20Z" fill={highlight} />
        <path d="M-11 -90 Q-37 -83 -28 -58 L-25 -73 L-18 -82 L-3 -86Z M-26 -54 L-18 -32 L-18 -42Z M-17 -27 L-24 1 L-19 -4Z" fill={rimColor} />
        <path d="M-19 -20 L18 -13 L19 -6 L-22 -12Z M-21 -8 L16 -5 L-12 -1Z" fill={highlight} />
        <path d="M-20 -17 L1 -13 L-9 -12Z" fill={light} />
        {hasScarf ? <g>
          <path d="M-27 -98 L-9 -102 L16 -100 L26 -92 L15 -78 L0 -73 L-23 -83Z" fill="#93082c" stroke="#420d22" strokeWidth={2} />
          <path d="M-25 -96 Q-6 -83 22 -97 L15 -86 L2 -79 L-15 -87Z M-17 -85 L-2 -81 L17 -85 L-2 -76Z" fill="#f02643" />
          <path d="M-22 -97 L-5 -90 L14 -92 L-5 -87Z" fill="#ffc19f" />
        </g> : <path d="M-22 -94 L12 -91 L24 -96 L17 -81 L4 -78 L-16 -83Z" fill={bodyHighlight} stroke={ink} strokeWidth={2} />}
        <g transform={`translate(2 -115) rotate(${p.headTilt})`}>
          {/* Swept brow, recessed visor, cheek plane and a cut jaw. */}
          <path d="M-23 -3 Q-26 -26 -7 -29 Q16 -34 23 -15 L23 -4 L26 1 L21 5 L19 17 L10 25 L-4 22 L-18 12Z"
            stroke={ink} strokeWidth={2.8} fill={bodyFill} />
          <path d="M-21 -8 Q-19 -28 1 -28 Q17 -27 21 -14 L5 -8 L-2 -4 L-15 -9 L-18 2Z" fill={bodyHighlight} />
          <path d="M-20 -12 Q-15 -29 5 -27 L14 -22 L-1 -23 L-14 -12 L-18 -3Z" fill={highlight} />
          <path d="M-22 4 Q-30 -30 -2 -30 L10 -28 Q-17 -28 -19 -6Z M19 -21 L23 -12 L22 -7Z" fill={rimColor} />
          <path d="M-13 1 L1 6 L14 6 L21 3 L18 13 L9 23 L-3 17Z" fill={bodyHighlight} />
          <path d="M-7 8 L6 11 L11 21 L4 18Z M13 8 L20 4 L17 13 L12 18Z" fill={highlight} />
          <path d="M-14 2 L-4 7 L5 8 L-3 11Z M7 10 L19 5 L12 11 L11 19Z" fill={ink} />
          {!hasScarf && <path d="M-18 -11 L-5 -21 L1 -22 L-11 -12 L-4 -14 L-15 -4Z" fill={light} opacity={0.48} />}
          <g opacity={Math.min(1, p.eyeGlow)}>
            <ellipse cx={10} cy={-1} rx={30} ry={13} fill={`url(#${id}-light)`} />
            <path d="M-9 -7 L13 2 L3 4 L-4 1Z M15 1 L23 -6 L21 1 L17 3Z" fill={eyeColor} />
            <path d="M-5 -4 L11 2 L3 2Z M17 1 L22 -4 L20 1Z" fill="#fffefa" />
            <path d="M5 1 L-18 -4 L-32 -1 L-15 -2Z" fill={eyeColor} opacity={0.76} />
          </g>
        </g>
      </g>
      {limb({x: 10, y: 6}, rLeg, true, false, palette)}
      {limb(rShoulder, rArm, false, false, palette)}
      <g transform={`translate(${rShoulder.x} ${rShoulder.y})`}>
        <path d="M-13 3 Q-13 -16 1 -15 Q15 -12 14 4 L7 12 L-6 10Z" fill={bodyHighlight} stroke={ink} strokeWidth={2} />
        <path d="M-11 0 Q-7 -17 7 -11 L13 -3 L2 -6Z" fill={highlight} />
        <path d="M-11 2 Q-11 -14 2 -14 L11 -9 L-1 -11Z" fill={rimColor} />
      </g>
      {showRigJoints && <g>
        {[lLeg,rLeg,lArm,rArm].map((joint, i) => <g key={i}>{line(joint)}</g>)}
        {[rShoulder,lShoulder].map(({x,y},i) => <circle key={i} cx={x} cy={y} r={4} fill="#ffc300" />)}
      </g>}
    </g>
    {len > 0 && <g transform={`translate(${blade.hiltX} ${blade.hiltY}) rotate(${angle}) scale(1 ${p.facing})`}>
      <path d={`M8 0 L${len} 0`} stroke={bladeGlow} strokeWidth={19} opacity={0.16} />
      <path d={`M8 0 L${len} 0`} stroke={bladeGlow} strokeWidth={9} opacity={0.64} />
      <path d={broken ? `M8 -4 L${len-3} -4 L${len} 0 L${len-8} 0 L${len-5} 4 L8 4Z`
        : `M8 -3.5 L${len-18} -3 L${len} 0 L${len-9} 3 L8 4Z`} fill={light} />
      <path d={`M8 -2 L${len-7} -1 L${len} 0 L${len-8} 1 L8 2Z`} fill={bladeCore} />
      <path d="M-29 -4 L13 -4 L13 4 L-29 4Z" fill={ink} stroke={rimColor} strokeWidth={1.2} />
      <path d="M-26 -3 L-22 3 M-20 -3 L-16 3 M-14 -3 L-10 3" stroke={light} strokeWidth={2} />
      <path d="M8 -15 L13 -17 L16 0 L13 16 L8 15 L10 0Z" fill={bodyHighlight} stroke={rimColor} strokeWidth={1.6} />
      <path d="M-10 -5 L-3 -10 L6 -8 L8 4 L3 9 L-9 6Z" fill={bodyHighlight} stroke={ink} strokeWidth={2} />
      <path d="M-7 -6 L-3 -9 L6 -7 L5 -2 L0 -4 L-5 -2Z" fill={highlight} />
      <path d="M-3 -8 L5 -7 L7 -4Z" fill={light} />
    </g>}
  </g>;
};

// At the break the lost section starts on the old line, with its base at the new tip.
const stub = getBladeSegment25D(evaluateRig25D(HERO_KEYFRAMES_25D, BREAK_FRAME));
const launchAngle = Math.atan2(stub.tipY - stub.hiltY, stub.tipX - stub.hiltX);
export const BrokenBladeShard: React.FC<{ frame: number }> = ({frame}) => {
  const age = frame - BREAK_FRAME;
  if (age < 0 || age > 65) return null;
  const t = Math.min(1, age / 25);
  const startX = stub.tipX + Math.cos(launchAngle) * 73.5;
  const startY = stub.tipY + Math.sin(launchAngle) * 73.5;
  const x = startX + t * 84;
  const y = startY + (FLOOR_Y - 56 - startY) * t - 655 * t * (1 - t);
  const angle = launchAngle * deg + (769 - launchAngle * deg) * t;
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={Math.min(1, (65-age)/29)}>
    <path d="M-73 -3 L55 -3 L73 0 L60 3 L-72 3 L-68 0Z" fill="#ff4654" stroke="#5f1632" strokeWidth={1.6} />
    <path d="M-72 -1 L73 0 L-69 2Z" fill="#fff8de" />
  </g>;
};
