export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const sec = (seconds: number): number => Math.round(seconds * FPS);

export interface BeatGrid {
  bpm: number;
  offsetFrames?: number;
  drops?: number[];
}

/**
 * Returns a 0..1 pulse that peaks on each beat and decays exponentially.
 */
export const beatPulse = (
  frame: number,
  bpm: number,
  offsetFrames = 0,
  decay = 6
): number => {
  const framesPerBeat = (60 / bpm) * FPS;
  const rel = frame - offsetFrames;
  if (rel < 0) return 0;
  const phase = (rel % framesPerBeat) / framesPerBeat;
  return Math.exp(-phase * decay);
};

/**
 * Returns the nearest drop frame and signed distance in frames, or null if no drops.
 */
export const nearestDrop = (
  frame: number,
  drops: number[]
): { dropFrame: number; distance: number } | null => {
  if (!drops || drops.length === 0) return null;
  let best = drops[0];
  let bestDist = Math.abs(frame - best);
  for (let i = 1; i < drops.length; i++) {
    const d = Math.abs(frame - drops[i]);
    if (d < bestDist) {
      best = drops[i];
      bestDist = d;
    }
  }
  return { dropFrame: best, distance: frame - best };
};

/**
 * True when the current frame is within `windowFrames` after (or around) a drop.
 */
export const isOnDrop = (
  frame: number,
  drops: number[],
  windowFrames = 8
): boolean => {
  const nearest = nearestDrop(frame, drops);
  if (!nearest) return false;
  return nearest.distance >= 0 && nearest.distance <= windowFrames;
};
