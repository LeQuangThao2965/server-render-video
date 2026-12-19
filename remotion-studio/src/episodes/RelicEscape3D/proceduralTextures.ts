import * as THREE from 'three';

function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export interface RelicTextures {
  sandstone: THREE.CanvasTexture;
  bronze: THREE.CanvasTexture;
  obsidian: THREE.CanvasTexture;
  lava: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  dispose: () => void;
}

export function createRelicTextures(): RelicTextures {
  const sandstone = makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#c27b48';
      ctx.fillRect(0, 0, w, h);
      // Horizontal carved brick rows
      const rowH = 64;
      for (let r = 0; r < h / rowH; r++) {
        const y = r * rowH;
        const offset = (r % 2) * 64;
        for (let c = -1; c < 3; c++) {
          const x = c * 128 + offset;
          const shade = (r * 7 + c * 13) % 3;
          ctx.fillStyle =
            shade === 0 ? '#d28952' : shade === 1 ? '#b86f3e' : '#c87e49';
          ctx.fillRect(x + 3, y + 3, 122, rowH - 6);
          ctx.fillStyle = 'rgba(255, 224, 180, 0.14)';
          ctx.fillRect(x + 3, y + 3, 122, 8);
          ctx.strokeStyle = '#5c3118';
          ctx.lineWidth = 4;
          ctx.strokeRect(x + 2, y + 2, 124, rowH - 4);
        }
      }
      // Subtle grit speckles
      for (let i = 0; i < 220; i++) {
        const sx = (i * 73) % w;
        const sy = (i * 41) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(60,30,10,0.2)' : 'rgba(255,235,200,0.16)';
        ctx.fillRect(sx, sy, 3, 3);
      }
    },
    3,
    1,
  );

  const bronze = makeTex(
    256,
    256,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#925d27');
      grad.addColorStop(0.5, '#b87f3a');
      grad.addColorStop(1, '#5d3917');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Ornate carved bands
      ctx.strokeStyle = '#3b2109';
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 4;
      ctx.strokeRect(32, 32, w - 64, h - 64);
      // Geometric runes
      for (let i = 0; i < 4; i++) {
        const cx = 64 + i * 42;
        ctx.beginPath();
        ctx.moveTo(cx, 90);
        ctx.lineTo(cx + 12, 128);
        ctx.lineTo(cx, 166);
        ctx.lineTo(cx - 12, 128);
        ctx.closePath();
        ctx.strokeStyle = i % 2 === 0 ? '#5eead4' : '#fbbf24';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      // Rivets
      ctx.fillStyle = '#fef3c7';
      for (const rx of [22, w - 22]) {
        for (const ry of [22, h / 2, h - 22]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    1,
    1,
  );

  const obsidian = makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#18182b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#090912';
      ctx.lineWidth = 6;
      for (let r = 0; r < 4; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * 64);
        ctx.lineTo(w, r * 64);
        ctx.stroke();
      }
      // Subtle purple crack sheen
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, 10);
      ctx.lineTo(95, 78);
      ctx.lineTo(140, 62);
      ctx.lineTo(210, 190);
      ctx.stroke();
    },
    2,
    2,
  );

  const lava = makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        const cx = (i * 59) % w;
        const cy = (i * 97) % h;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.4, '#f97316');
        g.addColorStop(1, 'rgba(127,29,29,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 52, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    4,
    2,
  );

  const wood = makeTex(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#854d27';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(60,25,8,0.25)' : 'rgba(220,160,90,0.12)';
        ctx.fillRect(0, i * 13, w, 5);
      }
      ctx.strokeStyle = '#3b1c0a';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    },
    1,
    1,
  );

  return {
    sandstone,
    bronze,
    obsidian,
    lava,
    wood,
    dispose: () => {
      sandstone.dispose();
      bronze.dispose();
      obsidian.dispose();
      lava.dispose();
      wood.dispose();
    },
  };
}
