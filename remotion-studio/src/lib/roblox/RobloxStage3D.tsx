import React, { useMemo } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Vec3 } from './types';

export interface ImpactBurstConfig {
  startFrame: number;
  position: Vec3;
  color?: string;
}

export interface RobloxStage3DProps {
  groundY?: number;
  impactBurst?: ImpactBurstConfig;
}

export const RobloxStage3D: React.FC<RobloxStage3DProps> = ({
  groundY = 0,
  impactBurst,
}) => {
  const frame = useCurrentFrame();

  const studs = useMemo(() => {
    const items: Array<[number, number]> = [];
    for (let x = -12; x <= 12; x += 2) {
      for (let z = -12; z <= 6; z += 2) {
        items.push([x, z]);
      }
    }
    return items;
  }, []);

  const burstActive =
    impactBurst &&
    frame >= impactBurst.startFrame &&
    frame <= impactBurst.startFrame + 10;
  const burstProgress = burstActive
    ? (frame - impactBurst.startFrame) / 10
    : 0;
  const burstScale = interpolate(burstProgress, [0, 1], [0.4, 3.4]);
  const burstOpacity = interpolate(burstProgress, [0, 0.2, 1], [1, 0.9, 0]);

  return (
    <>
      <color attach="background" args={['#bae6fd']} />
      <fog attach="fog" args={['#bae6fd', 24, 55]} />

      {/* 3-Point Cartoon Lighting */}
      <hemisphereLight args={['#ffffff', '#64748b', 0.85]} />
      <directionalLight
        position={[8, 16, 10]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-10, 8, 6]} intensity={0.65} color="#93c5fd" />
      <directionalLight position={[0, 10, -12]} intensity={0.8} color="#fde68a" />

      {/* Baseplate */}
      <mesh position={[0, groundY - 0.5, -2]} receiveShadow>
        <boxGeometry args={[32, 1, 28]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
      </mesh>

      {/* Baseplate Studs */}
      {studs.map(([sx, sz], idx) => (
        <mesh
          key={idx}
          position={[sx, groundY + 0.06, sz]}
          receiveShadow
        >
          <cylinderGeometry args={[0.32, 0.32, 0.12, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.45} />
        </mesh>
      ))}

      {/* Background Cartoon Blocks (strictly z < -4) */}
      <mesh position={[-9, groundY + 2.5, -8]} castShadow receiveShadow>
        <boxGeometry args={[4, 5, 4]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.35} />
      </mesh>
      <mesh position={[9.5, groundY + 3.5, -9.5]} castShadow receiveShadow>
        <boxGeometry args={[5, 7, 4]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.35} />
      </mesh>
      <mesh position={[-2, groundY + 1.5, -11]} castShadow receiveShadow>
        <boxGeometry args={[6, 3, 3]} />
        <meshStandardMaterial color="#a78bfa" roughness={0.35} />
      </mesh>

      {/* Comic Impact Burst VFX */}
      {burstActive && impactBurst && (
        <group position={impactBurst.position}>
          <mesh scale={[burstScale, burstScale, burstScale]}>
            <torusGeometry args={[1.0, 0.12, 8, 24]} />
            <meshBasicMaterial
              color={impactBurst.color ?? '#fde047'}
              transparent
              opacity={burstOpacity}
            />
          </mesh>
          <mesh
            rotation={[0, 0, Math.PI / 4]}
            scale={[burstScale * 0.75, burstScale * 0.75, 1]}
          >
            <ringGeometry args={[0.5, 1.15, 6]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={burstOpacity * 0.85}
              side={2}
            />
          </mesh>
        </group>
      )}
    </>
  );
};
