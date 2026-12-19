import * as THREE from 'three';
import type { R6Easing, R6Keyframe, R6Pose, Vec3 } from './types';

export const R6_CONSTANTS = {
  TORSO_SIZE: [2, 2, 1] as Vec3,
  HEAD_SIZE: [1.2, 1.2, 1.2] as Vec3,
  LIMB_SIZE: [1, 2, 1] as Vec3,
  SHOULDER_L_PIVOT: [-1.5, 0.9, 0] as Vec3,
  SHOULDER_R_PIVOT: [1.5, 0.9, 0] as Vec3,
  ARM_OFFSET: [0, -0.9, 0] as Vec3,
  HIP_L_PIVOT: [-0.5, -1.0, 0] as Vec3,
  HIP_R_PIVOT: [0.5, -1.0, 0] as Vec3,
  LEG_OFFSET: [0, -1.0, 0] as Vec3,
  NECK_PIVOT: [0, 1.0, 0] as Vec3,
  HEAD_OFFSET: [0, 0.6, 0] as Vec3,
  MAX_SMEAR_STUDS: 0.75,
} as const;

export const DEFAULT_R6_POSE: R6Pose = {
  rootPos: [0, 3, 0],
  rootRot: [0, 0, 0],
  torsoRot: [0, 0, 0],
  headRot: [0, 0, 0],
  armLRot: [0, 0, 0],
  armRRot: [0, 0, 0],
  legLRot: [0, 0, 0],
  legRRot: [0, 0, 0],
  armLSmear: 0,
  armRSmear: 0,
  legLSmear: 0,
  legRSmear: 0,
  squashY: 1,
  face: 'idle',
  airborne: false,
};

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function clampSmear(val?: number): number {
  if (val === undefined || Number.isNaN(val)) return 0;
  return Math.max(0, Math.min(R6_CONSTANTS.MAX_SMEAR_STUDS, val));
}

export function volumePreservingScale(squashY = 1): Vec3 {
  const sy = Math.max(0.45, Math.min(1.85, squashY));
  const xz = 1 / Math.sqrt(sy);
  return [xz, sy, xz];
}

export function applyEasing(t: number, easing: R6Easing = 'cubicInOut'): number {
  const x = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'hold':
      return 0;
    case 'linear':
      return x;
    case 'cubicIn':
      return x * x * x;
    case 'cubicOut':
      return 1 - Math.pow(1 - x, 3);
    case 'cubicInOut':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'backIn': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return c3 * x * x * x - c1 * x * x;
    }
    case 'backOut': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
  }
}

export function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpAngleDeg(a: number, b: number, t: number): number {
  const diff = ((((b - a) % 360) + 540) % 360) - 180;
  return a + diff * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number, isAngle = false): Vec3 {
  const fn = isAngle ? lerpAngleDeg : lerpNum;
  return [fn(a[0], b[0], t), fn(a[1], b[1], t), fn(a[2], b[2], t)];
}

function buildMatrix(pos: Vec3, rotDeg: Vec3, scale: Vec3 = [1, 1, 1]): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(degToRad(rotDeg[0]), degToRad(rotDeg[1]), degToRad(rotDeg[2]), 'XYZ')
  );
  m.compose(
    new THREE.Vector3(pos[0], pos[1], pos[2]),
    q,
    new THREE.Vector3(scale[0], scale[1], scale[2])
  );
  return m;
}

function expandBoundsWithBox(
  boxMat: THREE.Matrix4,
  size: Vec3,
  min: Vec3,
  max: Vec3
): void {
  const hx = size[0] / 2;
  const hy = size[1] / 2;
  const hz = size[2] / 2;
  const v = new THREE.Vector3();
  for (const sx of [-hx, hx]) {
    for (const sy of [-hy, hy]) {
      for (const sz of [-hz, hz]) {
        v.set(sx, sy, sz).applyMatrix4(boxMat);
        if (v.x < min[0]) min[0] = v.x;
        if (v.y < min[1]) min[1] = v.y;
        if (v.z < min[2]) min[2] = v.z;
        if (v.x > max[0]) max[0] = v.x;
        if (v.y > max[1]) max[1] = v.y;
        if (v.z > max[2]) max[2] = v.z;
      }
    }
  }
}

export interface R6WorldBounds {
  min: Vec3;
  max: Vec3;
  minFootY: number;
}

export function computeR6WorldBounds(pose: R6Pose): R6WorldBounds {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  const footMin: Vec3 = [Infinity, Infinity, Infinity];
  const footMax: Vec3 = [-Infinity, -Infinity, -Infinity];

  const sq = volumePreservingScale(pose.squashY ?? 1);
  const rootMat = buildMatrix(pose.rootPos, pose.rootRot, sq);
  const torsoMat = new THREE.Matrix4().multiplyMatrices(
    rootMat,
    buildMatrix([0, 0, 0], pose.torsoRot)
  );

  // Torso
  expandBoundsWithBox(torsoMat, R6_CONSTANTS.TORSO_SIZE, min, max);

  // Head
  const neckMat = new THREE.Matrix4().multiplyMatrices(
    torsoMat,
    buildMatrix(R6_CONSTANTS.NECK_PIVOT, pose.headRot)
  );
  const headMat = new THREE.Matrix4().multiplyMatrices(
    neckMat,
    buildMatrix(R6_CONSTANTS.HEAD_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(headMat, R6_CONSTANTS.HEAD_SIZE, min, max);

  // Arms
  const shLMat = new THREE.Matrix4().multiplyMatrices(
    torsoMat,
    buildMatrix(R6_CONSTANTS.SHOULDER_L_PIVOT, pose.armLRot)
  );
  const armLMat = new THREE.Matrix4().multiplyMatrices(
    shLMat,
    buildMatrix(R6_CONSTANTS.ARM_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(armLMat, R6_CONSTANTS.LIMB_SIZE, min, max);

  const shRMat = new THREE.Matrix4().multiplyMatrices(
    torsoMat,
    buildMatrix(R6_CONSTANTS.SHOULDER_R_PIVOT, pose.armRRot)
  );
  const armRMat = new THREE.Matrix4().multiplyMatrices(
    shRMat,
    buildMatrix(R6_CONSTANTS.ARM_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(armRMat, R6_CONSTANTS.LIMB_SIZE, min, max);

  // Legs (also track foot minY)
  const hipLMat = new THREE.Matrix4().multiplyMatrices(
    torsoMat,
    buildMatrix(R6_CONSTANTS.HIP_L_PIVOT, pose.legLRot)
  );
  const legLMat = new THREE.Matrix4().multiplyMatrices(
    hipLMat,
    buildMatrix(R6_CONSTANTS.LEG_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(legLMat, R6_CONSTANTS.LIMB_SIZE, min, max);
  expandBoundsWithBox(legLMat, R6_CONSTANTS.LIMB_SIZE, footMin, footMax);

  const hipRMat = new THREE.Matrix4().multiplyMatrices(
    torsoMat,
    buildMatrix(R6_CONSTANTS.HIP_R_PIVOT, pose.legRRot)
  );
  const legRMat = new THREE.Matrix4().multiplyMatrices(
    hipRMat,
    buildMatrix(R6_CONSTANTS.LEG_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(legRMat, R6_CONSTANTS.LIMB_SIZE, min, max);
  expandBoundsWithBox(legRMat, R6_CONSTANTS.LIMB_SIZE, footMin, footMax);

  return {
    min,
    max,
    minFootY: footMin[1],
  };
}

export function groundR6Pose(pose: R6Pose, groundY = 0): R6Pose {
  const bounds = computeR6WorldBounds(pose);
  const dy = groundY - bounds.minFootY;
  return {
    ...pose,
    rootPos: [pose.rootPos[0], pose.rootPos[1] + dy, pose.rootPos[2]],
  };
}

function sampleRawPose(keys: R6Keyframe[], frame: number): R6Pose {
  if (keys.length === 0) return { ...DEFAULT_R6_POSE };
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);

  // Build resolved pose at each keyframe by carrying forward previous values
  const resolved: Array<{ frame: number; pose: R6Pose; easing: R6Easing }> = [];
  let acc: R6Pose = { ...DEFAULT_R6_POSE };
  for (const k of sorted) {
    acc = {
      ...acc,
      ...k.pose,
      armLSmear: clampSmear(k.pose.armLSmear ?? acc.armLSmear),
      armRSmear: clampSmear(k.pose.armRSmear ?? acc.armRSmear),
      legLSmear: clampSmear(k.pose.legLSmear ?? acc.legLSmear),
      legRSmear: clampSmear(k.pose.legRSmear ?? acc.legRSmear),
    };
    resolved.push({
      frame: k.frame,
      pose: acc,
      easing: k.easing ?? 'cubicInOut',
    });
  }

  if (frame <= resolved[0].frame) return { ...resolved[0].pose };
  if (frame >= resolved[resolved.length - 1].frame) {
    return { ...resolved[resolved.length - 1].pose };
  }

  let idx = 0;
  for (let i = 0; i < resolved.length - 1; i++) {
    if (frame >= resolved[i].frame && frame <= resolved[i + 1].frame) {
      idx = i;
      break;
    }
  }

  const a = resolved[idx];
  const b = resolved[idx + 1];
  const span = Math.max(1, b.frame - a.frame);
  const rawT = (frame - a.frame) / span;
  const t = applyEasing(rawT, b.easing);

  return {
    rootPos: lerpVec3(a.pose.rootPos, b.pose.rootPos, t, false),
    rootRot: lerpVec3(a.pose.rootRot, b.pose.rootRot, t, true),
    torsoRot: lerpVec3(a.pose.torsoRot, b.pose.torsoRot, t, true),
    headRot: lerpVec3(a.pose.headRot, b.pose.headRot, t, true),
    armLRot: lerpVec3(a.pose.armLRot, b.pose.armLRot, t, true),
    armRRot: lerpVec3(a.pose.armRRot, b.pose.armRRot, t, true),
    legLRot: lerpVec3(a.pose.legLRot, b.pose.legLRot, t, true),
    legRRot: lerpVec3(a.pose.legRRot, b.pose.legRRot, t, true),
    armLSmear: clampSmear(lerpNum(a.pose.armLSmear ?? 0, b.pose.armLSmear ?? 0, t)),
    armRSmear: clampSmear(lerpNum(a.pose.armRSmear ?? 0, b.pose.armRSmear ?? 0, t)),
    legLSmear: clampSmear(lerpNum(a.pose.legLSmear ?? 0, b.pose.legLSmear ?? 0, t)),
    legRSmear: clampSmear(lerpNum(a.pose.legRSmear ?? 0, b.pose.legRSmear ?? 0, t)),
    squashY: lerpNum(a.pose.squashY ?? 1, b.pose.squashY ?? 1, t),
    face: t >= 0.99 ? b.pose.face : a.pose.face,
    airborne: t >= 0.5 ? b.pose.airborne : a.pose.airborne,
  };
}

export interface SampleR6Options {
  onTwos?: boolean;
  overlapLagFrames?: number;
}

export function sampleR6Pose(
  keys: R6Keyframe[],
  frame: number,
  opts: SampleR6Options = {}
): R6Pose {
  const f = opts.onTwos ? Math.floor(frame / 2) * 2 : frame;
  const base = sampleRawPose(keys, f);
  const lag = opts.overlapLagFrames ?? 2;
  if (lag > 0) {
    const lagged = sampleRawPose(keys, Math.max(0, f - lag));
    base.headRot = lagged.headRot;
    base.armLRot = lagged.armLRot;
  }
  return base;
}
