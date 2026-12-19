import React from 'react';
import { useThree } from '@react-three/fiber';
import { interpolate, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import type { ClashEvent3D } from './rig3dTypes';

export interface CinematicCamera3DProps {
  clashes: ClashEvent3D[];
}

export const CinematicCamera3D: React.FC<CinematicCamera3DProps> = ({ clashes }) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  // Orbiting & tracking 3D camera path
  let angle = 0;
  let radius = 5.4;
  let camY = 1.65;
  let lookX = 0;
  let lookY = 1.25;
  let lookZ = 0;
  let fov = 46;
  let dutchRoll = 0;

  if (frame < 128) {
    angle = interpolate(frame, [0, 76, 128], [0.05, -0.25, 0.22]);
    radius = interpolate(frame, [0, 76, 128], [5.6, 4.3, 4.9]);
    camY = interpolate(frame, [0, 128], [1.55, 1.75]);
    fov = interpolate(frame, [0, 76, 128], [44, 50, 46]);
    dutchRoll = interpolate(frame, [0, 76, 128], [0, -0.04, 0.03]);
  } else if (frame < 180) {
    angle = interpolate(frame, [128, 180], [0.22, -0.15]);
    radius = interpolate(frame, [128, 180], [4.9, 3.8]);
    camY = interpolate(frame, [128, 180], [1.75, 1.45]);
    fov = interpolate(frame, [128, 180], [46, 54]);
    dutchRoll = interpolate(frame, [128, 180], [0.03, -0.06]);
  } else if (frame < 370) {
    // Dramatic 220-degree 3D orbit during aerial Wormhole duel!
    angle = interpolate(frame, [180, 370], [-0.15, Math.PI * 1.15]);
    radius = interpolate(frame, [180, 270, 370], [4.4, 5.2, 4.6]);
    camY = interpolate(frame, [180, 270, 370], [1.8, 2.75, 2.1]);
    lookY = interpolate(frame, [180, 270, 370], [1.5, 2.35, 1.7]);
    fov = interpolate(frame, [180, 270, 370], [54, 56, 48]);
    dutchRoll = interpolate(frame, [180, 270, 370], [-0.06, 0.08, -0.03]);
  } else {
    angle = interpolate(frame, [370, 540], [Math.PI * 1.15, Math.PI * 2 + 0.05]);
    radius = interpolate(frame, [370, 540], [4.6, 5.6]);
    camY = interpolate(frame, [370, 540], [2.1, 1.55]);
    lookY = interpolate(frame, [370, 540], [1.7, 1.25]);
    fov = interpolate(frame, [370, 540], [48, 42]);
    dutchRoll = interpolate(frame, [370, 540], [-0.03, 0]);
  }

  // Deterministic trauma shake on sword clashes
  const activeClash = clashes.find((c) => frame >= c.frame && frame <= c.frame + 8);
  const shakeAmt = activeClash ? (1 - (frame - activeClash.frame) / 8) * 0.16 * activeClash.intensity : 0;
  const sx = (random(`c3x-${frame}`) - 0.5) * shakeAmt;
  const sy = (random(`c3y-${frame}`) - 0.5) * shakeAmt;

  const camX = Math.sin(angle) * radius + sx;
  const camZ = Math.cos(angle) * radius;

  // Drive the active R3F camera directly on every frame
  camera.position.set(camX, camY + sy, camZ);
  camera.lookAt(lookX, lookY, lookZ);
  camera.rotateZ(dutchRoll);

  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  return null;
};
