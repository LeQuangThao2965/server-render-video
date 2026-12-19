import React from 'react';
import { interpolate, random, useCurrentFrame } from 'remotion';

export interface Wormhole3DProps {
  startFrame?: number;
  endFrame?: number;
}

/**
 * Colossal 3D Swirling Wormhole Singularity with black event horizon,
 * 4 counter-rotating accretion torus rings, 120 spiral particles, and 24 reality shards.
 */
export const Wormhole3D: React.FC<Wormhole3DProps> = ({
  startFrame = 178,
  endFrame = 400,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;

  let scale = 1;
  if (frame < startFrame + 14) {
    scale = interpolate(frame, [startFrame, startFrame + 14], [0.05, 1]);
  } else if (frame > endFrame - 24) {
    scale = interpolate(frame, [endFrame - 24, endFrame], [1, 0.01]);
  }

  return (
    <group position={[0, 2.4, -3.2]} scale={[scale, scale, scale]}>
      <pointLight color="#ff2d55" intensity={8} distance={18} />
      <pointLight color="#00f5ff" intensity={6} distance={16} position={[1.5, 0.5, 1]} />

      {/* Event Horizon Black Hole Core */}
      <mesh>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh>
        <torusGeometry args={[1.18, 0.045, 12, 48]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* 4 Counter-Rotating Accretion Torus Rings */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          rotation={[
            0.35 * i + frame * 0.02 * (i % 2 === 0 ? 1 : -1),
            frame * 0.045 * (i % 2 === 0 ? 1 : -1),
            frame * 0.03,
          ]}
        >
          <torusGeometry args={[1.65 + i * 0.65, 0.05 - i * 0.008, 10, 48]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? '#ff2d55' : '#00f5ff'}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}

      {/* 120 Spiral Nebula Particles */}
      {Array.from({ length: 120 }).map((_, i) => {
        const baseAng = random(`wh-a-${i}`) * Math.PI * 2;
        const rad = 1.4 + random(`wh-r-${i}`) * 3.8;
        const ang = baseAng + frame * (0.06 + (4.0 - rad) * 0.012);
        const zOff = (random(`wh-z-${i}`) - 0.5) * 1.4;
        return (
          <mesh key={i} position={[Math.cos(ang) * rad, Math.sin(ang) * rad, zOff]}>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ff2d55' : '#00f5ff'} />
          </mesh>
        );
      })}

      {/* 24 Orbiting Reality Glass Shards */}
      {Array.from({ length: 24 }).map((_, i) => {
        const ang = random(`sh-a-${i}`) * Math.PI * 2 + frame * 0.03;
        const rad = 2.0 + random(`sh-r-${i}`) * 2.6;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * rad, Math.sin(ang) * rad, (random(`sh-z-${i}`) - 0.5) * 2]}
            rotation={[frame * 0.08 + i, frame * 0.05, i]}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#1a1f2e" emissive={i % 2 === 0 ? '#ff2d55' : '#00f5ff'} emissiveIntensity={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};
