import React from 'react';
import { useThree } from '@react-three/fiber';
import { interpolate, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';

export interface RobloxCamera3DProps {
  impactFrame?: number;
  baseFov?: number;
}

export const RobloxCamera3D: React.FC<RobloxCamera3DProps> = ({
  impactFrame = 48,
  baseFov = 58,
}) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  // Dolly / orbit path across 120 frames
  const angle = interpolate(
    frame,
    [0, 30, 48, 52, 119],
    [0.08, -0.14, 0.12, 0.18, -0.05],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const radius = interpolate(
    frame,
    [0, 30, 48, 52, 119],
    [18.5, 19.5, 13.5, 14.2, 17.5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const camY = interpolate(
    frame,
    [0, 30, 48, 119],
    [3.8, 4.2, 3.2, 3.6],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const lookY = interpolate(
    frame,
    [0, 48, 119],
    [2.6, 2.9, 2.6],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const dutchRoll = interpolate(
    frame,
    [0, 30, 48, 55, 119],
    [0, -0.04, 0.08, -0.03, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // FOV punch (+8 deg) on impact
  const fovPunch =
    frame >= impactFrame && frame <= impactFrame + 10
      ? interpolate(
          frame,
          [impactFrame, impactFrame + 2, impactFrame + 10],
          [8, 6, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;
  const fov = baseFov + fovPunch;

  // Deterministic random() impact shake
  const shakeActive = frame >= impactFrame && frame <= impactFrame + 8;
  const shakeAmt = shakeActive
    ? (1 - (frame - impactFrame) / 8) * 0.35
    : 0;
  const sx = (random(`r6-cam-x-${frame}`) - 0.5) * shakeAmt;
  const sy = (random(`r6-cam-y-${frame}`) - 0.5) * shakeAmt;

  const camX = Math.sin(angle) * radius + sx;
  const camZ = Math.cos(angle) * radius;

  camera.position.set(camX, camY + sy, camZ);
  camera.lookAt(0, lookY, 0);
  camera.rotateZ(dutchRoll);

  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  return null;
};
