import React from 'react';
import { evaluateRig25D, getBladeSegment25D } from './rig25dMath';
import type { FighterPalette25D, FighterPose25D, RigKeyframe25D } from './rig25dTypes';

export interface SlashTrail25DProps {
  keyframes: RigKeyframe25D[];
  frame: number;
  palette: FighterPalette25D;
  basePose: FighterPose25D;
  phaseOffset?: number;
  /** 4 frames @ 30fps = 0.133s max trail lifetime */
  maxTrailFrames?: number;
}

export const SlashTrail25D: React.FC<SlashTrail25DProps> = ({
  keyframes,
  frame,
  palette,
  basePose,
  phaseOffset = 0,
  maxTrailFrames = 4,
}) => {
  const count = Math.min(5, Math.max(0, Math.floor(maxTrailFrames)));
  const samples = Array.from({ length: count + 1 }).map((_, i) => {
    const f = Math.max(0, frame - i);
    const pose = evaluateRig25D(keyframes, f, basePose, phaseOffset);
    return getBladeSegment25D(pose);
  });

  return (
    <g style={{ pointerEvents: 'none' }}>
      {samples.slice(0, count).map((curr, i) => {
        const prev = samples[i + 1];
        if (curr.length <= 0 || prev.length !== curr.length) return null;
        const tipDist = Math.hypot(curr.tipX - prev.tipX, curr.tipY - prev.tipY);
        if (tipDist < 26) return null;

        const alpha = Math.pow(1 - i / count, 1.7) * Math.min(1, (tipDist - 26) / 40);
        if (alpha <= 0.02) return null;

        const currMidX = curr.hiltX + (curr.tipX - curr.hiltX) * 0.35;
        const currMidY = curr.hiltY + (curr.tipY - curr.hiltY) * 0.35;
        const prevMidX = prev.hiltX + (prev.tipX - prev.hiltX) * 0.35;
        const prevMidY = prev.hiltY + (prev.tipY - prev.hiltY) * 0.35;

        return (
          <g key={i} opacity={alpha}>
            <polygon
              points={`${curr.tipX},${curr.tipY} ${prev.tipX},${prev.tipY} ${prevMidX},${prevMidY} ${currMidX},${currMidY}`}
              fill={palette.bladeGlow}
              opacity={0.42}
            />
            <path d={`M${curr.tipX} ${curr.tipY}L${prev.tipX} ${prev.tipY}`} stroke={palette.bladeCore} strokeWidth={2.4} />
          </g>
        );
      })}
    </g>
  );
};
