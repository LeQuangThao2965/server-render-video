import * as THREE from 'three';
import type { Easing3D, FighterPose3D, RigKeyframe3D } from './rig3dTypes';

export const DEFAULT_POSE_3D: FighterPose3D = {
  x: -1.35,
  y: 0,
  z: 0,
  yaw: Math.PI / 2,
  roll: 0,
  torsoLean: 0.16,
  torsoTwist: 0.1,
  headPitch: 0,
  lShoulderX: 0.35,
  lShoulderZ: 0.25,
  lElbowX: -0.65,
  rShoulderX: -0.25,
  rShoulderZ: -0.25,
  rElbowX: -0.8,
  weaponPitch: 0.45,
  weaponYaw: 0,
  lHipX: -0.22,
  lKneeX: 0.35,
  rHipX: 0.28,
  rKneeX: 0.32,
  aura: 0.4,
  scarfWind: 1,
};

const ease = (t: number, mode: Easing3D = 'easeInOutCubic'): number => {
  const c = Math.max(0, Math.min(1, t));
  switch (mode) {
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
    case 'easeInOutSine':
      return -(Math.cos(Math.PI * c) - 1) / 2;
    case 'easeInOutQuad':
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    case 'easeOutQuad':
      return 1 - (1 - c) * (1 - c);
    case 'easeInOutCubic':
    default:
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const addCombatLife3D = (pose: FighterPose3D, frame: number, phaseOffset = 0): FighterPose3D => {
  const b = Math.sin((frame + phaseOffset) * 0.22);
  const s = Math.cos((frame + phaseOffset) * 0.14);
  return {
    ...pose,
    y: pose.y + b * 0.02,
    torsoLean: pose.torsoLean + b * 0.025,
    rShoulderX: pose.rShoulderX + s * 0.035,
    lShoulderX: pose.lShoulderX - s * 0.03,
  };
};

export const applyLocomotion3D = (
  pose: FighterPose3D,
  frame: number,
  vx: number,
  phaseOffset = 0
): FighterPose3D => {
  if (pose.y >= 0.08 || Math.abs(vx) <= 0.025) {
    return pose;
  }
  const speedFactor = Math.min(1.5, Math.abs(vx) * 14);
  const stridePhase = (frame + phaseOffset) * 0.42;
  const swing = Math.sin(stridePhase) * 0.55 * speedFactor;
  const bounce = Math.abs(Math.sin(stridePhase)) * 0.045 * speedFactor;
  const lKneeBend = Math.max(0, Math.cos(stridePhase)) * 0.45 * speedFactor;
  const rKneeBend = Math.max(0, -Math.cos(stridePhase)) * 0.45 * speedFactor;

  return {
    ...pose,
    y: pose.y + bounce,
    lHipX: pose.lHipX + swing,
    rHipX: pose.rHipX - swing,
    lKneeX: pose.lKneeX + lKneeBend,
    rKneeX: pose.rKneeX + rKneeBend,
    lShoulderX: pose.lShoulderX - swing * 0.5,
  };
};

const evaluateRawRig3D = (
  keyframes: RigKeyframe3D[],
  resolved: FighterPose3D[],
  frame: number
): FighterPose3D => {
  if (frame <= keyframes[0].frame) {
    return resolved[0];
  }
  const last = keyframes.length - 1;
  for (let i = 0; i < last; i++) {
    const k0 = keyframes[i];
    const k1 = keyframes[i + 1];
    if (frame >= k0.frame && frame <= k1.frame) {
      const t = ease((frame - k0.frame) / Math.max(1, k1.frame - k0.frame), k1.easing ?? 'easeInOutSine');
      const p0 = resolved[i];
      const p1 = resolved[i + 1];
      return {
        x: lerp(p0.x, p1.x, t),
        y: lerp(p0.y, p1.y, t),
        z: lerp(p0.z, p1.z, t),
        yaw: lerp(p0.yaw, p1.yaw, t),
        roll: lerp(p0.roll, p1.roll, t),
        torsoLean: lerp(p0.torsoLean, p1.torsoLean, t),
        torsoTwist: lerp(p0.torsoTwist, p1.torsoTwist, t),
        headPitch: lerp(p0.headPitch, p1.headPitch, t),
        lShoulderX: lerp(p0.lShoulderX, p1.lShoulderX, t),
        lShoulderZ: lerp(p0.lShoulderZ, p1.lShoulderZ, t),
        lElbowX: lerp(p0.lElbowX, p1.lElbowX, t),
        rShoulderX: lerp(p0.rShoulderX, p1.rShoulderX, t),
        rShoulderZ: lerp(p0.rShoulderZ, p1.rShoulderZ, t),
        rElbowX: lerp(p0.rElbowX, p1.rElbowX, t),
        weaponPitch: lerp(p0.weaponPitch, p1.weaponPitch, t),
        weaponYaw: lerp(p0.weaponYaw, p1.weaponYaw, t),
        lHipX: lerp(p0.lHipX, p1.lHipX, t),
        lKneeX: lerp(p0.lKneeX, p1.lKneeX, t),
        rHipX: lerp(p0.rHipX, p1.rHipX, t),
        rKneeX: lerp(p0.rKneeX, p1.rKneeX, t),
        aura: lerp(p0.aura, p1.aura, t),
        scarfWind: lerp(p0.scarfWind, p1.scarfWind, t),
      };
    }
  }
  return resolved[last];
};

export const evaluateRig3D = (
  keyframes: RigKeyframe3D[],
  frame: number,
  base: FighterPose3D = DEFAULT_POSE_3D,
  phaseOffset = 0
): FighterPose3D => {
  if (keyframes.length === 0) return addCombatLife3D(base, frame, phaseOffset);
  const resolved: FighterPose3D[] = [];
  let run: FighterPose3D = { ...base };
  for (const kf of keyframes) {
    run = { ...run, ...kf.pose };
    resolved.push(run);
  }

  const out = evaluateRawRig3D(keyframes, resolved, frame);
  const prev = evaluateRawRig3D(keyframes, resolved, frame - 1);
  const vx = out.x - prev.x;
  const withLoco = applyLocomotion3D(out, frame, vx, phaseOffset);
  return addCombatLife3D(withLoco, frame, phaseOffset);
};

/**
 * Exact 3D forward kinematics matching Stickman3DRig.tsx bone hierarchy
 * to compute world-space katana hilt & tip positions.
 */
export const getBlade3DWorldSegment = (
  pose: FighterPose3D
): { hilt: [number, number, number]; tip: [number, number, number] } => {
  const m = new THREE.Matrix4();
  const tmp = new THREE.Matrix4();

  const applyTR = (tx: number, ty: number, tz: number, rx = 0, ry = 0, rz = 0) => {
    tmp.makeTranslation(tx, ty, tz);
    m.multiply(tmp);
    if (rx !== 0 || ry !== 0 || rz !== 0) {
      tmp.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
      m.multiply(tmp);
    }
  };

  // Root -> Pelvis (y=0.95) -> Torso -> Right Shoulder -> Elbow -> Hand -> Weapon
  applyTR(pose.x, pose.y, pose.z, 0, pose.yaw, 0);
  applyTR(0, 0.95, 0, pose.roll, 0, 0);
  applyTR(0, 0, 0, pose.torsoLean, pose.torsoTwist, 0);
  applyTR(0.24, 0.52, 0, pose.rShoulderX, 0, pose.rShoulderZ);
  applyTR(0, -0.34, 0, pose.rElbowX, 0, 0);
  applyTR(0, -0.32, 0, pose.weaponPitch, pose.weaponYaw, 0);

  const hiltV = new THREE.Vector3(0, 0.08, 0).applyMatrix4(m);
  const tipV = new THREE.Vector3(0, 1.25, 0).applyMatrix4(m);
  return {
    hilt: [hiltV.x, hiltV.y, hiltV.z],
    tip: [tipV.x, tipV.y, tipV.z],
  };
};
