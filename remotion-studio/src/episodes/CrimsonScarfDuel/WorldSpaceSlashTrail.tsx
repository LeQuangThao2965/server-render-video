import React from 'react';
import { evaluateRig, getBladeWorldSegment } from './rigMath';
import type { FighterPalette, RigKeyframe } from './rigTypes';

export interface WorldSpaceSlashTrailProps {
  keyframes: RigKeyframe[];
  frame: number;
  palette: FighterPalette;
  phaseOffset?: number;
  /** 5 frames @ 30fps = 0.167s max trail lifetime */
  maxTrailFrames?: number;
}

/**
 * Renders a velocity-gated, world-space swept blade ribbon that stays in the air
 * where the blade swung and fades out completely in 0.13-0.20s (4-6 frames).
 */
export const WorldSpaceSlashTrail: React.FC<WorldSpaceSlashTrailProps> = ({
  keyframes,
  frame,
  palette,
  phaseOffset = 0,
  maxTrailFrames = 5,
}) => {
  const samples = Array.from({ length: maxTrailFrames + 1 }).map((_, i) => {
    const f = Math.max(0, frame - i);
    const pose = evaluateRig(keyframes, f, undefined, phaseOffset);
    return getBladeWorldSegment(pose);
  });

  return (
    <g style={{ pointerEvents: 'none' }}>
      {samples.slice(0, maxTrailFrames).map((curr, i) => {
        const prev = samples[i + 1];
        const tipDist = Math.hypot(curr.tipX - prev.tipX, curr.tipY - prev.tipY);
        if (tipDist < 22) return null;

        const ageFade = Math.pow(1 - i / maxTrailFrames, 1.8);
        const speedFactor = Math.min(1, (tipDist - 22) / 38);
        const alpha = ageFade * speedFactor;
        if (alpha <= 0.02) return null;

        const currMidX = curr.hiltX + (curr.tipX - curr.hiltX) * 0.35;
        const currMidY = curr.hiltY + (curr.tipY - curr.hiltY) * 0.35;
        const prevMidX = prev.hiltX + (prev.tipX - prev.hiltX) * 0.35;
        const prevMidY = prev.hiltY + (prev.tipY - prev.hiltY) * 0.35;

        const currCoreX = curr.hiltX + (curr.tipX - curr.hiltX) * 0.62;
        const currCoreY = curr.hiltY + (curr.tipY - curr.hiltY) * 0.62;
        const prevCoreX = prev.hiltX + (prev.tipX - prev.hiltX) * 0.62;
        const prevCoreY = prev.hiltY + (prev.tipY - prev.hiltY) * 0.62;

        return (
          <g key={i} opacity={alpha}>
            <polygon
              points={`${curr.tipX},${curr.tipY} ${prev.tipX},${prev.tipY} ${prevMidX},${prevMidY} ${currMidX},${currMidY}`}
              fill={palette.bladeGlow}
              opacity={0.72}
            />
            <polygon
              points={`${curr.tipX},${curr.tipY} ${prev.tipX},${prev.tipY} ${prevCoreX},${prevCoreY} ${currCoreX},${currCoreY}`}
              fill={palette.bladeCore}
              opacity={0.9}
            />
          </g>
        );
      })}
    </g>
  );
};
