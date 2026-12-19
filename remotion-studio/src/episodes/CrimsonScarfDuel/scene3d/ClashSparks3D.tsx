import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import type { ClashEvent3D } from './rig3dTypes';

export interface ClashSparks3DProps {
  clashes: ClashEvent3D[];
}

/**
 * Deterministic 3D ballistic particle sparks with gravity (-14 m/s^2) and
 * wet-rooftop floor bounce, plus blazing cross-flare & shockwave torus.
 */
export const ClashSparks3D: React.FC<ClashSparks3DProps> = ({ clashes }) => {
  const frame = useCurrentFrame();

  return (
    <group>
      {clashes.map((clash, cIdx) => {
        const ageFrames = frame - clash.frame;
        if (ageFrames < 0 || ageFrames > clash.duration + 18) return null;

        const t = ageFrames / 30;
        const flareOpacity = Math.max(0, 1 - ageFrames / 8);
        const ringScale = 0.2 + ageFrames * 0.28 * clash.intensity;
        const ringOpacity = Math.max(0, 1 - ageFrames / 14);

        return (
          <group key={cIdx} position={clash.pos}>
            {/* Blazing Cross-Flare & Clash PointLight */}
            {flareOpacity > 0.02 && (
              <>
                <pointLight color="#ffd54f" intensity={14 * clash.intensity * flareOpacity} distance={8} />
                <mesh rotation={[0, 0, Math.PI / 4]}>
                  <boxGeometry args={[2.2 * clash.intensity, 0.06, 0.06]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={flareOpacity} />
                </mesh>
                <mesh rotation={[0, 0, -Math.PI / 4]}>
                  <boxGeometry args={[2.2 * clash.intensity, 0.06, 0.06]} />
                  <meshBasicMaterial color="#ffd54f" transparent opacity={flareOpacity} />
                </mesh>
              </>
            )}

            {/* Expanding Shockwave Torus */}
            {ringOpacity > 0.02 && (
              <mesh scale={[ringScale, ringScale, ringScale]}>
                <torusGeometry args={[1, 0.035, 8, 32]} />
                <meshBasicMaterial
                  color={cIdx % 2 === 0 ? '#ff2d55' : '#00f5ff'}
                  transparent
                  opacity={ringOpacity * 0.85}
                />
              </mesh>
            )}

            {/* 70-90 Ballistic Gravity-Arcing Spark Bolts */}
            {Array.from({ length: Math.min(90, Math.max(70, clash.count)) }).map((_, i) => {
              const theta = random(`sp-th-${cIdx}-${i}`) * Math.PI * 2;
              const phi = (random(`sp-ph-${cIdx}-${i}`) - 0.35) * Math.PI;
              const speed = (3.5 + random(`sp-v-${cIdx}-${i}`) * 8.5) * clash.intensity;

              const vx = Math.cos(theta) * Math.cos(phi) * speed;
              const vy = Math.sin(phi) * speed + 2.2;
              const vz = Math.sin(theta) * Math.cos(phi) * speed;

              const px = vx * t;
              let py = vy * t - 0.5 * 14.0 * t * t;
              const pz = vz * t;

              // Wet rooftop floor bounce (relative to clash.pos[1])
              const floorRel = -clash.pos[1] + 0.04;
              if (py < floorRel) {
                py = floorRel + Math.abs(py - floorRel) * 0.45;
              }

              const life = Math.max(0, 1 - ageFrames / (clash.duration + 14));
              if (life <= 0.02) return null;

              const dir = new THREE.Vector3(vx, vy - 14.0 * t, vz).normalize();
              const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

              return (
                <mesh key={i} position={[px, py, pz]} quaternion={quat}>
                  <cylinderGeometry args={[0.012, 0.004, 0.22 + speed * 0.02, 5]} />
                  <meshBasicMaterial
                    color={i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffaa00' : '#ff2d55'}
                    transparent
                    opacity={life}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
