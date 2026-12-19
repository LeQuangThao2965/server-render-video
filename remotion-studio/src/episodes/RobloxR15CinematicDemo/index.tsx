import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import {
  checkFighterCollisions3D,
  getR15WeaponSegment,
  RobloxCamera3D,
  RobloxR15Character,
  RobloxRefArena3D,
  segmentSegmentClosest3D,
  STAGE_COLLIDERS,
} from '../../lib/roblox';
import {
  COBALT_TITANIUM_PALETTE,
  CRIMSON_OBSIDIAN_PALETTE,
  evaluateR15DemoPoses,
} from './choreography';

export const robloxR15CinematicDemoSchema = z.object({});

const KatanaMesh: React.FC<{ edgeColor: string }> = ({ edgeColor }) => (
  <group>
    {/* Wrapped dark hilt (tsuka) */}
    <mesh position={[0, 0, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.07, 0.08, 0.75, 8]} />
      <meshStandardMaterial color="#18181b" roughness={0.7} />
    </mesh>
    {/* Metallic disc guard (tsuba) */}
    <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.06, 12]} />
      <meshStandardMaterial color="#d4af37" roughness={0.25} metalness={0.85} />
    </mesh>
    {/* Silver-white katana blade along +Z */}
    <mesh position={[0, 0, 1.58]} castShadow>
      <boxGeometry args={[0.06, 0.16, 2.84]} />
      <meshStandardMaterial
        color="#e2e8f0"
        emissive={edgeColor}
        emissiveIntensity={0.45}
        roughness={0.18}
        metalness={0.85}
      />
    </mesh>
  </group>
);

export const RobloxR15CinematicDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { fighterA, fighterB } = evaluateR15DemoPoses(frame);
  checkFighterCollisions3D(fighterA, fighterB, STAGE_COLLIDERS);

  const wA = getR15WeaponSegment(fighterA, 3.0);
  const wB = getR15WeaponSegment(fighterB, 3.0);
  const bladeClash = segmentSegmentClosest3D(wA.hilt, wA.tip, wB.hilt, wB.tip);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b132b' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 56, near: 0.1, far: 120 }}
      >
        <RobloxCamera3D impactFrame={48} baseFov={56} />
        <RobloxRefArena3D
          impactFrame={48}
          clashPoint={bladeClash.midpoint}
        />

        <RobloxR15Character
          pose={fighterA}
          palette={CRIMSON_OBSIDIAN_PALETTE}
          rightHandProp={<KatanaMesh edgeColor="#f59e0b" />}
        />
        <RobloxR15Character
          pose={fighterB}
          palette={COBALT_TITANIUM_PALETTE}
          rightHandProp={<KatanaMesh edgeColor="#06b6d4" />}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
