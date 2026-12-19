import { FLOOR_Y, type BladeSegment2D, type Easing25D, type FighterPose25D, type RigKeyframe25D } from './rig25dTypes';

import { CLASH_FRAMES_25D } from './choreography25d';

export const DEFAULT_POSE_25D: FighterPose25D = {
  rootX: 220,
  rootY: 1345,
  scale: 1,
  facing: 1,
  bodyRollDeg: 0,
  squashX: 1,
  squashY: 1,
  torsoLean: 10,
  headTilt: 0,
  eyeGlow: 0.9,
  aura: 0.4,
  lFootX: -36,
  lFootY: 135,
  rFootX: 40,
  rFootY: 135,
  lHandX: 34,
  lHandY: -45,
  rHandX: 62,
  rHandY: -55,
  bladeLength: 215,
  bladeAimDeg: -28,
  scarfWind: 1,
};

const ease = (t: number, mode: Easing25D = 'easeInOutSine'): number => {
  const c = Math.max(0, Math.min(1, t));
  switch (mode) {
    case 'linear':
      return c;
    case 'easeInOutQuad':
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    case 'easeInBack': {
      const s = 1.70158;
      return c * c * ((s + 1) * c - s);
    }
    case 'easeOutQuad':
      return 1 - (1 - c) * (1 - c);
    case 'easeInOutSine':
    default:
      return -(Math.cos(Math.PI * c) - 1) / 2;
  }
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface TwoBoneIK2D {
  jointX: number;
  jointY: number;
  endX: number;
  endY: number;
}

/**
 * Exact 2-bone analytical IK for both legs and arms.
 */
export const solveTwoBoneIK = (
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  bendDir: 1 | -1
): TwoBoneIK2D => {
  const dx = tx - ax;
  const dy = ty - ay;
  const maxR = Math.max(8, l1 + l2 - 1);
  const minR = Math.abs(l1 - l2) + 4;
  const dist = Math.max(minR, Math.min(maxR, Math.hypot(dx, dy)));
  const baseAng = Math.atan2(dy, dx);
  const cosOff = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const a1 = baseAng + Math.acos(cosOff) * bendDir;
  const jx = ax + Math.cos(a1) * l1;
  const jy = ay + Math.sin(a1) * l1;
  // Project an unreachable target onto the allowed annulus before placing the end.
  const ex = ax + Math.cos(baseAng) * dist;
  const ey = ay + Math.sin(baseAng) * dist;
  return { jointX: jx, jointY: jy, endX: ex, endY: ey };
};

export const evaluateRigRaw25D = (
  keyframes: RigKeyframe25D[],
  frame: number,
  base: FighterPose25D = DEFAULT_POSE_25D
): FighterPose25D => {
  if (keyframes.length === 0) return base;
  const resolved: FighterPose25D[] = [];
  let run: FighterPose25D = { ...base };
  for (const kf of keyframes) {
    run = { ...run, ...kf.pose };
    resolved.push(run);
  }
  if (frame <= keyframes[0].frame) return resolved[0];
  const last = keyframes.length - 1;
  if (frame >= keyframes[last].frame) return resolved[last];

  for (let i = 0; i < last; i++) {
    const k0 = keyframes[i];
    const k1 = keyframes[i + 1];
    if (frame >= k0.frame && frame <= k1.frame) {
      const rawT = (frame - k0.frame) / Math.max(1, k1.frame - k0.frame);
      const t = ease(rawT, k1.easing ?? 'easeInOutSine');
      const p0 = resolved[i];
      const p1 = resolved[i + 1];
      return {
        rootX: lerp(p0.rootX, p1.rootX, t),
        rootY: lerp(p0.rootY, p1.rootY, t),
        scale: lerp(p0.scale, p1.scale, t),
        facing: rawT < 0.5 ? p0.facing : p1.facing,
        bodyRollDeg: lerp(p0.bodyRollDeg, p1.bodyRollDeg, t),
        squashX: lerp(p0.squashX, p1.squashX, t),
        squashY: lerp(p0.squashY, p1.squashY, t),
        torsoLean: lerp(p0.torsoLean, p1.torsoLean, t),
        headTilt: lerp(p0.headTilt, p1.headTilt, t),
        eyeGlow: lerp(p0.eyeGlow, p1.eyeGlow, t),
        aura: lerp(p0.aura, p1.aura, t),
        lFootX: lerp(p0.lFootX, p1.lFootX, t),
        lFootY: lerp(p0.lFootY, p1.lFootY, t),
        rFootX: lerp(p0.rFootX, p1.rFootX, t),
        rFootY: lerp(p0.rFootY, p1.rFootY, t),
        lHandX: lerp(p0.lHandX, p1.lHandX, t),
        lHandY: lerp(p0.lHandY, p1.lHandY, t),
        rHandX: lerp(p0.rHandX, p1.rHandX, t),
        rHandY: lerp(p0.rHandY, p1.rHandY, t),
        bladeLength: frame >= k1.frame ? p1.bladeLength : p0.bladeLength,
        bladeAimDeg: Math.max(-115, Math.min(105, lerp(p0.bladeAimDeg, p1.bladeAimDeg, t))),
        scarfWind: lerp(p0.scarfWind, p1.scarfWind, t),
      };
    }
  }
  return resolved[last];
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => ease(clamp01(n));

// Footprints use world X. Between steps the ankle stays put while the pelvis
// compresses above it. A step's speed follows its travel and time to touchdown.
type Step = [start: number, end: number, x: number, lift: number];
const heroRear: Step[] = [
  [6, 14, 272, 32], [18, 24, 320, 20], [28, 36, 266, 16], [56, 65, 324, 22],
  [97, 106, 264, 12], [149, 158, 311, 17], [164, 192, 310, 0], [268, 277, 347, 13],
  [291, 302, 325, 17], [345, 355, 427, 33], [363, 373, 376, 13],
  [423, 437, 455, 19], [501, 511, 362, 27], [514, 524, 226, 26], [527, 535, 178, 12],
];
const heroLead: Step[] = [
  [9, 17, 379, 29], [19, 24, 431, 13], [31, 41, 364, 19], [58, 68, 440, 29],
  [99, 110, 358, 21], [151, 158, 414, 23], [164, 192, 415, 0], [270, 278, 459, 26],
  [294, 304, 427, 13], [347, 355, 540, 28], [366, 376, 480, 18],
  [427, 440, 558, 21], [506, 517, 400, 30], [519, 532, 263, 26],
];
const rivalRear: Step[] = [
  [7, 16, 808, 30], [18, 24, 756, 18], [28, 40, 807, 14], [56, 68, 745, 19],
  [101, 118, 703, 21], [125, 136, 668, 15], [162, 175, 732, 26], [215, 222, 710, 11],
  [281, 291, 784, 23], [321, 332, 824, 18], [345, 355, 766, 25], [359, 370, 850, 19],
  [390, 404, 799, 15], [427, 441, 779, 12], [504, 518, 852, 25], [523, 535, 902, 17],
];
const rivalLead: Step[] = [
  [10, 19, 679, 36], [19, 24, 649, 14], [31, 42, 710, 18], [60, 68, 640, 27],
  [99, 111, 599, 14], [120, 132, 558, 18], [164, 179, 632, 22], [211, 221, 603, 18],
  [285, 295, 677, 15], [320, 331, 716, 16], [345, 355, 659, 21], [362, 373, 744, 18],
  [392, 405, 690, 21], [507, 520, 757, 24], [523, 535, 817, 18],
];

function footprint(f: number, initial: number, steps: Step[]) {
  let x = initial;
  for (const [start, end, target, lift] of steps) {
    if (f <= start) break;
    if (f < end) {
      const t = (f - start) / (end - start);
      return {x: lerp(x, target, smooth(t)), lift: lift * Math.sin(Math.PI * t) ** 2};
    }
    x = target;
  }
  return {x, lift: 0};
}

export const evaluateRig25D = (
  keyframes: RigKeyframe25D[],
  frame: number,
  base: FighterPose25D = DEFAULT_POSE_25D,
  phaseOffset = 0
): FighterPose25D => {
  const impact = CLASH_FRAMES_25D.find(c => frame >= c && frame < c + 3);
  const f = impact ?? frame;
  const p = evaluateRigRaw25D(keyframes, f, base);
  const hero = p.facing === 1;
  const nearest = Math.min(...CLASH_FRAMES_25D.map(c => Math.abs(f - c)));
  const life = smooth(nearest / 6);
  const phase = f * 0.205 + phaseOffset;
  const inhale = Math.sin(phase) * life;
  const lag = Math.sin(phase - 1.1) * life;
  const rear = hero ? footprint(f, 178, heroRear) : footprint(f, 902, rivalRear);
  const lead = hero ? footprint(f, 263, heroLead) : footprint(f, 817, rivalLead);
  const air = hero && f >= 164 && f <= 192;
  const t = clamp01((f - 164) / 28);
  const tuck = air ? Math.sin(t * Math.PI) ** 2 : 0;
  const rootY = (air ? lerp(1380, 1352, t) - 4 * 221 * t * (1 - t) : p.rootY) + inhale * 2.3;
  const ground = FLOOR_Y - 9 - rootY;
  // Limit stance width to the leg's available reach, including the boot sole.
  const foot = (step: ReturnType<typeof footprint>, hip: number, foldedX: number, foldedY: number) => {
    const y = air ? lerp(lerp(91, 119, t) - inhale * 2.3, foldedY, tuck) : ground - step.lift;
    const reach = Math.sqrt(Math.max(0, 135 ** 2 - (y - 6) ** 2));
    const x = lerp((step.x - p.rootX) * p.facing, foldedX, tuck);
    return {x: Math.max(hip - reach, Math.min(hip + reach, x)), y};
  };
  const left = foot(rear, -10, -51, 64);
  const right = foot(lead, 10, 83, 41);
  return {
    ...p, rootY,
    bodyRollDeg: hero ? -360 * (t - 0.68 * Math.sin(2 * Math.PI * t) / (2 * Math.PI)) : 0,
    lFootX: left.x, lFootY: left.y, rFootX: right.x, rFootY: right.y,
    torsoLean: p.torsoLean + 1.25 * inhale,
    headTilt: p.headTilt - 0.42 * p.torsoLean + 1.8 * lag,
    lHandX: p.lHandX + lag * 3, lHandY: p.lHandY + inhale * 3.5,
    rHandX: p.rHandX + lag * 1.6, rHandY: p.rHandY - inhale * 1.7,
    bladeAimDeg: p.bladeAimDeg + lag * 1.1,
  };
};

export const getShoulderAnchor25D = (torsoLeanDeg: number, isBack: boolean): { x: number; y: number } => {
  const rad = (torsoLeanDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const sx = isBack ? -16 : 18;
  const sy = -82;
  return { x: sx * c - sy * s, y: sx * s + sy * c };
};

export const getSolvedLimbs25D = (pose: FighterPose25D) => {
  // SVG +Y is down: knees bend forward (+X) with bendDir = -1; elbows bend downward (+Y) with bendDir = +1
  const lLeg = solveTwoBoneIK(-10, 6, pose.lFootX, pose.lFootY, 68, 70, -1);
  const rLeg = solveTwoBoneIK(10, 6, pose.rFootX, pose.rFootY, 68, 70, -1);
  const lShoulder = getShoulderAnchor25D(pose.torsoLean, true);
  const rShoulder = getShoulderAnchor25D(pose.torsoLean, false);
  // Keep the wrist away from the socket's singularity when switching guards.
  // Blend the last 8px of clearance so the wrist speed stays continuous.
  const wrist = (anchor: number, target: number, clearance: number) => {
    const d = target - anchor - clearance;
    return anchor + clearance + (d < -4 ? 0 : d > 4 ? d : (d + 4) ** 2 / 16);
  };
  const lArm = solveTwoBoneIK(lShoulder.x, lShoulder.y, wrist(lShoulder.x, pose.lHandX, 24), pose.lHandY, 52, 52, 1);
  const rArm = solveTwoBoneIK(rShoulder.x, rShoulder.y, wrist(rShoulder.x, pose.rHandX, 30), pose.rHandY, 52, 52, 1);
  return { lLeg, rLeg, lShoulder, rShoulder, lArm, rArm };
};

/**
 * Exact world-space katana hilt & tip coordinates from solved right hand.
 * Guarantees outward-facing blade orientation relative to `facing`.
 */
export const getBladeSegment25D = (pose: FighterPose25D): BladeSegment2D => {
  const { rArm } = getSolvedLimbs25D(pose);
  const rad = (pose.bodyRollDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const lx = rArm.endX * pose.facing * pose.scale * pose.squashX;
  const ly = rArm.endY * pose.scale * pose.squashY;
  const hiltX = pose.rootX + (lx * c - ly * s);
  const hiltY = pose.rootY + (lx * s + ly * c);

  const aimRad = ((pose.facing === 1 ? pose.bladeAimDeg : 180 - pose.bladeAimDeg) * Math.PI) / 180;
  const tipX = hiltX + Math.cos(aimRad) * pose.bladeLength * pose.scale;
  const tipY = hiltY + Math.sin(aimRad) * pose.bladeLength * pose.scale;

  return { hiltX, hiltY, tipX, tipY, length: pose.bladeLength };
};

export const getNeckPos25D = (pose: FighterPose25D): { x: number; y: number } => {
  const leanRad = (pose.torsoLean * Math.PI) / 180;
  const nx = Math.sin(leanRad) * 90 * pose.facing;
  const ny = -Math.cos(leanRad) * 90;
  return { x: pose.rootX + nx, y: pose.rootY + ny };
};

/**
 * Exact 2D segment-to-segment distance and closest midpoint.
 */
export const segmentDistanceAndPoint = (
  a: BladeSegment2D,
  b: BladeSegment2D
): { dist: number; x: number; y: number } => {
  const ux = a.tipX - a.hiltX;
  const uy = a.tipY - a.hiltY;
  const vx = b.tipX - b.hiltX;
  const vy = b.tipY - b.hiltY;
  const wx = a.hiltX - b.hiltX;
  const wy = a.hiltY - b.hiltY;

  const A = ux * ux + uy * uy;
  const B = ux * vx + uy * vy;
  const C = vx * vx + vy * vy;
  const D = ux * wx + uy * wy;
  const E = vx * wx + vy * wy;
  const denom = A * C - B * B;

  // If either parameter clamps, project onto the other finite segment again.
  let sc = denom > 1e-6 ? clamp01((B * E - C * D) / denom) : 0;
  let tc = C > 0 ? clamp01((B * sc + E) / C) : 0;
  if (A > 0) sc = clamp01((B * tc - D) / A);
  if (C > 0) tc = clamp01((B * sc + E) / C);
  const px = a.hiltX + sc * ux;
  const py = a.hiltY + sc * uy;
  const qx = b.hiltX + tc * vx;
  const qy = b.hiltY + tc * vy;
  return {
    dist: Math.hypot(px - qx, py - qy),
    x: (px + qx) / 2,
    y: (py + qy) / 2,
  };
};
