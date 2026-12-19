import { useMemo } from 'react';
import * as THREE from 'three';
import type { R6FaceId } from './types';

export function getR6FaceSvg(face: R6FaceId): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><text x="64" y="64" text-anchor="middle">${face}</text></svg>`;
}

export function getR6FaceDataUrl(face: R6FaceId): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(getR6FaceSvg(face))}`;
}

function drawFaceToCanvas(face: R6FaceId): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.Texture();

  ctx.clearRect(0, 0, 256, 256);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawEye = (cx: number, cy: number, rx = 14, ry = 18) => {
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 6, 5, 0, Math.PI * 2);
    ctx.fill();
  };

  if (face === 'idle') {
    drawEye(88, 108);
    drawEye(168, 108);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(96, 168);
    ctx.quadraticCurveTo(128, 192, 160, 168);
    ctx.stroke();
  } else if (face === 'smirk') {
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(68, 82);
    ctx.lineTo(106, 90);
    ctx.moveTo(150, 90);
    ctx.lineTo(188, 78);
    ctx.stroke();
    drawEye(88, 114, 13, 16);
    drawEye(168, 114, 13, 16);
    ctx.beginPath();
    ctx.moveTo(96, 172);
    ctx.quadraticCurveTo(136, 188, 170, 156);
    ctx.stroke();
  } else if (face === 'determined') {
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(62, 74);
    ctx.lineTo(110, 96);
    ctx.moveTo(194, 74);
    ctx.lineTo(146, 96);
    ctx.stroke();
    drawEye(88, 120, 14, 17);
    drawEye(168, 120, 14, 17);
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(92, 176);
    ctx.lineTo(164, 168);
    ctx.stroke();
  } else if (face === 'shocked') {
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(66, 70);
    ctx.quadraticCurveTo(88, 56, 106, 74);
    ctx.moveTo(150, 74);
    ctx.quadraticCurveTo(168, 56, 190, 70);
    ctx.stroke();
    for (const cx of [88, 168]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, 112, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(cx, 112, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(128, 178, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (face === 'impact') {
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(66, 88);
    ctx.lineTo(104, 108);
    ctx.lineTo(66, 128);
    ctx.moveTo(190, 88);
    ctx.lineTo(152, 108);
    ctx.lineTo(190, 128);
    ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(84, 172);
    ctx.lineTo(106, 162);
    ctx.lineTo(128, 176);
    ctx.lineTo(150, 162);
    ctx.lineTo(172, 172);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(72, 92);
    ctx.lineTo(104, 124);
    ctx.moveTo(104, 92);
    ctx.lineTo(72, 124);
    ctx.moveTo(152, 92);
    ctx.lineTo(184, 124);
    ctx.moveTo(184, 92);
    ctx.lineTo(152, 124);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const textureCache = new Map<R6FaceId, THREE.Texture>();

export function useR6FaceTexture(face: R6FaceId): THREE.Texture {
  return useMemo(() => {
    const cached = textureCache.get(face);
    if (cached) return cached;
    const tex = drawFaceToCanvas(face);
    textureCache.set(face, tex);
    return tex;
  }, [face]);
}
