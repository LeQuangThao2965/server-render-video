import type { EasingName, FighterPose, RigKeyframe } from './rigTypes';

export const DEFAULT_POSE: FighterPose = {
  rootX: 310,
  rootY: 1385,
  scale: 1,
  facing: 1,
  bodyRollDeg: 0,
  squashX: 1,
  squashY: 1,
  pelvisTilt: 0,
  torsoLean: 8,
  headTilt: 0,
  eyeGlow: 0.9,
  eyeSquint: 0.25,
  lShoulder: 24,
  lElbow: -40,
  rShoulder: -18,
  rElbow: -48,
  lFootX: -36,
  lFootY: 138,
  rFootX: 42,
  rFootY: 138,
  weaponDraw: 1,
  weaponAngle: 35,
  smearOpacity: 0,
  smearArcDeg: 0,
  auraIntensity: 0.4,
  scarfWind: 1,
};

export const applyEasing = (t: number, easing: EasingName = 'easeInOutCubic'): number => {
  const c = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return c;
    case 'easeInBack': {
      const s = 1.70158;
      return c * c * ((s + 1) * c - s);
    }
    case 'easeOutExpo':
      return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
    case 'easeOutBack': {
      const s = 1.70158;
      return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
    }
    case 'easeInOutCubic':
    default:
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface TwoBoneIKResult {
  hipDeg: number;
  kneeDeg: number;
  ankleDeg: number;
  kneeX: number;
  kneeY: number;
  footX: number;
  footY: number;
}

/**
 * Exact 2-bone analytical IK using law of cosines.
 * Angles are in degrees relative to straight-down (+Y axis).
 */
export const solveTwoBoneIK = (
  hipX: number,
  hipY: number,
  targetX: number,
  targetY: number,
  len1: number,
  len2: number,
  bendDir: 1 | -1 = 1
): TwoBoneIKResult => {
  const dx = targetX - hipX;
  const dy = targetY - hipY;
  const maxReach = Math.max(10, len1 + len2 - 1);
  const minReach = Math.abs(len1 - len2) + 4;
  const rawDist = Math.hypot(dx, dy);
  const dist = Math.max(minReach, Math.min(maxReach, rawDist));

  // Angle from +Y (downward) to target
  const baseAngle = Math.atan2(dx, dy);

  const cosHipOffset = Math.max(
    -1,
    Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist))
  );
  const hipOffset = Math.acos(cosHipOffset) * bendDir;
  const thighAngleRad = baseAngle + hipOffset;

  const cosKnee = Math.max(
    -1,
    Math.min(1, (len1 * len1 + len2 * len2 - dist * dist) / (2 * len1 * len2))
  );
  // Interior angle -> bend angle
  const kneeBendRad = (Math.PI - Math.acos(cosKnee)) * -bendDir;

  const kneeX = hipX + Math.sin(thighAngleRad) * len1;
  const kneeY = hipY + Math.cos(thighAngleRad) * len1;
  const shinAngleRad = thighAngleRad + kneeBendRad;
  const footX = kneeX + Math.sin(shinAngleRad) * len2;
  const footY = kneeY + Math.cos(shinAngleRad) * len2;

  const hipDeg = (thighAngleRad * 180) / Math.PI;
  const kneeDeg = (kneeBendRad * 180) / Math.PI;
  // Keep boot flat-ish relative to ground
  const ankleDeg = -(hipDeg + kneeDeg) * 0.85;

  return { hipDeg, kneeDeg, ankleDeg, kneeX, kneeY, footX, footY };
};

/**
 * Adds living combat micro-motion (breathing, guard bounce, weapon readiness sway)
 * so characters never freeze like statues.
 */
export const addCombatLife = (pose: FighterPose, frame: number, phaseOffset = 0): FighterPose => {
  const breathe = Math.sin((frame + phaseOffset) * 0.22);
  const sway = Math.cos((frame + phaseOffset) * 0.14);
  return {
    ...pose,
    rootY: pose.rootY + breathe * 3.5,
    torsoLean: pose.torsoLean + breathe * 1.8,
    rShoulder: pose.rShoulder + sway * 2.5,
    lShoulder: pose.lShoulder - sway * 2.0,
    weaponAngle: pose.weaponAngle + sway * 2.2,
  };
};

export const evaluateRig = (
  keyframes: RigKeyframe[],
  frame: number,
  base: FighterPose = DEFAULT_POSE,
  phaseOffset = 0
): FighterPose => {
  if (keyframes.length === 0) return addCombatLife(base, frame, phaseOffset);
  const resolved: FighterPose[] = [];
  let running: FighterPose = { ...base };
  for (const kf of keyframes) {
    running = { ...running, ...kf.pose };
    resolved.push(running);
  }

  let out: FighterPose = resolved[resolved.length - 1];
  if (frame <= keyframes[0].frame) {
    out = resolved[0];
  } else {
    const lastIdx = keyframes.length - 1;
    for (let i = 0; i < lastIdx; i++) {
      const k0 = keyframes[i];
      const k1 = keyframes[i + 1];
      if (frame >= k0.frame && frame <= k1.frame) {
        const span = Math.max(1, k1.frame - k0.frame);
        const rawT = (frame - k0.frame) / span;
        const t = applyEasing(rawT, k1.easing ?? 'easeInOutCubic');
        const p0 = resolved[i];
        const p1 = resolved[i + 1];
        out = {
          rootX: lerp(p0.rootX, p1.rootX, t),
          rootY: lerp(p0.rootY, p1.rootY, t),
          scale: lerp(p0.scale, p1.scale, t),
          facing: rawT < 0.5 ? p0.facing : p1.facing,
          bodyRollDeg: lerp(p0.bodyRollDeg, p1.bodyRollDeg, t),
          squashX: lerp(p0.squashX, p1.squashX, t),
          squashY: lerp(p0.squashY, p1.squashY, t),
          pelvisTilt: lerp(p0.pelvisTilt, p1.pelvisTilt, t),
          torsoLean: lerp(p0.torsoLean, p1.torsoLean, t),
          headTilt: lerp(p0.headTilt, p1.headTilt, t),
          eyeGlow: lerp(p0.eyeGlow, p1.eyeGlow, t),
          eyeSquint: lerp(p0.eyeSquint, p1.eyeSquint, t),
          lShoulder: lerp(p0.lShoulder, p1.lShoulder, t),
          lElbow: lerp(p0.lElbow, p1.lElbow, t),
          rShoulder: lerp(p0.rShoulder, p1.rShoulder, t),
          rElbow: lerp(p0.rElbow, p1.rElbow, t),
          lFootX: lerp(p0.lFootX, p1.lFootX, t),
          lFootY: lerp(p0.lFootY, p1.lFootY, t),
          rFootX: lerp(p0.rFootX, p1.rFootX, t),
          rFootY: lerp(p0.rFootY, p1.rFootY, t),
          weaponDraw: lerp(p0.weaponDraw, p1.weaponDraw, t),
          weaponAngle: lerp(p0.weaponAngle, p1.weaponAngle, t),
          smearOpacity: lerp(p0.smearOpacity, p1.smearOpacity, t),
          smearArcDeg: lerp(p0.smearArcDeg, p1.smearArcDeg, t),
          auraIntensity: lerp(p0.auraIntensity, p1.auraIntensity, t),
          scarfWind: lerp(p0.scarfWind, p1.scarfWind, t),
        };
        break;
      }
    }
  }
  return addCombatLife(out, frame, phaseOffset);
};

/**
 * Exact 2D world-space blade hilt & tip coordinates matching StylizedStickmanRig.tsx.
 */
export const getBladeWorldSegment = (
  pose: FighterPose
): { hiltX: number; hiltY: number; tipX: number; tipY: number } => {
  const rot = (x: number, y: number, deg: number): [number, number] => {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return [x * c - y * s, x * s + y * c];
  };

  const toWorld = (lx: number, ly: number): [number, number] => {
    // 1. weaponAngle around hand
    let [x, y] = rot(lx, ly, pose.weaponAngle);
    // 2. forearmL (52) + rElbow
    y += 52;
    [x, y] = rot(x, y, pose.rElbow);
    // 3. upperArmL (54) + rShoulder
    y += 54;
    [x, y] = rot(x, y, pose.rShoulder);
    // 4. shoulder anchor (20, -82) + torsoLean
    x += 20;
    y += -82;
    [x, y] = rot(x, y, pose.torsoLean);
    // 5. pelvisTilt
    [x, y] = rot(x, y, pose.pelvisTilt);
    // 6. facing + scale + squash
    x *= pose.facing * pose.scale * pose.squashX;
    y *= pose.scale * pose.squashY;
    // 7. bodyRollDeg
    [x, y] = rot(x, y, pose.bodyRollDeg);
    // 8. root translation
    return [pose.rootX + x, pose.rootY + y];
  };

  const [hiltX, hiltY] = toWorld(0, -16);
  const [tipX, tipY] = toWorld(0, -206);
  return { hiltX, hiltY, tipX, tipY };
};
