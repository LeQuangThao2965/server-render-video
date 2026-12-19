import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export type ExplorerFace =
  | 'sneaky'
  | 'focused'
  | 'smug'
  | 'panicked'
  | 'triumphant'
  | 'rocket';

export interface ArticulatedRick3DProps {
  position: [number, number, number];
  groundY?: number;
  facing?: 1 | -1;
  rotationY?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  torsoPitch?: number; // radians
  stridePhase?: number; // continuous radians for real running/walking cycle
  strideAmp?: number; // 0 = standing, 1 = full sprint
  armReach?: number; // 0..1 forward reach
  face: ExplorerFace;
  holding?: 'none' | 'brick' | 'orb';
  bandanaWhip?: number; // -1..1 wind lag
  showShadow?: boolean;
}

export const ArticulatedRick3D: React.FC<ArticulatedRick3DProps> = ({
  position,
  groundY = 0,
  facing = 1,
  rotationY = 0,
  scale = 1,
  scaleX = 1,
  scaleY = 1,
  torsoPitch = 0,
  stridePhase = 0,
  strideAmp = 0,
  armReach = 0,
  face,
  holding = 'none',
  bandanaWhip = 0,
  showShadow = true,
}) => {
  // Quantize to ~0.12 steps for crisp 30fps redraws without GC spikes
  const qStride = Math.round(stridePhase * 8) / 8;
  const qAmp = Math.round(strideAmp * 10) / 10;
  const qReach = Math.round(armReach * 10) / 10;
  const qPitch = Math.round(torsoPitch * 20) / 20;
  const qWhip = Math.round(bandanaWhip * 10) / 10;

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 512, 640);
      ctx.save();
      ctx.translate(256, 460);
      ctx.scale(facing, 1);
      ctx.rotate(qPitch);

      const hipY = -30;
      const thighLen = 78;
      const shinLen = 76;

      // Two-segment articulated leg helper
      const drawLeg = (phaseOffset: number, back: boolean) => {
        const swing = Math.sin(qStride + phaseOffset) * 0.92 * qAmp;
        const kneeLift = Math.max(0, Math.cos(qStride + phaseOffset)) * 0.95 * qAmp;
        const hipX = back ? -14 : 14;
        const kx = hipX + Math.sin(swing) * thighLen;
        const ky = hipY + Math.cos(swing) * thighLen;
        const fx = kx + Math.sin(swing - kneeLift) * shinLen;
        const fy = ky + Math.cos(swing - kneeLift) * shinLen;

        ctx.strokeStyle = back ? '#1e293b' : '#050814';
        ctx.lineWidth = back ? 18 : 22;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kx, ky);
        ctx.lineTo(fx, fy);
        ctx.stroke();

        // Boot
        ctx.fillStyle = back ? '#451a03' : '#78350f';
        ctx.strokeStyle = '#050814';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(fx + 10, fy, 18, 10, swing * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };

      // Back leg
      drawLeg(Math.PI, true);

      // Flowing crimson bandana tail behind neck
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, -184);
      ctx.quadraticCurveTo(
        -95 - qWhip * 35,
        -196 - qWhip * 22,
        -150 - qWhip * 52,
        -155 - qWhip * 38,
      );
      ctx.stroke();

      // Torso (explorer jacket + leather satchel strap)
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#050814';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.roundRect(-52, -186, 104, 162, 28);
      ctx.fill();
      ctx.stroke();

      // Diagonal leather satchel strap
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-36, -180);
      ctx.lineTo(36, -32);
      ctx.stroke();

      // Brass belt buckle
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#050814';
      ctx.lineWidth = 6;
      ctx.fillRect(-18, -48, 36, 20);
      ctx.strokeRect(-18, -48, 36, 20);

      // Front leg
      drawLeg(0, false);

      // Articulated 2-segment arm helper
      const drawArm = (phaseOffset: number, isFront: boolean) => {
        const swing =
          -Math.sin(qStride + phaseOffset) * 0.85 * qAmp + (isFront ? -qReach * 1.45 : 0.25 * qReach);
        const sx = isFront ? 28 : -28;
        const sy = -152;
        const ex = sx + Math.sin(swing) * 58;
        const ey = sy + Math.cos(swing) * 58;
        const bend = isFront ? -0.55 - qReach * 0.35 : -0.45;
        const hx = ex + Math.sin(swing + bend) * 56;
        const hy = ey + Math.cos(swing + bend) * 56;

        ctx.strokeStyle = isFront ? '#050814' : '#1e293b';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        if (isFront && holding === 'brick') {
          ctx.fillStyle = '#92400e';
          ctx.strokeStyle = '#050814';
          ctx.lineWidth = 7;
          ctx.fillRect(hx - 24, hy - 18, 48, 36);
          ctx.strokeRect(hx - 24, hy - 18, 48, 36);
        } else if (isFront && holding === 'orb') {
          const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 34);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.45, '#34d399');
          g.addColorStop(1, '#059669');
          ctx.fillStyle = g;
          ctx.strokeStyle = '#064e3b';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(hx, hy, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      };

      drawArm(Math.PI, false);
      drawArm(0, true);

      // Expressive Round Head
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#050814';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(0, -278, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crimson headband / bandana across forehead
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#050814';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.roundRect(-88, -338, 176, 32, 12);
      ctx.fill();
      ctx.stroke();

      // Faces
      if (face === 'panicked' || face === 'rocket') {
        // Huge panic eyes + screaming mouth
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#050814';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(-20, -278, 22, 0, Math.PI * 2);
        ctx.arc(30, -278, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#050814';
        ctx.beginPath();
        ctx.arc(-16, -278, 7, 0, Math.PI * 2);
        ctx.arc(34, -278, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(10, -228, 24, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sweat drop
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-58, -296, 11, 0, Math.PI * 2);
        ctx.fill();
      } else if (face === 'focused') {
        ctx.fillStyle = '#050814';
        ctx.beginPath();
        ctx.arc(-12, -278, 10, 0, Math.PI * 2);
        ctx.arc(36, -278, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#050814';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(-34, -304);
        ctx.lineTo(8, -292);
        ctx.moveTo(58, -304);
        ctx.lineTo(18, -292);
        ctx.moveTo(-6, -236);
        ctx.lineTo(36, -238);
        ctx.stroke();
      } else if (face === 'smug' || face === 'triumphant') {
        ctx.fillStyle = '#050814';
        ctx.beginPath();
        ctx.arc(-12, -280, 10, 0, Math.PI * 2);
        ctx.arc(36, -280, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#050814';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(16, -252, 34, 0.12 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else {
        // sneaky
        ctx.fillStyle = '#050814';
        ctx.beginPath();
        ctx.ellipse(-10, -280, 12, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(36, -280, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#050814';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(-6, -242);
        ctx.quadraticCurveTo(18, -226, 40, -244);
        ctx.stroke();
      }

      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [facing, qStride, qAmp, qReach, qPitch, qWhip, face, holding]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const airHeight = Math.max(0, position[1] - groundY);
  const shadowScale = Math.max(0.25, 1 - airHeight * 0.12);

  return (
    <group>
      {/* Dynamic ground-tracking contact shadow (hidden over empty chasm) */}
      {showShadow && (
        <mesh
          position={[position[0], groundY + 0.03, position[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[shadowScale * scale, shadowScale * scale, 1]}
        >
          <circleGeometry args={[0.72, 24]} />
          <meshBasicMaterial
            color="#050814"
            transparent
            opacity={Math.max(0.12, 0.45 - airHeight * 0.05)}
          />
        </mesh>
      )}
      {/* Articulated character plane */}
      <mesh
        position={[position[0], position[1] + 1.45 * scale * scaleY, position[2]]}
        rotation={[0, rotationY, 0]}
        scale={[scale * scaleX, scale * scaleY, 1]}
      >
        <planeGeometry args={[2.55, 3.2]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
