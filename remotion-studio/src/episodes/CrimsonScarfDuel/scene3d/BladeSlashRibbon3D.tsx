import React, { useMemo } from 'react';
import * as THREE from 'three';
import { evaluateRig3D, getBlade3DWorldSegment } from './rig3dMath';
import type { FighterPalette3D, FighterPose3D, RigKeyframe3D } from './rig3dTypes';

export interface BladeSlashRibbon3DProps {
  keyframes: RigKeyframe3D[];
  frame: number;
  palette: FighterPalette3D;
  basePose: FighterPose3D;
  phaseOffset?: number;
  maxTrailFrames?: number;
}

/**
 * World-space 3D swept blade ribbon lasting ~0.15s (5 frames @ 30fps),
 * gated strictly by real 3D tip speed so it never sticks to an idle sword.
 */
export const BladeSlashRibbon3D: React.FC<BladeSlashRibbon3DProps> = ({
  keyframes,
  frame,
  palette,
  basePose,
  phaseOffset = 0,
  maxTrailFrames = 5,
}) => {
  const geometry = useMemo(() => {
    const samples = Array.from({ length: maxTrailFrames + 1 }).map((_, i) => {
      const f = Math.max(0, frame - i);
      const pose = evaluateRig3D(keyframes, f, basePose, phaseOffset);
      return getBlade3DWorldSegment(pose);
    });

    const positions: number[] = [];
    const colors: number[] = [];
    const cGlow = new THREE.Color(palette.bladeGlow);
    const cCore = new THREE.Color(palette.bladeCore);

    for (let i = 0; i < maxTrailFrames; i++) {
      const curr = samples[i];
      const prev = samples[i + 1];
      const tipDist = Math.hypot(
        curr.tip[0] - prev.tip[0],
        curr.tip[1] - prev.tip[1],
        curr.tip[2] - prev.tip[2]
      );
      if (tipDist <= 0.18) continue;

      const ageFade = Math.pow(1 - i / maxTrailFrames, 1.6);
      const cA = cCore.clone().lerp(cGlow, i / maxTrailFrames).multiplyScalar(ageFade);
      const cB = cGlow.clone().multiplyScalar(ageFade * 0.45);

      const currMid: [number, number, number] = [
        curr.hilt[0] + (curr.tip[0] - curr.hilt[0]) * 0.3,
        curr.hilt[1] + (curr.tip[1] - curr.hilt[1]) * 0.3,
        curr.hilt[2] + (curr.tip[2] - curr.hilt[2]) * 0.3,
      ];
      const prevMid: [number, number, number] = [
        prev.hilt[0] + (prev.tip[0] - prev.hilt[0]) * 0.3,
        prev.hilt[1] + (prev.tip[1] - prev.hilt[1]) * 0.3,
        prev.hilt[2] + (prev.tip[2] - prev.hilt[2]) * 0.3,
      ];

      // Triangle 1: curr.tip -> prev.tip -> prevMid
      positions.push(...curr.tip, ...prev.tip, ...prevMid);
      colors.push(cA.r, cA.g, cA.b, cA.r, cA.g, cA.b, cB.r, cB.g, cB.b);

      // Triangle 2: curr.tip -> prevMid -> currMid
      positions.push(...curr.tip, ...prevMid, ...currMid);
      colors.push(cA.r, cA.g, cA.b, cB.r, cB.g, cB.b, cB.r, cB.g, cB.b);
    }

    if (positions.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geo;
  }, [keyframes, frame, palette.bladeCore, palette.bladeGlow, basePose, phaseOffset, maxTrailFrames]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={0.85}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
};
