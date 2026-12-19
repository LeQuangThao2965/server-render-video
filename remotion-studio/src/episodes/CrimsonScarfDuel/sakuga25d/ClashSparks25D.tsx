import React from 'react';
import { random } from 'remotion';
import { CLASH_FRAMES_25D, LOCK_SPARK_FRAMES, HERO_KEYFRAMES_25D, RIVAL_KEYFRAMES_25D } from './choreography25d';
import { DEFAULT_POSE_25D, evaluateRig25D, getBladeSegment25D, segmentDistanceAndPoint } from './rig25dMath';
import { FLOOR_Y } from './rig25dTypes';

const RIVAL_BASE_25D = { ...DEFAULT_POSE_25D, rootX: 860, facing: -1 as const };

export interface ClashSparks25DProps {
  frame: number;
}

/**
 * Spawns 70 gravity-arcing molten sparks + blazing cross-flare + shockwave ring
 * at the EXACT blade-to-blade intersection point for every clash.
 */
export const ClashSparks25D: React.FC<ClashSparks25DProps> = ({ frame }) => {
  const allBursts = [...CLASH_FRAMES_25D, ...LOCK_SPARK_FRAMES];

  return (
    <g style={{ pointerEvents: 'none' }}>
      {allBursts.map((cf, bIdx) => {
        const age = frame - cf;
        if (age < 0 || age > 18) return null;

        const hPose = evaluateRig25D(HERO_KEYFRAMES_25D, cf, DEFAULT_POSE_25D, 0);
        const rPose = evaluateRig25D(RIVAL_KEYFRAMES_25D, cf, RIVAL_BASE_25D, 11);
        const hit = segmentDistanceAndPoint(getBladeSegment25D(hPose), getBladeSegment25D(rPose));

        const t = age / 30;
        const main = CLASH_FRAMES_25D.includes(cf);
        const flareOp = Math.max(0, 1 - age / 6) * (main ? 1 : 0.45);
        const ringR = 20 + age * 26;
        const ringOp = main ? Math.max(0, 1 - age / 10) * 0.65 : 0;
        const sparkCount = main ? 70 : 21;
        // Compact the flare on close binds so its long axis cannot cross a visor.
        const halfWidth = Math.min(0.72, Math.abs(hit.x - hPose.rootX) / 255, Math.abs(hit.x - rPose.rootX) / 255);

        return (
          <g key={`${cf}-${bIdx}`}>
            {/* Blazing 4-point Cross Flare */}
            {flareOp > 0.02 && (
              <g transform={`translate(${hit.x}, ${hit.y})`} opacity={flareOp}>
                <g transform={main ? `rotate(-22) scale(${halfWidth} .79)` : 'rotate(8) scale(.48)'}>
                  <path d="M-139 0 L-15 -6 L-33 -35 L-6 -12 L0 -86 L6 -12 L50 -43 L16 -5 L139 0 L13 5 L36 38 L5 15 L0 86 L-5 15 L-42 43 L-13 6Z" fill="#ffbc63" />
                  <path d="M-115 0 L-7 -5 L0 -66 L6 -5 L129 0 L6 6 L0 66 L-8 5Z" fill="white" />
                  <circle r={12} fill="white" />
                </g>
              </g>
            )}

            {/* Shockwave Ring */}
            {ringOp > 0.02 && (
              <circle
                cx={hit.x}
                cy={hit.y}
                r={ringR}
                fill="none"
                stroke={bIdx % 2 === 0 ? '#ff2d55' : '#00f5ff'}
                strokeWidth={1.8} strokeDasharray="173 12 56 8"
                opacity={ringOp}
              />
            )}

            {/* Gravity-Arcing Molten Sparks with Floor Bounce */}
            {Array.from({ length: sparkCount }).map((_, i) => {
              const ang = random(`s25-a-${cf}-${i}`) * Math.PI * 2;
              const spd = 280 + random(`s25-v-${cf}-${i}`) * 680;
              const vx = Math.cos(ang) * spd;
              const vy = Math.sin(ang) * spd - 140;
              const px = hit.x + vx * t;
              let py = hit.y + vy * t + 0.5 * 1450 * t * t;
              if (py > FLOOR_Y) {
                py = FLOOR_Y - (py - FLOOR_Y) * 0.45;
              }
              const life = Math.max(0, 1 - age / 16);
              if (life <= 0.02) return null;
              const dx = vx * 0.024;
              const dy = (vy + 1450 * t) * 0.022;
              return (
                <line
                  key={i}
                  x1={px}
                  y1={py}
                  x2={px - dx}
                  y2={py - dy}
                  stroke={i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffd54f' : '#ff5722'}
                  strokeWidth={i % 5 ? 1.6 : 3.2}
                  strokeLinecap="round"
                  opacity={life}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};
