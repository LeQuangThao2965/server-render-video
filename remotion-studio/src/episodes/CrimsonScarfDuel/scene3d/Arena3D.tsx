import React from 'react';
import { random, useCurrentFrame } from 'remotion';

export const Arena3D: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <group>
      <color attach="background" args={['#080412']} />
      <fog attach="fog" args={['#080412', 9, 26]} />

      {/* Strong Atmospheric Key & Rim Lighting */}
      <ambientLight intensity={0.55} color="#283048" />
      <directionalLight position={[2, 8, 4]} intensity={1.65} color="#ff6b81" />
      <directionalLight position={[-4, 5, -2]} intensity={1.35} color="#00e5ff" />
      <directionalLight position={[0, 4, 6]} intensity={0.85} color="#ffffff" />

      {/* Crimson Moon */}
      <mesh position={[0, 6.2, -14]}>
        <sphereGeometry args={[2.8, 32, 32]} />
        <meshBasicMaterial color="#d91e48" />
      </mesh>
      <pointLight position={[0, 6.2, -10]} color="#ff2d55" intensity={3.5} distance={28} />

      {/* Wet Reflective Obsidian Rooftop */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#090b12" metalness={0.72} roughness={0.18} />
      </mesh>

      {/* Rooftop Edge Accent Grid Line */}
      <mesh position={[0, 0.01, -4.5]}>
        <boxGeometry args={[18, 0.02, 0.05]} />
        <meshBasicMaterial color="#ff2d55" />
      </mesh>

      {/* Skyline Silhouette Towers */}
      {[-7.5, -5.2, -3.0, 3.2, 5.5, 7.8].map((tx, i) => (
        <mesh key={i} position={[tx, 2.2 + (i % 3) * 0.9, -10 - (i % 2) * 2]}>
          <boxGeometry args={[1.4, 5 + (i % 3) * 1.8, 1.4]} />
          <meshStandardMaterial color="#07080e" roughness={0.9} />
        </mesh>
      ))}

      {/* 90 Falling 3D Rain Streaks */}
      {Array.from({ length: 90 }).map((_, i) => {
        const rx = (random(`r3-x-${i}`) - 0.5) * 12;
        const rz = (random(`r3-z-${i}`) - 0.5) * 10;
        const speed = 0.25 + random(`r3-s-${i}`) * 0.2;
        const ry = ((random(`r3-y-${i}`) * 8 - frame * speed) % 8 + 8) % 8;
        return (
          <mesh key={i} position={[rx, ry, rz]} rotation={[0, 0, 0.14]}>
            <boxGeometry args={[0.012, 0.35, 0.012]} />
            <meshBasicMaterial color="#a8dadc" transparent opacity={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};
