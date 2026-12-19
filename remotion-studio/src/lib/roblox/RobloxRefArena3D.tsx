import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { StageCollider } from './r15Collision';
import type { Vec3 } from './types';

export const STAGE_COLLIDERS: StageCollider[] = [
  { id: 'rear_parapet', min: [-18, 0, -6.6], max: [18, 1.4, -5.8] },
  { id: 'left_lantern_pillar', min: [-5.8, 0, -5.4], max: [-4.6, 3.6, -4.2] },
  { id: 'right_lantern_pillar', min: [4.6, 0, -5.4], max: [5.8, 3.6, -4.2] },
];

export interface RobloxRefArena3DProps {
  impactFrame?: number;
  clashPoint?: Vec3;
}

const StoneLantern: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    {/* Base & post */}
    <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.9, 0.7, 0.9]} />
      <meshStandardMaterial color="#334155" roughness={0.85} />
    </mesh>
    <mesh position={[0, 1.5, 0]} castShadow>
      <boxGeometry args={[0.45, 1.8, 0.45]} />
      <meshStandardMaterial color="#475569" roughness={0.8} />
    </mesh>
    {/* Glowing paper firebox */}
    <mesh position={[0, 2.65, 0]}>
      <boxGeometry args={[0.68, 0.65, 0.68]} />
      <meshStandardMaterial
        color="#fef08a"
        emissive="#f59e0b"
        emissiveIntensity={2.2}
        roughness={0.3}
      />
    </mesh>
    {/* Sloped stone cap */}
    <mesh position={[0, 3.15, 0]} castShadow>
      <coneGeometry args={[0.75, 0.45, 4]} />
      <meshStandardMaterial color="#1e293b" roughness={0.75} />
    </mesh>
    <pointLight position={[0, 2.65, 0.5]} intensity={6} distance={14} color="#fbbf24" />
  </group>
);

export const RobloxRefArena3D: React.FC<RobloxRefArena3DProps> = ({
  impactFrame = 48,
  clashPoint = [0, 3.0, 0],
}) => {
  const frame = useCurrentFrame();
  const isImpact = frame >= impactFrame && frame <= impactFrame + 4;
  const sparkScale = isImpact
    ? interpolate(frame, [impactFrame, impactFrame + 4], [0.5, 2.6])
    : 0;
  const sparkOpacity = isImpact
    ? interpolate(frame, [impactFrame, impactFrame + 4], [1, 0])
    : 0;

  return (
    <group>
      <color attach="background" args={['#0b132b']} />
      <fog attach="fog" args={['#0b132b', 18, 52]} />

      {/* Bright, readable 3-point + front-fill lighting */}
      <ambientLight intensity={0.85} color="#cbd5e1" />
      <directionalLight
        position={[4, 14, 10]}
        intensity={1.55}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-8, 6, -4]} intensity={1.0} color="#38bdf8" />
      <directionalLight position={[8, 6, -4]} intensity={1.0} color="#fb923c" />

      {/* Golden-cream Full Moon */}
      <mesh position={[0, 11.5, -24]}>
        <circleGeometry args={[3.4, 32]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      <mesh position={[0, 11.5, -24.2]}>
        <circleGeometry args={[4.4, 32]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.18} />
      </mesh>

      {/* Stone Courtyard Floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Lighter Stone Border Trim */}
      <mesh position={[0, 0.02, -5.4]} receiveShadow>
        <boxGeometry args={[28, 0.04, 0.6]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>

      {/* Rear Weathered Parapet Wall (z = -6.2) */}
      <mesh position={[0, 0.7, -6.2]} castShadow receiveShadow>
        <boxGeometry args={[36, 1.4, 0.8]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* 2 Glowing Stone Lanterns */}
      <StoneLantern pos={[-5.2, 0, -4.8]} />
      <StoneLantern pos={[5.2, 0, -4.8]} />

      {/* Traditional Crimson Torii Gate (strictly behind z <= -10) */}
      <group position={[0, 0, -10.5]}>
        <mesh position={[-3.2, 3.8, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.42, 7.6, 12]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.55} />
        </mesh>
        <mesh position={[3.2, 3.8, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.42, 7.6, 12]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.55} />
        </mesh>
        {/* Top curved kasagi beam */}
        <mesh position={[0, 7.6, 0]} castShadow>
          <boxGeometry args={[9.2, 0.55, 0.85]} />
          <meshStandardMaterial color="#18181b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 7.2, 0]} castShadow>
          <boxGeometry args={[8.4, 0.4, 0.65]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.55} />
        </mesh>
        {/* Lower nuki crossbeam */}
        <mesh position={[0, 5.8, 0]} castShadow>
          <boxGeometry args={[7.4, 0.38, 0.45]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.55} />
        </mesh>
      </group>

      {/* Stepped Dojo / Pagoda Silhouettes with Warm Shoji Windows (z <= -15) */}
      {[-9.5, 9.5].map((bx, idx) => (
        <group key={idx} position={[bx, 0, -16]}>
          <mesh position={[0, 3.5, 0]}>
            <boxGeometry args={[5.5, 7, 4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 7.6, 0]}>
            <coneGeometry args={[4.6, 2.2, 4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          {/* Glowing Shoji Windows */}
          <mesh position={[0, 4.2, 2.02]}>
            <planeGeometry args={[2.2, 1.4]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[0, 2.0, 2.02]}>
            <planeGeometry args={[2.2, 1.4]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
        </group>
      ))}

      {/* Exact 3D Blade-to-Blade Clash Spark Burst */}
      {isImpact && (
        <group position={clashPoint} scale={[sparkScale, sparkScale, sparkScale]}>
          <mesh>
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={sparkOpacity} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[0.95, 0.08, 8, 24]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={sparkOpacity * 0.9} />
          </mesh>
          <mesh rotation={[Math.PI / 3, Math.PI / 5, 0]}>
            <torusGeometry args={[1.3, 0.05, 8, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={sparkOpacity * 0.75} />
          </mesh>
        </group>
      )}
    </group>
  );
};
