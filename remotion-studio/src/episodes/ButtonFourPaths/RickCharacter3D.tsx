import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export type RickExpression =
  | 'neutral'
  | 'smug'
  | 'furious'
  | 'sleepy'
  | 'shocked'
  | 'manic';

export type RickHat = 'ranger' | 'tophat' | 'beanie' | 'hardhat' | 'cap';

export interface RickCharacter3DProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  vestColor: string;
  hatColor: string;
  hat: RickHat;
  expression: RickExpression;
  armRaise?: number; // 0 = rest, 1 = high reach, -0.5 = push down
  lean?: number; // radians tilt
  bobY?: number; // vertical bounce in world units
  holding?: 'none' | 'cash' | 'saw' | 'coffee';
  showZzz?: boolean;
  showShadow?: boolean;
}

export const RickCharacter3D: React.FC<RickCharacter3DProps> = ({
  position,
  rotationY = 0,
  scale = 1,
  vestColor,
  hatColor,
  hat,
  expression,
  armRaise = 0,
  lean = 0,
  bobY = 0,
  holding = 'none',
  showZzz = false,
  showShadow = true,
}) => {
  // Quantize animation parameters slightly to keep CanvasTexture smooth and fast
  const qArm = Math.round(armRaise * 10) / 10;
  const qLean = Math.round(lean * 20) / 20;

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 512, 768);
      ctx.save();
      ctx.translate(256, 680);
      ctx.rotate(qLean);
      ctx.translate(-256, -680);

      // Legs (black stick limbs, grounded at y=710)
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Left leg
      ctx.beginPath();
      ctx.moveTo(222, 500);
      ctx.lineTo(205, 608);
      ctx.lineTo(188, 712);
      ctx.stroke();

      // Right leg
      ctx.beginPath();
      ctx.moveTo(290, 500);
      ctx.lineTo(312, 608);
      ctx.lineTo(332, 712);
      ctx.stroke();

      // Torso (vest with thick ink outline)
      ctx.fillStyle = vestColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.roundRect(192, 336, 128, 178, 34);
      ctx.fill();
      ctx.stroke();

      // Shirt buttons
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(256, 384, 7, 0, Math.PI * 2);
      ctx.arc(256, 424, 7, 0, Math.PI * 2);
      ctx.arc(256, 464, 7, 0, Math.PI * 2);
      ctx.fill();

      // Arms
      const rightHandX = 392;
      const rightHandY = 390 - qArm * 125;
      const leftHandX = 122;
      const leftHandY = 408 - qArm * 65;

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 18;
      // Left arm
      ctx.beginPath();
      ctx.moveTo(196, 376);
      ctx.lineTo(148, 405 - qArm * 25);
      ctx.lineTo(leftHandX, leftHandY);
      ctx.stroke();
      // Right arm
      ctx.beginPath();
      ctx.moveTo(316, 376);
      ctx.lineTo(362, 396 - qArm * 60);
      ctx.lineTo(rightHandX, rightHandY);
      ctx.stroke();

      // Optional held prop
      if (holding === 'cash') {
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(rightHandX - 18, rightHandY - 24, 68, 40, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#052e16';
        ctx.font = '900 26px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', rightHandX + 16, rightHandY - 3);
      } else if (holding === 'saw') {
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(rightHandX + 46, rightHandY - 8, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(rightHandX + 46, rightHandY - 8, 16, 0, Math.PI * 2);
        ctx.fill();
      } else if (holding === 'coffee') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(rightHandX - 12, rightHandY - 28, 36, 44, 6);
        ctx.fill();
        ctx.stroke();
      }

      // Round White Head (signature Rick's Clips silhouette)
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(256, 224, 118, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Steam puffs for furious
      if (expression === 'furious') {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        for (const px of [122, 390]) {
          ctx.beginPath();
          ctx.arc(px, 168, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Face Expressions
      const eyeY = 212;
      if (expression === 'sleepy') {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(214, eyeY, 18, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(298, eyeY, 18, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        // Little open snoring mouth
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(256, 270, 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (expression === 'manic') {
        // Glowing red eyes
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(214, eyeY, 22, 0, Math.PI * 2);
        ctx.arc(298, eyeY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(214, eyeY, 8, 0, Math.PI * 2);
        ctx.arc(298, eyeY, 8, 0, Math.PI * 2);
        ctx.fill();
        // Wide manic grin
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(256, 250, 46, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else if (expression === 'shocked') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(214, eyeY, 26, 0, Math.PI * 2);
        ctx.arc(298, eyeY, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(214, eyeY, 8, 0, Math.PI * 2);
        ctx.arc(298, eyeY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(256, 276, 22, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sweat drop
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(340, 178, 12, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // neutral / smug / furious
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(214, eyeY, 13, 0, Math.PI * 2);
        ctx.arc(298, eyeY, 13, 0, Math.PI * 2);
        ctx.fill();

        // Eyebrows
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 12;
        ctx.beginPath();
        if (expression === 'furious') {
          ctx.moveTo(186, 170);
          ctx.lineTo(234, 194);
          ctx.moveTo(326, 170);
          ctx.lineTo(278, 194);
        } else if (expression === 'smug') {
          ctx.moveTo(188, 188);
          ctx.lineTo(236, 182);
          ctx.moveTo(276, 172);
          ctx.lineTo(324, 184);
        } else {
          ctx.moveTo(190, 184);
          ctx.lineTo(236, 184);
          ctx.moveTo(276, 184);
          ctx.lineTo(322, 184);
        }
        ctx.stroke();

        // Mouth
        ctx.beginPath();
        if (expression === 'smug') {
          ctx.arc(262, 248, 36, 0.15 * Math.PI, 0.8 * Math.PI);
        } else if (expression === 'furious') {
          ctx.moveTo(218, 282);
          ctx.lineTo(294, 272);
        } else {
          ctx.moveTo(226, 268);
          ctx.lineTo(286, 268);
        }
        ctx.stroke();
      }

      // Hats
      ctx.fillStyle = hatColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 12;
      if (hat === 'tophat') {
        ctx.beginPath();
        ctx.roundRect(142, 108, 228, 30, 10);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(184, 24, 144, 92, 10);
        ctx.fill();
        ctx.stroke();
      } else if (hat === 'ranger') {
        ctx.beginPath();
        ctx.ellipse(256, 118, 148, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(188, 56, 136, 62, 22);
        ctx.fill();
        ctx.stroke();
      } else if (hat === 'beanie') {
        ctx.beginPath();
        ctx.arc(256, 142, 116, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(256, 28, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (hat === 'hardhat') {
        ctx.beginPath();
        ctx.arc(256, 140, 124, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(128, 126, 256, 22, 10);
        ctx.fill();
        ctx.stroke();
      } else {
        // cap
        ctx.beginPath();
        ctx.arc(256, 138, 116, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(220, 122, 152, 22, 10);
        ctx.fill();
        ctx.stroke();
      }

      // Optional floating Zzz
      if (showZzz) {
        ctx.fillStyle = '#bae6fd';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        ctx.font = '900 54px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('Z', 392, 96);
        ctx.fillText('Z', 392, 96);
        ctx.font = '900 38px system-ui, sans-serif';
        ctx.strokeText('z', 432, 54);
        ctx.fillText('z', 432, 54);
      }

      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [vestColor, hatColor, hat, expression, qArm, qLean, holding, showZzz]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const charHeight = 3.1 * scale;
  const charWidth = 2.06 * scale;

  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Ground Contact Shadow */}
      {showShadow && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.72 * scale, 24]} />
          <meshBasicMaterial color="#050814" transparent opacity={0.42} />
        </mesh>
      )}
      {/* 2D Billboard Character Plane */}
      <mesh position={[0, charHeight / 2 - 0.1 + bobY, 0]}>
        <planeGeometry args={[charWidth, charHeight]} />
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
