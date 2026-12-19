import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { RealitySplitVfx } from '../RealitySplitVfx';
import { ClashSparks25D } from './ClashSparks25D';
import { BREAK_FRAME, getCameraShot25D, HERO_KEYFRAMES_25D, IMPACT_FRAMES_25D, RIVAL_KEYFRAMES_25D } from './choreography25d';
import { DEFAULT_POSE_25D, evaluateRig25D, getBladeSegment25D, segmentDistanceAndPoint } from './rig25dMath';
import { FLOOR_Y, HERO_PALETTE_25D, RIVAL_PALETTE_25D } from './rig25dTypes';
import { BrokenBladeShard, SakugaFighter25D } from './SakugaFighter25D';
import { SlashTrail25D } from './SlashTrail25D';
import { NightPaint, Roof25D, Skyline25D } from './Rooftop25D';

const RIVAL_BASE = {...DEFAULT_POSE_25D, rootX: 860, facing: -1 as const};
const rain = Array.from({length: 137}, (_, i) => ({
  x: random('x'+i)*1250,
  y: random('y'+i)*2090,
  speed: 18 + random('s'+i)*46,
}));

// Ink exposures are drawn behind the actors. The silhouettes, scarf, spark origin
// and caption colors survive even on an impact frame.
const InkBurst: React.FC<{x: number; y: number; frame: number}> = ({x,y,frame}) => (
  <g transform={`translate(${x} ${y}) rotate(${frame%33})`}>
    <rect x="-1700" y="-1700" width="3400" height="3400" fill="#fff9ea" />
    {Array.from({length: 142}, (_, i) => {
      const end = 80+random('ink'+i)*460;
      const weight = (i%5 ? 7 : 35)*random('stroke'+i);
      return <path key={i} d={`M${end} 0 L1450 ${-weight} L1050 0 L1450 ${weight*2}Z`}
        fill="#080914" transform={`rotate(${i*137.51})`} />;
    })}
  </g>
);

export interface Scene25DProps {showRigJoints?: boolean; vfxIntensity?: number}

export const Scene25D: React.FC<Scene25DProps> = ({showRigJoints = false, vfxIntensity = 0.9}) => {
  const frame = useCurrentFrame();
  const shot = getCameraShot25D(frame);
  const hero = evaluateRig25D(HERO_KEYFRAMES_25D, frame);
  const rival = evaluateRig25D(RIVAL_KEYFRAMES_25D, frame, RIVAL_BASE, 11);
  const ink = IMPACT_FRAMES_25D.includes(frame) && vfxIntensity > 0;
  const h = getBladeSegment25D(hero);
  const hit = frame === BREAK_FRAME || frame === 326
    ? {x: h.tipX, y: h.tipY}
    : segmentDistanceAndPoint(h, getBladeSegment25D(rival));
  const players = [
    <SakugaFighter25D key="rival" pose={rival} palette={RIVAL_PALETTE_25D} frame={frame} showRigJoints={showRigJoints} />,
    <SakugaFighter25D key="hero" pose={hero} palette={HERO_PALETTE_25D} frame={frame} hasScarf showRigJoints={showRigJoints} />,
  ];
  // On the approach the cyan edge should read in front of the scarf.
  if (frame >= 214 && frame < 268) players.reverse();
  const pivot = `translate(540 960) rotate(${shot.dutchDeg}) scale(${shot.zoom}) translate(${-shot.focusX} ${-shot.focusY})`;
  return <AbsoluteFill style={{background: '#081020', overflow: 'hidden'}}>
    <svg width={0} height={0} style={{position: 'absolute'}}><NightPaint /></svg>
    <RealitySplitVfx splitStartFrame={326} splitEndFrame={415} chargeStartFrame={295} intensity={vfxIntensity}>
      <Skyline25D frame={frame} shot={shot} />
    </RealitySplitVfx>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <g transform={pivot}>
        {ink ? <InkBurst x={hit.x} y={hit.y} frame={frame} /> : <>
          <Roof25D frame={frame} />
          <g mask="url(#mirror)">
            <use href="#duel-players" transform={`translate(0 ${FLOOR_Y*1.87}) scale(1 -.87)`} />
          </g>
          {[hero,rival].map((p,i) => {
            const proximity = Math.min(1, Math.max(0, (p.rootY-1160)/175));
            return <g key={i} transform={`translate(${p.rootX} ${FLOOR_Y})`}>
              <ellipse rx={111} ry={8} fill="#060a15" opacity={.58*proximity} />
              <ellipse cy={26} rx={114} ry={47} fill={i ? 'url(#ice-light)' : 'url(#crimson-light)'} opacity={.46*proximity} />
            </g>;
          })}
        </>}
        <SlashTrail25D keyframes={RIVAL_KEYFRAMES_25D} frame={frame} palette={RIVAL_PALETTE_25D} basePose={RIVAL_BASE} phaseOffset={11} />
        <SlashTrail25D keyframes={HERO_KEYFRAMES_25D} frame={frame} palette={HERO_PALETTE_25D} basePose={DEFAULT_POSE_25D} />
        <g id="duel-players">{players}</g>
        <BrokenBladeShard frame={frame} />
        <ClashSparks25D frame={frame} />
      </g>
      {!ink && <>
        <rect width={1080} height={1920} fill="url(#ink-vignette)" />
        {rain.map(({x,y,speed}, i) => {
          const px = ((x-frame*speed*.25)%1250+1250)%1250-60;
          const py = (y+frame*speed)%2090-105;
          return <path key={i} d={`M${px} ${py}l${-speed*.3} ${speed*1.2}`} stroke="#c6e8fa"
            strokeWidth={speed/30} opacity={i%4 ? .23 : .42} />;
        })}
      </>}
    </svg>
  </AbsoluteFill>;
};
