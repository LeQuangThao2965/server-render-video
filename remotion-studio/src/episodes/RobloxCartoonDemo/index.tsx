import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import {
  RobloxCamera3D,
  RobloxR6Character,
  RobloxStage3D,
} from '../../lib/roblox';
import {
  CORAL_NAVY_PALETTE,
  evaluateDemoPoses,
  MINT_SLATE_PALETTE,
} from './choreography';

export const robloxCartoonDemoSchema = z.object({});

const ToyBaton: React.FC<{ color: string }> = ({ color }) => (
  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
    <cylinderGeometry args={[0.14, 0.14, 2.1, 10]} />
    <meshStandardMaterial color={color} roughness={0.25} metalness={0.1} />
  </mesh>
);

export const RobloxCartoonDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { fighterA, fighterB } = evaluateDemoPoses(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: '#bae6fd' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 58, near: 0.1, far: 120 }}
      >
        <RobloxCamera3D impactFrame={48} baseFov={58} />
        <RobloxStage3D
          groundY={0}
          impactBurst={{
            startFrame: 48,
            position: [0, 3.1, 0],
            color: '#fde047',
          }}
        />
        <RobloxR6Character
          pose={fighterA}
          palette={CORAL_NAVY_PALETTE}
          rightHandProp={<ToyBaton color="#fde047" />}
        />
        <RobloxR6Character
          pose={fighterB}
          palette={MINT_SLATE_PALETTE}
          rightHandProp={<ToyBaton color="#38bdf8" />}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
