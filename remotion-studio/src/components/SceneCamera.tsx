import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { beatPulse, isOnDrop } from '../lib/timing';

export interface SceneCameraProps {
  children: React.ReactNode;
  zoom?: number;
  panX?: number;
  panY?: number;
  rotationDeg?: number;
  bpm?: number;
  beatPunchStrength?: number;
  drops?: number[];
  trauma?: number;
  hitstopFrames?: number;
}

export const SceneCamera: React.FC<SceneCameraProps> = ({
  children,
  zoom = 1,
  panX = 0,
  panY = 0,
  rotationDeg = 0,
  bpm = 130,
  beatPunchStrength = 0.03,
  drops = [],
  trauma = 0,
  hitstopFrames = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const onDrop = isOnDrop(rawFrame, drops, hitstopFrames);
  // During hitstop on a drop, freeze shake/punch at the drop frame for impact
  const frame = onDrop && hitstopFrames > 0 ? rawFrame - (rawFrame % Math.max(1, hitstopFrames)) : rawFrame;

  const pulse = beatPulse(frame, bpm);
  const dropBoost = isOnDrop(frame, drops, 6) ? 1.8 : 1;
  const effectiveTrauma = Math.min(1, trauma + (isOnDrop(frame, drops, 8) ? 0.45 : 0));

  const shakeX =
    effectiveTrauma > 0
      ? (random(`cam-x-${frame}`) * 2 - 1) * 28 * effectiveTrauma * effectiveTrauma
      : 0;
  const shakeY =
    effectiveTrauma > 0
      ? (random(`cam-y-${frame}`) * 2 - 1) * 28 * effectiveTrauma * effectiveTrauma
      : 0;
  const shakeRot =
    effectiveTrauma > 0
      ? (random(`cam-r-${frame}`) * 2 - 1) * 2.5 * effectiveTrauma * effectiveTrauma
      : 0;

  const finalZoom = zoom + pulse * beatPunchStrength * dropBoost;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${panX + shakeX}px, ${panY + shakeY}px, 0) scale(${finalZoom}) rotate(${rotationDeg + shakeRot}deg)`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
