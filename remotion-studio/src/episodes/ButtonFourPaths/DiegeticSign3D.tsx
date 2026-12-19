import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface DiegeticSign3DProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  lines: string[];
  bgColor?: string;
  borderColor?: string;
  textColor?: string;
  glow?: boolean;
  width?: number;
  height?: number;
  postHeight?: number;
}

export const DiegeticSign3D: React.FC<DiegeticSign3DProps> = ({
  position,
  rotation = [0, 0, 0],
  lines,
  bgColor = '#fef3c7',
  borderColor = '#0f172a',
  textColor = '#0f172a',
  glow = false,
  width = 2.2,
  height = 1.05,
  postHeight = 1.9,
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 512, 256);

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, 494, 238);

      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const lineCount = Math.max(1, lines.length);
      const fontSize = lineCount === 1 ? 74 : 58;
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const startY = 128 - ((lineCount - 1) * 68) / 2;
      lines.forEach((line, i) => {
        ctx.fillText(line, 256, startY + i * 68, 440);
      });
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [bgColor, borderColor, textColor, lines.join('|')]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <group position={position} rotation={rotation}>
      {/* Support Post */}
      <mesh position={[0, postHeight / 2, -0.06]} castShadow>
        <boxGeometry args={[0.14, postHeight, 0.14]} />
        <meshStandardMaterial color="#3f2e21" roughness={0.85} />
      </mesh>
      {/* Sign Backing */}
      <mesh position={[0, postHeight, -0.02]} castShadow>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.08]} />
        <meshStandardMaterial
          color={borderColor}
          roughness={0.5}
          emissive={glow ? borderColor : '#000000'}
          emissiveIntensity={glow ? 0.8 : 0}
        />
      </mesh>
      {/* Sign Face */}
      <mesh position={[0, postHeight, 0.03]}>
        <planeGeometry args={[width, height]} />
        {glow ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial map={texture} roughness={0.45} />
        )}
      </mesh>
    </group>
  );
};
