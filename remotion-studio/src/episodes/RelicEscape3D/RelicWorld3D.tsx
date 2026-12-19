import React, { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Easing, interpolate, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { ArticulatedRick3D, type ExplorerFace } from './ArticulatedRick3D';
import { createRelicTextures } from './proceduralTextures';

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

// Compute exact explorer state across all 9 shots (0..480f)
function sampleExplorer(frame: number) {
  let x = -4.8;
  let y = 0;
  let z = 0.2;
  let scaleX = 1;
  let scaleY = 1;
  let torsoPitch = 0.1;
  let stridePhase = frame * 0.22;
  let strideAmp = 0.55;
  let armReach = 0;
  let face: ExplorerFace = 'sneaky';
  let holding: 'none' | 'brick' | 'orb' = 'none';
  let bandanaWhip = 0.15;

  if (frame < 45) {
    // Shot 1: Wide sneaky creep-in toward pedestal
    x = interpolate(frame, [0, 45], [-5.2, -1.65], { ...clamp, easing: Easing.out(Easing.quad) });
    torsoPitch = 0.22;
    strideAmp = 0.65;
    face = 'sneaky';
  } else if (frame < 85) {
    // Shot 2: Anticipation wind-up -> lightning swap -> smug grin
    x = -1.65;
    strideAmp = 0.08;
    if (frame < 60) {
      armReach = interpolate(frame, [45, 60], [0.2, 0.9], clamp);
      torsoPitch = interpolate(frame, [45, 60], [0.15, -0.18], clamp);
      scaleX = 1.08;
      scaleY = 0.92;
      holding = 'brick';
      face = 'focused';
    } else if (frame < 68) {
      armReach = interpolate(frame, [60, 64, 68], [0.95, 1.0, 0.3], clamp);
      torsoPitch = 0.35;
      scaleX = 0.92;
      scaleY = 1.1;
      holding = 'orb';
      face = 'focused';
    } else {
      armReach = 0.2;
      torsoPitch = -0.06;
      holding = 'orb';
      face = 'smug';
    }
  } else if (frame < 125) {
    // Shot 3: Trap triggers! Panic recoil cleanly in front of pedestal
    x = interpolate(frame, [85, 100, 125], [-1.65, -1.65, -0.55], clamp);
    z = interpolate(frame, [100, 125], [0.2, 1.05], clamp);
    y = frame >= 100 && frame < 114 ? Math.sin(((frame - 100) / 14) * Math.PI) * 0.65 : 0;
    scaleX = frame >= 100 && frame < 108 ? 0.85 : 1;
    scaleY = frame >= 100 && frame < 108 ? 1.18 : 1;
    holding = 'orb';
    face = frame >= 98 ? 'panicked' : 'smug';
    strideAmp = 0.1;
    bandanaWhip = frame >= 100 ? 0.8 : 0.2;
  } else if (frame < 185) {
    // Shot 4: Full-speed sprint cleanly in front of pedestal, ahead of boulder!
    x = interpolate(frame, [125, 185], [-0.55, 2.1], { ...clamp, easing: Easing.in(Easing.quad) });
    z = 1.05;
    y = Math.abs(Math.sin(frame * 0.58)) * 0.24;
    torsoPitch = 0.42;
    stridePhase = frame * 0.72;
    strideAmp = 1.0;
    armReach = 0.25;
    holding = 'orb';
    face = 'panicked';
    bandanaWhip = 1.0;
  } else if (frame < 245) {
    // Shot 5: Side-profile crouch anticipation -> HUGE parabolic chasm leap!
    z = interpolate(frame, [185, 195], [1.05, 0.2], clamp);
    if (frame < 198) {
      x = interpolate(frame, [185, 198], [1.85, 2.15], clamp);
      scaleX = 1.22;
      scaleY = 0.78;
      torsoPitch = 0.45;
      strideAmp = 0.15;
      face = 'focused';
      holding = 'orb';
      bandanaWhip = 0.6;
    } else if (frame < 232) {
      const t = (frame - 198) / 34;
      x = interpolate(t, [0, 1], [2.15, 6.85], clamp);
      y = Math.sin(t * Math.PI) * 3.1;
      scaleX = 0.84;
      scaleY = 1.18;
      torsoPitch = interpolate(t, [0, 0.5, 1], [-0.25, 0.12, 0.42], clamp);
      stridePhase = frame * 0.55;
      strideAmp = 0.9;
      armReach = 0.9;
      face = 'panicked';
      holding = 'orb';
      bandanaWhip = 1.0;
    } else {
      x = 6.85;
      y = 0;
      scaleX = 1.22;
      scaleY = 0.78;
      torsoPitch = 0.3;
      strideAmp = 0.15;
      face = 'focused';
      holding = 'orb';
    }
  } else if (frame < 305) {
    // Shot 6: Recover & kick the portcullis lever at f285!
    x = interpolate(frame, [245, 275, 288, 305], [6.85, 7.8, 8.2, 8.0], clamp);
    strideAmp = frame < 275 ? 0.8 : 0.25;
    stridePhase = frame * 0.5;
    armReach = frame >= 280 && frame <= 295 ? 1.0 : 0.2;
    torsoPitch = frame >= 280 && frame <= 295 ? -0.22 : 0.18;
    face = 'focused';
    holding = 'orb';
    bandanaWhip = 0.85;
  } else if (frame < 365) {
    // Shot 7: Brace during massive boulder smash impact!
    x = 8.4;
    scaleX = frame >= 315 && frame <= 325 ? 1.18 : 1;
    scaleY = frame >= 315 && frame <= 325 ? 0.82 : 1;
    torsoPitch = -0.15;
    strideAmp = 0.05;
    armReach = 0.4;
    face = frame < 345 ? 'panicked' : 'smug';
    holding = 'orb';
    bandanaWhip = frame < 340 ? 1.0 : 0.3;
  } else if (frame < 425) {
    // Shot 8: Cocky victory walk + tossing orb!
    x = interpolate(frame, [365, 425], [8.4, 9.8], clamp);
    stridePhase = frame * 0.24;
    strideAmp = 0.45;
    armReach = 0.3 + Math.abs(Math.sin(frame * 0.2)) * 0.45;
    torsoPitch = -0.05;
    face = 'triumphant';
    holding = 'orb';
    bandanaWhip = 0.2;
  } else {
    // Shot 9: Hidden trap tile triggers -> ROCKET LAUNCH punchline!
    x = 9.8;
    if (frame < 440) {
      torsoPitch = -0.12;
      strideAmp = 0.05;
      face = 'triumphant';
      holding = 'orb';
    } else {
      const t = (frame - 440) / 40;
      y = t * t * 18;
      scaleX = 0.72;
      scaleY = 1.42;
      torsoPitch = 0;
      strideAmp = 0.9;
      stridePhase = frame * 0.9;
      face = 'rocket';
      holding = 'none';
      bandanaWhip = 1.0;
    }
  }

  return { x, y, z, scaleX, scaleY, torsoPitch, stridePhase, strideAmp, armReach, face, holding, bandanaWhip };
}

// 9-Shot Deterministic Camera Director
const CameraDirector: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const exp = sampleExplorer(frame);

  // Hitstop & impact shake windows
  const shakeTrap = frame >= 100 && frame <= 116 ? (1 - (frame - 100) / 16) * 0.38 : 0;
  const shakeSmash = frame >= 315 && frame <= 338 ? (1 - (frame - 315) / 23) * 0.55 : 0;
  const shakeAmt = Math.max(shakeTrap, shakeSmash);
  const sx = (random(`rcx-${frame}`) - 0.5) * shakeAmt;
  const sy = (random(`rcy-${frame}`) - 0.5) * shakeAmt;

  let cx = 0;
  let cy = 3.2;
  let cz = 9.5;
  let lx = 0;
  let ly = 1.4;
  let lz = 0;
  let fov = 54;

  if (frame < 45) {
    // Shot 1: Wide Establishing Dolly-In
    cx = interpolate(frame, [0, 45], [-2.2, -0.4], clamp);
    cy = interpolate(frame, [0, 45], [3.6, 2.4], clamp);
    cz = interpolate(frame, [0, 45], [10.8, 7.6], clamp);
    lx = interpolate(frame, [0, 45], [-1.8, -0.6], clamp);
    ly = 1.6;
  } else if (frame < 85) {
    // Shot 2: Tight Close-Up on Orb Swap (full head & body framed cleanly!)
    cx = -0.9;
    cy = 1.95;
    cz = interpolate(frame, [45, 85], [6.4, 5.7], clamp);
    lx = -0.9;
    ly = 1.65;
    fov = 48;
  } else if (frame < 125) {
    // Shot 3: Low-Angle Pedestal & Giant Boulder Reveal
    cx = -2.8;
    cy = 1.4;
    cz = interpolate(frame, [85, 125], [6.5, 8.8], clamp);
    lx = -1.6;
    ly = 2.1;
    fov = 60;
  } else if (frame < 185) {
    // Shot 4: Front-Chase Tracking Shot
    cx = exp.x + 2.8;
    cy = 2.5;
    cz = 6.2;
    lx = exp.x - 1.5;
    ly = 1.9;
    fov = 58;
  } else if (frame < 245) {
    // Shot 5: Side-Profile Chasm Leap Tracking
    cx = exp.x + 0.6;
    cy = 2.8 + exp.y * 0.35;
    cz = 9.4;
    lx = exp.x + 0.6;
    ly = 1.4 + exp.y * 0.5;
    fov = 54;
  } else if (frame < 305) {
    // Shot 6: High-Angle Dramatic Lever Shot
    cx = 7.4;
    cy = 5.4;
    cz = 7.8;
    lx = 6.6;
    ly = 1.2;
    fov = 56;
  } else if (frame < 365) {
    // Shot 7: Heroic Low-Angle Portcullis Smash + FOV Punch!
    cx = 8.8;
    cy = 1.9;
    cz = 8.8;
    lx = 6.9;
    ly = 2.2;
    fov = 54 + (frame >= 315 && frame <= 328 ? interpolate(frame, [315, 318, 328], [10, 8, 0], clamp) : 0);
  } else if (frame < 425) {
    // Shot 8: Medium Victory Shot
    cx = exp.x + 0.4;
    cy = 2.3;
    cz = 6.2;
    lx = exp.x;
    ly = 1.7;
    fov = 48;
  } else {
    // Shot 9: Fast Zoom-Out Punchline Twist
    cx = 9.8;
    cy = interpolate(frame, [425, 480], [2.4, 4.6], clamp);
    cz = interpolate(frame, [425, 480], [6.8, 12.2], clamp);
    lx = 9.8;
    ly = interpolate(frame, [425, 480], [1.6, 3.2], clamp);
    fov = 54;
  }

  camera.position.set(cx + sx, cy + sy, cz);
  camera.lookAt(lx, ly, lz);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

export const RelicWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => createRelicTextures(), []);
  useEffect(() => () => tex.dispose(), [tex]);

  // Freeze visual action 2 frames during hitstop at f316-317
  const animFrame = frame >= 316 && frame <= 317 ? 315 : frame;
  const exp = sampleExplorer(animFrame);

  // Pedestal state
  const pedestalDrop = frame >= 98 ? Math.min(0.28, (frame - 98) * 0.05) : 0;
  const orbOnPedestal = frame < 62;
  const brickOnPedestal = frame >= 62 && frame < 100;

  // Giant rolling bronze boulder path (stops flush against left face of gate at x=4.10!)
  const boulderVisible = frame >= 102 && frame < 318;
  const boulderX =
    frame < 185
      ? interpolate(frame, [102, 185], [-6.6, -2.5], clamp)
      : frame < 245
        ? interpolate(frame, [185, 245], [-2.5, 1.8], clamp)
        : interpolate(frame, [245, 315], [1.8, 4.1], clamp);
  const boulderY =
    frame < 245
      ? 2.05
      : 2.05 + Math.sin(((frame - 245) / 70) * Math.PI) * 1.15;
  const boulderRotZ = -boulderX * 0.9;

  // Stone Portcullis Gate slamming down at f315
  const gateY =
    frame < 286
      ? 7.8
      : interpolate(frame, [286, 315], [7.8, 2.3], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        });

  // Smash VFX burst at f315+
  const smashT = frame >= 315 ? Math.min(1, (frame - 315) / 38) : 0;

  // Twist orb falling with damped bounce physics onto right pedestal
  const twistOrbY = (() => {
    if (frame < 442) return -10;
    const t = (frame - 442) / 36;
    return 1.55 + Math.abs(Math.sin(t * Math.PI * 2.5)) * Math.max(0, 1 - t) * 2.6;
  })();

  // Floor lever angle in Shot 6
  const leverAngle = interpolate(frame, [283, 290], [0.55, -0.65], clamp);

  return (
    <>
      <color attach="background" args={['#2a1b3d']} />
      <fog attach="fog" args={['#4c2444', 18, 52]} />
      <CameraDirector frame={frame} />

      {/* Brightened Three-Point + Purple Rim + Warm Lava Lighting */}
      <ambientLight intensity={0.72} color="#fed7aa" />
      <directionalLight position={[10, 16, 10]} intensity={1.7} color="#fff7ed" castShadow />
      <directionalLight position={[-12, 8, -8]} intensity={1.45} color="#c084fc" />
      <pointLight position={[4, -2, 0]} intensity={6.0} color="#f97316" distance={22} />
      <pointLight position={[-0.2, 2.2, 0.8]} intensity={2.4} color="#34d399" distance={8} />

      {/* Glowing Lava Chasm Below */}
      <mesh position={[4, -5.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 40]} />
        <meshBasicMaterial map={tex.lava} />
      </mesh>

      {/* Left Temple Bridge Span (x: -10 .. +2.2) */}
      <mesh position={[-3.9, -0.75, 0]} receiveShadow>
        <boxGeometry args={[12.2, 1.5, 4.4]} />
        <meshStandardMaterial map={tex.sandstone} roughness={0.82} />
      </mesh>

      {/* Right Temple Bridge Span (x: +6.2 .. +16) */}
      <mesh position={[11.1, -0.75, 0]} receiveShadow>
        <boxGeometry args={[9.8, 1.5, 4.4]} />
        <meshStandardMaterial map={tex.sandstone} roughness={0.82} />
      </mesh>

      {/* Massive Obsidian & Bronze Temple Back Walls */}
      <mesh position={[-9.5, 4.2, -3.5]}>
        <boxGeometry args={[4, 10, 6]} />
        <meshStandardMaterial map={tex.obsidian} roughness={0.6} />
      </mesh>
      <mesh position={[1.5, 5.2, -6.5]}>
        <boxGeometry args={[28, 12, 2]} />
        <meshStandardMaterial map={tex.obsidian} roughness={0.75} />
      </mesh>

      {/* Ornate Bronze Pillars + Warm Glowing Wall Torches */}
      {[-5.8, -0.2, 6.9, 12.2].map((px, i) => (
        <group key={i} position={[px, 0, -2.5]}>
          <mesh position={[0, 3.6, 0]} castShadow>
            <boxGeometry args={[1.1, 7.6, 1.1]} />
            <meshStandardMaterial map={tex.bronze} metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 3.2, 0.65]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#fde047' : '#fb923c'} />
          </mesh>
          <pointLight position={[0, 3.2, 1.1]} intensity={1.6} color="#fb923c" distance={8} />
        </group>
      ))}

      {/* Central Relic Pressure Pedestal */}
      <group position={[-0.2, -pedestalDrop, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.35, 1.1, 1.35]} />
          <meshStandardMaterial map={tex.bronze} metalness={0.5} roughness={0.4} />
        </mesh>
        {frame >= 98 && (
          <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.72, 24]} />
            <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* Glowing Emerald Relic Orb on Pedestal */}
      {orbOnPedestal && (
        <mesh position={[-0.2, 1.65 + Math.sin(frame * 0.14) * 0.08, 0]}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={1.6}
            roughness={0.15}
            metalness={0.2}
          />
        </mesh>
      )}

      {/* Wooden Decoy Brick on Pedestal */}
      {brickOnPedestal && (
        <mesh position={[-0.2, 1.36, 0]} rotation={[0, 0, frame >= 95 ? 0.25 : 0]}>
          <boxGeometry args={[0.65, 0.42, 0.55]} />
          <meshStandardMaterial map={tex.wood} roughness={0.85} />
        </mesh>
      )}

      {/* Giant Spiked Textured Bronze Boulder */}
      {boulderVisible && (
        <group position={[boulderX, boulderY, 0]} rotation={[0, 0, boulderRotZ]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[2.05, 1]} />
            <meshStandardMaterial map={tex.bronze} metalness={0.62} roughness={0.34} />
          </mesh>
          {/* Spikes around boulder */}
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0]}
                rotation={[0, 0, a - Math.PI / 2]}
              >
                <coneGeometry args={[0.32, 0.72, 6]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 3D Floor Lever for Shot 6 (kicked at f285!) */}
      <group position={[8.55, 0, 0.25]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.75, 0.4, 0.55]} />
          <meshStandardMaterial map={tex.bronze} metalness={0.55} roughness={0.35} />
        </mesh>
        <group position={[0, 0.35, 0]} rotation={[0, 0, leverAngle]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 1.1, 8]} />
            <meshStandardMaterial map={tex.wood} roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.12, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
          </mesh>
        </group>
      </group>
      {frame >= 285 && frame <= 296 && (
        <mesh position={[8.55, 1.05, 0.35]} scale={0.3 + (frame - 285) * 0.12}>
          <ringGeometry args={[0.25, 0.55, 16]} />
          <meshBasicMaterial color="#fde047" transparent opacity={1 - (frame - 285) / 11} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Stone Portcullis Gate with 3 Dark-Iron Reinforcement Bands */}
      <group position={[6.75, gateY, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 5.2, 4.6]} />
          <meshStandardMaterial map={tex.sandstone} roughness={0.75} />
        </mesh>
        {[-1.5, 0, 1.5].map((by, bi) => (
          <mesh key={bi} position={[0, by, 0]}>
            <boxGeometry args={[0.98, 0.28, 4.7]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Smash Shockwave + 24 Parabolic Bronze/Stone Debris Shards */}
      {smashT > 0 && smashT < 1 && (
        <>
          <mesh
            position={[5.65, 2.0, 0.4]}
            scale={0.4 + smashT * 4.2}
          >
            <torusGeometry args={[0.9, 0.14 * (1 - smashT), 10, 32]} />
            <meshBasicMaterial color="#fde047" transparent opacity={1 - smashT} />
          </mesh>
          {Array.from({ length: 24 }).map((_, i) => {
            const t = smashT * 1.3;
            const vx = (random(`dx-${i}`) - 0.5) * 9.5;
            const vy = 3.5 + random(`dy-${i}`) * 7.5;
            const vz = (random(`dz-${i}`) - 0.5) * 6.5;
            return (
              <mesh
                key={i}
                position={[5.65 + vx * t, 2.0 + vy * t - 0.5 * 14 * t * t, vz * t]}
                rotation={[t * 6 + i, t * 4, i]}
              >
                <dodecahedronGeometry args={[0.24 + (i % 3) * 0.08, 0]} />
                <meshStandardMaterial
                  map={i % 2 === 0 ? tex.bronze : tex.sandstone}
                  metalness={i % 2 === 0 ? 0.6 : 0.1}
                />
              </mesh>
            );
          })}
        </>
      )}

      {/* Rising Lava Embers */}
      {Array.from({ length: 14 }).map((_, i) => {
        const ey = -4.2 + (((frame * 0.08 + i * 0.9) % 8.5));
        const ex = -6 + ((i * 1.85) % 18);
        const ez = -2.2 + ((i * 1.1) % 4.5);
        return (
          <mesh key={i} position={[ex, ey, ez]}>
            <sphereGeometry args={[0.07, 6, 6]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#fde047' : '#f97316'} />
          </mesh>
        );
      })}

      {/* Second Small Bronze Pedestal for Twist Orb */}
      <mesh position={[9.8, 0.52, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 1.04, 1.05]} />
        <meshStandardMaterial map={tex.bronze} metalness={0.5} roughness={0.4} />
      </mesh>

      {/* 6-Puff Layered Cartoon Smoke Cloud on Rocket Launch (f440+) */}
      {frame >= 440 && (() => {
        const st = Math.min(1, (frame - 440) / 32);
        const puffs: [number, number, number, number][] = [
          [0, 0.5, 0.1, 0.65],
          [-0.65, 0.65, 0.3, 0.52],
          [0.62, 0.72, -0.1, 0.55],
          [-0.35, 1.15, -0.2, 0.48],
          [0.38, 1.25, 0.25, 0.5],
          [0, 1.6, 0.05, 0.44],
        ];
        return (
          <group position={[9.8, 0, 0.2]}>
            {frame <= 448 && (
              <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.6 + st * 4}>
                <ringGeometry args={[0.35, 0.65, 24]} />
                <meshBasicMaterial color="#fb923c" transparent opacity={1 - (frame - 440) / 8} side={THREE.DoubleSide} />
              </mesh>
            )}
            {puffs.map(([px, py, pz, r], idx) => (
              <mesh
                key={idx}
                position={[px * (0.7 + st * 1.4), py + st * 0.9, pz]}
                scale={0.6 + st * 1.1}
              >
                <sphereGeometry args={[r, 12, 12]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? '#f8fafc' : '#fef3c7'}
                  roughness={0.95}
                  transparent
                  opacity={Math.max(0, 1 - st)}
                />
              </mesh>
            ))}
          </group>
        );
      })()}

      {/* Twist Orb bouncing onto right pedestal */}
      {frame >= 442 && (
        <mesh position={[9.8, twistOrbY, 0.2]}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={1.6}
            roughness={0.15}
          />
        </mesh>
      )}

      {/* Articulated 2D Expressive Explorer */}
      <ArticulatedRick3D
        position={[exp.x, exp.y, exp.z]}
        groundY={0}
        facing={1}
        scale={1.08}
        scaleX={exp.scaleX}
        scaleY={exp.scaleY}
        torsoPitch={exp.torsoPitch}
        stridePhase={exp.stridePhase}
        strideAmp={exp.strideAmp}
        armReach={exp.armReach}
        face={exp.face}
        holding={exp.holding}
        bandanaWhip={exp.bandanaWhip}
        showShadow={exp.x <= 2.18 || exp.x >= 6.22}
      />
    </>
  );
};
