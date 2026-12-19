import React from 'react';
import { useThree } from '@react-three/fiber';
import { interpolate, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { DiegeticSign3D } from './DiegeticSign3D';
import { RickCharacter3D } from './RickCharacter3D';

export type StageMode = 'hook' | 'safe' | 'greedy' | 'lazy' | 'chaos';

interface Palette {
  sky: string;
  fog: string;
  ground: string;
  cliffA: string;
  cliffB: string;
  pedestal: string;
  button: string;
  ambient: number;
  dirIntensity: number;
  dirColor: string;
}

const PALETTES: Record<StageMode, Palette> = {
  hook: {
    sky: '#2563eb',
    fog: '#93c5fd',
    ground: '#d97706',
    cliffA: '#c2410c',
    cliffB: '#ea580c',
    pedestal: '#475569',
    button: '#ef4444',
    ambient: 0.72,
    dirIntensity: 1.55,
    dirColor: '#fff7ed',
  },
  safe: {
    sky: '#1d4ed8',
    fog: '#bae6fd',
    ground: '#d97706',
    cliffA: '#b45309',
    cliffB: '#16a34a',
    pedestal: '#475569',
    button: '#ef4444',
    ambient: 0.75,
    dirIntensity: 1.4,
    dirColor: '#f0fdf4',
  },
  greedy: {
    sky: '#92400e',
    fog: '#f59e0b',
    ground: '#b45309',
    cliffA: '#7c2d12',
    cliffB: '#d97706',
    pedestal: '#334155',
    button: '#ef4444',
    ambient: 0.65,
    dirIntensity: 1.6,
    dirColor: '#fef3c7',
  },
  lazy: {
    sky: '#0c4a6e',
    fog: '#38bdf8',
    ground: '#856b4c',
    cliffA: '#334155',
    cliffB: '#475569',
    pedestal: '#334155',
    button: '#ef4444',
    ambient: 0.68,
    dirIntensity: 1.15,
    dirColor: '#e0f2fe',
  },
  chaos: {
    sky: '#050814',
    fog: '#1e1b4b',
    ground: '#0f172a',
    cliffA: '#1e1b4b',
    cliffB: '#312e81',
    pedestal: '#1e293b',
    button: '#a855f7',
    ambient: 0.45,
    dirIntensity: 1.2,
    dirColor: '#e9d5ff',
  },
};

const CameraRig: React.FC<{ mode: StageMode; frame: number }> = ({ mode, frame }) => {
  const { camera } = useThree();

  const isImpact =
    (mode === 'greedy' || mode === 'chaos') && frame >= 628 && frame <= 658;
  const shakeAmt = isImpact ? (1 - (frame - 628) / 30) * 0.28 : 0;
  const sx = (random(`bfp-x-${mode}-${frame}`) - 0.5) * shakeAmt;
  const sy = (random(`bfp-y-${mode}-${frame}`) - 0.5) * shakeAmt;

  if (mode === 'hook') {
    // Authentic Rick's Clips continuous 30fps dolly-in zoom
    const z = interpolate(frame, [0, 105], [8.6, 5.4], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const y = interpolate(frame, [0, 105], [2.4, 1.9], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camera.position.set(0.3 + sx, y + sy, z);
    camera.lookAt(0, 1.55, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 52;
      camera.updateProjectionMatrix();
    }
  } else {
    const t = Math.max(0, frame - 105);
    const orbit = Math.sin(t * 0.012 + (mode === 'safe' ? 0 : mode === 'greedy' ? 1.4 : mode === 'lazy' ? 2.8 : 4.2)) * 0.35;
    const z = interpolate(t, [0, 520], [7.8, 6.9], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camera.position.set(orbit + sx, 2.25 + sy, z);
    camera.lookAt(0, 1.45, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 50;
      camera.updateProjectionMatrix();
    }
  }
  return null;
};

export const ButtonStage3D: React.FC<{ mode: StageMode }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const pal = PALETTES[mode];
  const climaxT = Math.max(0, Math.min(1, (frame - 628) / 14));

  // Button press depth per mode
  const buttonPress =
    mode === 'greedy'
      ? Math.abs(Math.sin(frame * 0.55)) * 0.18
      : mode === 'lazy'
        ? 0.18
        : 0;

  return (
    <>
      <color attach="background" args={[pal.sky]} />
      <fog attach="fog" args={[pal.fog, 14, 40]} />
      <CameraRig mode={mode} frame={frame} />

      <ambientLight intensity={pal.ambient} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={pal.dirIntensity}
        color={pal.dirColor}
        castShadow
      />
      {mode === 'chaos' && (
        <pointLight position={[0, 2.5, 1.5]} intensity={3.2} color="#a855f7" distance={10} />
      )}
      {mode === 'greedy' && (
        <pointLight position={[0, 2.0, 1.0]} intensity={2.2} color="#fbbf24" distance={8} />
      )}

      {/* Sandy Canyon Ground */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={pal.ground} roughness={0.92} />
      </mesh>

      {/* Stylized Canyon Mesa Cliffs (left, right, back) */}
      <mesh position={[-7.5, 3.8, -9]} castShadow>
        <boxGeometry args={[7, 8, 5]} />
        <meshStandardMaterial color={pal.cliffA} roughness={0.9} />
      </mesh>
      <mesh position={[7.5, 3.2, -10]} castShadow>
        <boxGeometry args={[8, 6.8, 5]} />
        <meshStandardMaterial color={pal.cliffB} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.2, -14]}>
        <boxGeometry args={[22, 4.8, 4]} />
        <meshStandardMaterial color={pal.cliffA} roughness={0.95} />
      </mesh>

      {/* Central Stone Pedestal + Red Button */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.9, 1.1, 16]} />
          <meshStandardMaterial color={pal.pedestal} roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <cylinderGeometry args={[0.62, 0.65, 0.14, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.32 - buttonPress, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.52, 0.28, 24]} />
          <meshStandardMaterial
            color={pal.button}
            emissive={pal.button}
            emissiveIntensity={mode === 'greedy' && frame % 12 < 6 ? 1.2 : 0.45}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* === HOOK SCENE (Full-screen Act 1) === */}
      {mode === 'hook' && (
        <>
          <DiegeticSign3D
            position={[0.85, 0, -2.4]}
            lines={['DO NOT PRESS', 'REWARD: $1M']}
            bgColor="#fef3c7"
            borderColor="#ef4444"
            textColor="#0f172a"
            width={2.9}
            height={1.25}
            postHeight={2.5}
          />
          <RickCharacter3D
            position={[-1.45, 0, 0.5]}
            vestColor="#e2e8f0"
            hatColor="#ef4444"
            hat="ranger"
            expression={frame > 48 ? 'shocked' : 'neutral'}
            armRaise={interpolate(frame, [0, 15, 45, 90], [0, 0.85, 0.25, 0.65], {
              extrapolateRight: 'clamp',
            })}
            lean={interpolate(frame, [0, 15, 60], [-0.08, 0.08, 0.16], {
              extrapolateRight: 'clamp',
            })}
            bobY={Math.sin(frame * 0.2) * 0.04}
            scale={1.08}
          />
        </>
      )}

      {/* === SAFE / HERO PATH === */}
      {mode === 'safe' && (
        <>
          <DiegeticSign3D
            position={[1.55, 0, -1.6]}
            lines={['TOURS $50']}
            bgColor="#dcfce7"
            borderColor="#16a34a"
            textColor="#052e16"
            width={2.1}
            height={0.9}
            postHeight={2.2}
          />
          {/* Growing Gold Coin Stacks */}
          {[0, 1, 2].map((i) => {
            const h = 0.25 + interpolate(frame, [120, 700], [0.1, 1.5 - i * 0.3], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <mesh key={i} position={[1.4 + i * 0.52, h / 2, 0.1]} castShadow>
                <cylinderGeometry args={[0.24, 0.24, h, 16]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
              </mesh>
            );
          })}
          {/* Mini Tourists */}
          <RickCharacter3D
            position={[2.0, 0, 1.3]}
            vestColor="#94a3b8"
            hatColor="#2563eb"
            hat="cap"
            expression="shocked"
            scale={0.6}
          />
          <RickCharacter3D
            position={[-1.35, 0, 0.45]}
            vestColor="#22c55e"
            hatColor="#15803d"
            hat="ranger"
            expression="smug"
            holding="cash"
            armRaise={0.35 + Math.sin(frame * 0.12) * 0.1}
            bobY={Math.sin(frame * 0.1) * 0.04}
          />
        </>
      )}

      {/* === GREED PATH === */}
      {mode === 'greedy' && (
        <>
          <DiegeticSign3D
            position={[1.7, 0, -1.6]}
            lines={['OVERLOAD!']}
            bgColor={frame % 16 < 8 ? '#fee2e2' : '#ef4444'}
            borderColor="#0f172a"
            textColor={frame % 16 < 8 ? '#991b1b' : '#ffffff'}
            glow
            width={2.15}
            height={0.9}
            postHeight={2.2}
          />
          {/* Flying Green Cash Bills */}
          {Array.from({ length: 8 }).map((_, i) => {
            const p = ((frame * 0.03 + i * 0.125) % 1);
            const ang = i * 0.8 + frame * 0.04;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(ang) * (0.6 + p * 1.9),
                  1.5 + Math.sin(p * Math.PI) * 2.2,
                  Math.sin(ang) * (0.6 + p * 1.2),
                ]}
                rotation={[frame * 0.1 + i, ang, 0]}
              >
                <boxGeometry args={[0.42, 0.22, 0.02]} />
                <meshStandardMaterial color="#22c55e" />
              </mesh>
            );
          })}
          {/* Giant Falling Cash Safe at Climax */}
          {frame >= 610 && (
            <mesh
              position={[
                -0.8,
                interpolate(frame, [610, 632], [7.5, 1.1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                0.35,
              ]}
              castShadow
            >
              <boxGeometry args={[2.1, 2.1, 1.8]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.65} roughness={0.3} />
            </mesh>
          )}
          {/* Dust Puff on Impact */}
          {climaxT > 0 && climaxT < 1 && (
            <>
              <mesh position={[-1.4, 0.4, 0.7]} scale={0.4 + climaxT * 1.6}>
                <sphereGeometry args={[0.6, 12, 12]} />
                <meshBasicMaterial color="#fde68a" transparent opacity={1 - climaxT} />
              </mesh>
              <mesh position={[-0.1, 0.4, 0.9]} scale={0.4 + climaxT * 1.5}>
                <sphereGeometry args={[0.55, 12, 12]} />
                <meshBasicMaterial color="#fef3c7" transparent opacity={1 - climaxT} />
              </mesh>
            </>
          )}
          <RickCharacter3D
            position={[-1.2, 0, 0.45]}
            vestColor="#f59e0b"
            hatColor="#78350f"
            hat="tophat"
            expression={frame >= 628 ? 'shocked' : 'manic'}
            armRaise={0.6 + Math.sin(frame * 0.6) * 0.4}
            bobY={Math.abs(Math.sin(frame * 0.6)) * 0.2}
            lean={0.14}
            scale={frame >= 632 ? 0.42 : 1.0}
          />
        </>
      )}

      {/* === LAZY PATH === */}
      {mode === 'lazy' && (
        <>
          <DiegeticSign3D
            position={[1.7, 0, -1.6]}
            lines={['AUTO-CLICKER']}
            bgColor="#e0f2fe"
            borderColor="#0284c7"
            textColor="#0c4a6e"
            width={2.25}
            height={0.85}
            postHeight={2.0}
          />
          {/* Rock holding down the button */}
          <mesh position={[0, 1.48, 0]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#64748b" roughness={0.92} />
          </mesh>
          {/* Beach Umbrella */}
          <group position={[-1.85, 0, -0.2]} rotation={[0, 0, 0.16]}>
            <mesh position={[0, 1.45, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 2.9, 8]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0, 2.85, 0]} castShadow>
              <coneGeometry args={[1.45, 0.72, 12]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.6} />
            </mesh>
          </group>
          {/* Parachuting $1M Briefcase */}
          {frame >= 560 && (
            <group
              position={[
                -1.35,
                interpolate(frame, [560, 645], [5.8, 1.35], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                0.7,
              ]}
            >
              <mesh>
                <boxGeometry args={[0.72, 0.5, 0.18]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.78, 0]}>
                <sphereGeometry args={[0.68, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
              </mesh>
            </group>
          )}
          <RickCharacter3D
            position={[-1.35, 0, 0.45]}
            vestColor="#38bdf8"
            hatColor="#0369a1"
            hat="beanie"
            expression={frame >= 645 ? 'smug' : 'sleepy'}
            holding="coffee"
            showZzz={frame < 645}
            lean={-0.12}
            bobY={Math.sin(frame * 0.08) * 0.03}
          />
        </>
      )}

      {/* === CHAOS PATH (Rainy Night + Vortex) === */}
      {mode === 'chaos' && (
        <>
          <DiegeticSign3D
            position={[1.75, 0, -1.5]}
            lines={['INFINITE?']}
            bgColor="#1e1b4b"
            borderColor="#a855f7"
            textColor="#f5d0fe"
            glow
            width={2.1}
            height={0.9}
            postHeight={2.1}
          />
          {/* Diagonal Rain Streaks (inspired by 04_crash 45.7s) */}
          {Array.from({ length: 18 }).map((_, i) => {
            const y = 6.5 - (((frame * 0.35 + i * 0.7) % 6.5));
            const x = ((i * 1.37) % 7) - 3.5;
            const z = ((i * 0.89) % 5) - 2.5;
            return (
              <mesh key={i} position={[x, y, z]} rotation={[0, 0, 0.22]}>
                <boxGeometry args={[0.025, 0.55, 0.025]} />
                <meshBasicMaterial color="#93c5fd" transparent opacity={0.55} />
              </mesh>
            );
          })}
          {/* Expanding Purple Plasma Vortex at Climax */}
          {frame >= 600 && (
            <group
              position={[0.2, 1.85, -1.1]}
              rotation={[0, frame * 0.08, frame * 0.14]}
              scale={interpolate(frame, [600, 740], [0.2, 1.55], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}
            >
              <mesh>
                <torusGeometry args={[1.1, 0.16, 12, 32]} />
                <meshBasicMaterial color="#c084fc" />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.8, 0.1, 10, 24]} />
                <meshBasicMaterial color="#e879f9" />
              </mesh>
            </group>
          )}
          <RickCharacter3D
            position={[-1.3, 0, 0.45]}
            vestColor="#a855f7"
            hatColor="#facc15"
            hat="hardhat"
            expression={frame >= 600 ? 'manic' : 'furious'}
            holding="saw"
            armRaise={0.45 + Math.sin(frame * 0.45) * 0.15}
            lean={0.22}
            bobY={Math.sin(frame * 0.5) * 0.05}
          />
        </>
      )}
    </>
  );
};
