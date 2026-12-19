import { random } from 'remotion';

export function cameraShake(
  frame: number,
  impactFrame: number,
  amplitude = 14,
  decayFrames = 8,
  seed = 'stickman-shake'
): { x: number; y: number } {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > decayFrames) return { x: 0, y: 0 };
  const falloff = 1 - dt / decayFrames;
  const rx = (random(`${seed}-x-${frame}`) - 0.5) * 2;
  const ry = (random(`${seed}-y-${frame}`) - 0.5) * 2;
  return {
    x: rx * amplitude * falloff,
    y: ry * amplitude * falloff,
  };
}
