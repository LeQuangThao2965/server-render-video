import * as THREE from 'three';
import {
  applyEasing,
  degToRad,
  lerpNum,
  lerpVec3,
  volumePreservingScale,
} from './r6Math';
import type { R6Easing, Vec3 } from './types';
import type { R15Keyframe, R15Pose } from './r15Types';

export const R15_CONSTANTS = {
  LOWER_TORSO_SIZE: [1.95, 0.45, 1.0] as Vec3,
  UPPER_TORSO_SIZE: [2.0, 1.55, 1.0] as Vec3,
  WAIST_PIVOT: [0, 0.225, 0] as Vec3,
  UPPER_TORSO_OFFSET: [0, 0.775, 0] as Vec3,
  HEAD_SIZE: [1.2, 1.2, 1.2] as Vec3,
  NECK_PIVOT: [0, 1.55, 0] as Vec3,
  HEAD_OFFSET: [0, 0.6, 0] as Vec3,

  UPPER_ARM_SIZE: [1.0, 1.0, 1.0] as Vec3,
  SHOULDER_L_PIVOT: [-1.5, 1.425, 0] as Vec3,
  SHOULDER_R_PIVOT: [1.5, 1.425, 0] as Vec3,
  UPPER_ARM_OFFSET: [0, -0.5, 0] as Vec3,

  LOWER_ARM_SIZE: [0.96, 0.85, 0.96] as Vec3,
  ELBOW_PIVOT: [0, -1.0, 0] as Vec3,
  LOWER_ARM_OFFSET: [0, -0.425, 0] as Vec3,

  HAND_SIZE: [0.92, 0.32, 0.92] as Vec3,
  WRIST_PIVOT: [0, -0.85, 0] as Vec3,
  HAND_OFFSET: [0, -0.16, 0] as Vec3,

  UPPER_LEG_SIZE: [0.98, 1.05, 0.98] as Vec3,
  HIP_L_PIVOT: [-0.5, -0.225, 0] as Vec3,
  HIP_R_PIVOT: [0.5, -0.225, 0] as Vec3,
  UPPER_LEG_OFFSET: [0, -0.525, 0] as Vec3,

  LOWER_LEG_SIZE: [0.94, 0.9, 0.94] as Vec3,
  KNEE_PIVOT: [0, -1.05, 0] as Vec3,
  LOWER_LEG_OFFSET: [0, -0.45, 0] as Vec3,

  FOOT_SIZE: [0.96, 0.25, 1.05] as Vec3,
  ANKLE_PIVOT: [0, -0.9, 0] as Vec3,
  FOOT_OFFSET: [0, -0.125, 0.04] as Vec3,
} as const;

export const DEFAULT_R15_POSE: R15Pose = {
  rootPos: [0, 2.425, 0],
  rootRot: [0, 0, 0],
  waistRot: [0, 0, 0],
  headRot: [0, 0, 0],
  upperArmLRot: [0, 0, 0],
  upperArmRRot: [0, 0, 0],
  lowerArmLRot: [-12, 0, 0],
  lowerArmRRot: [-12, 0, 0],
  handLRot: [0, 0, 0],
  handRRot: [0, 0, 0],
  upperLegLRot: [0, 0, 0],
  upperLegRRot: [0, 0, 0],
  lowerLegLRot: [6, 0, 0],
  lowerLegRRot: [6, 0, 0],
  footLRot: [0, 0, 0],
  footRRot: [0, 0, 0],
  squashY: 1,
  face: 'idle',
  airborne: false,
};

export function clampAnatomicalR15Pose(pose: R15Pose): R15Pose {
  return {
    ...pose,
    // Elbows bend forward (-150..0 deg around X)
    lowerArmLRot: [
      Math.max(-150, Math.min(0, pose.lowerArmLRot[0])),
      pose.lowerArmLRot[1],
      pose.lowerArmLRot[2],
    ],
    lowerArmRRot: [
      Math.max(-150, Math.min(0, pose.lowerArmRRot[0])),
      pose.lowerArmRRot[1],
      pose.lowerArmRRot[2],
    ],
    // Knees bend backward (0..145 deg around X)
    lowerLegLRot: [
      Math.max(0, Math.min(145, pose.lowerLegLRot[0])),
      pose.lowerLegLRot[1],
      pose.lowerLegLRot[2],
    ],
    lowerLegRRot: [
      Math.max(0, Math.min(145, pose.lowerLegRRot[0])),
      pose.lowerLegRRot[1],
      pose.lowerLegRRot[2],
    ],
  };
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

export interface R15WorldBounds {
  min: Vec3;
  max: Vec3;
  minFootY: number;
}

export function computeR15WorldBounds(pose: R15Pose): R15WorldBounds {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  const footMin: Vec3 = [Infinity, Infinity, Infinity];
  const footMax: Vec3 = [-Infinity, -Infinity, -Infinity];

  const sq = volumePreservingScale(pose.squashY ?? 1);
  const rootMat = buildMatrix(pose.rootPos, pose.rootRot, sq);
  expandBoundsWithBox(rootMat, R15_CONSTANTS.LOWER_TORSO_SIZE, min, max);

  const waistMat = new THREE.Matrix4().multiplyMatrices(
    rootMat,
    buildMatrix(R15_CONSTANTS.WAIST_PIVOT, pose.waistRot)
  );
  const upperTorsoMat = new THREE.Matrix4().multiplyMatrices(
    waistMat,
    buildMatrix(R15_CONSTANTS.UPPER_TORSO_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(upperTorsoMat, R15_CONSTANTS.UPPER_TORSO_SIZE, min, max);

  const neckMat = new THREE.Matrix4().multiplyMatrices(
    waistMat,
    buildMatrix(R15_CONSTANTS.NECK_PIVOT, pose.headRot)
  );
  const headMat = new THREE.Matrix4().multiplyMatrices(
    neckMat,
    buildMatrix(R15_CONSTANTS.HEAD_OFFSET, [0, 0, 0])
  );
  expandBoundsWithBox(headMat, R15_CONSTANTS.HEAD_SIZE, min, max);

  // Arms
  for (const side of ['L', 'R'] as const) {
    const shPivot = side === 'L' ? R15_CONSTANTS.SHOULDER_L_PIVOT : R15_CONSTANTS.SHOULDER_R_PIVOT;
    const uaRot = side === 'L' ? pose.upperArmLRot : pose.upperArmRRot;
    const laRot = side === 'L' ? pose.lowerArmLRot : pose.lowerArmRRot;
    const hRot = side === 'L' ? pose.handLRot : pose.handRRot;

    const shMat = new THREE.Matrix4().multiplyMatrices(waistMat, buildMatrix(shPivot, uaRot));
    const uaMat = new THREE.Matrix4().multiplyMatrices(shMat, buildMatrix(R15_CONSTANTS.UPPER_ARM_OFFSET, [0, 0, 0]));
    expandBoundsWithBox(uaMat, R15_CONSTANTS.UPPER_ARM_SIZE, min, max);

    const elMat = new THREE.Matrix4().multiplyMatrices(shMat, buildMatrix(R15_CONSTANTS.ELBOW_PIVOT, laRot));
    const laMat = new THREE.Matrix4().multiplyMatrices(elMat, buildMatrix(R15_CONSTANTS.LOWER_ARM_OFFSET, [0, 0, 0]));
    expandBoundsWithBox(laMat, R15_CONSTANTS.LOWER_ARM_SIZE, min, max);

    const wrMat = new THREE.Matrix4().multiplyMatrices(elMat, buildMatrix(R15_CONSTANTS.WRIST_PIVOT, hRot));
    const hMat = new THREE.Matrix4().multiplyMatrices(wrMat, buildMatrix(R15_CONSTANTS.HAND_OFFSET, [0, 0, 0]));
    expandBoundsWithBox(hMat, R15_CONSTANTS.HAND_SIZE, min, max);
  }

  // Legs + Feet
  for (const side of ['L', 'R'] as const) {
    const hipPivot = side === 'L' ? R15_CONSTANTS.HIP_L_PIVOT : R15_CONSTANTS.HIP_R_PIVOT;
    const ulRot = side === 'L' ? pose.upperLegLRot : pose.upperLegRRot;
    const llRot = side === 'L' ? pose.lowerLegLRot : pose.lowerLegRRot;
    const fRot = side === 'L' ? pose.footLRot : pose.footRRot;

    const hipMat = new THREE.Matrix4().multiplyMatrices(rootMat, buildMatrix(hipPivot, ulRot));
    const ulMat = new THREE.Matrix4().multiplyMatrices(hipMat, buildMatrix(R15_CONSTANTS.UPPER_LEG_OFFSET, [0, 0, 0]));
    expandBoundsWithBox(ulMat, R15_CONSTANTS.UPPER_LEG_SIZE, min, max);

    const knMat = new THREE.Matrix4().multiplyMatrices(hipMat, buildMatrix(R15_CONSTANTS.KNEE_PIVOT, llRot));
    const llMat = new THREE.Matrix4().multiplyMatrices(knMat, buildMatrix(R15_CONSTANTS.LOWER_LEG_OFFSET, [0, 0, 0]));
    expandBoundsWithBox(llMat, R15_CONSTANTS.LOWER_LEG_SIZE, min, max);

    const anMat = new THREE.Matrix4().multiplyMatrices(knMat, buildMatrix(R15_CONSTANTS.ANKLE_PIVOT, fRot));
    const fMat = new THREE.Matrix4().multiplyMatrices(anMat, buildMatrix(R15_CONSTANTS.FOOT_OFFSET, [0, 0, 0]));
    expandBoundsWithBox(fMat, R15_CONSTANTS.FOOT_SIZE, min, max);
    expandBoundsWithBox(fMat, R15_CONSTANTS.FOOT_SIZE, footMin, footMax);
  }

  return { min, max, minFootY: footMin[1] };
}

export function groundR15Pose(pose: R15Pose, groundY = 0): R15Pose {
  const bounds = computeR15WorldBounds(pose);
  const dy = groundY - bounds.minFootY;
  return {
    ...pose,
    rootPos: [pose.rootPos[0], pose.rootPos[1] + dy, pose.rootPos[2]],
  };
}

function sampleRawR15Pose(keys: R15Keyframe[], frame: number): R15Pose {
  if (keys.length === 0) return { ...DEFAULT_R15_POSE };
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);
  const resolved: Array<{ frame: number; pose: R15Pose; easing: R6Easing }> = [];
  let acc: R15Pose = { ...DEFAULT_R15_POSE };
  for (const k of sorted) {
    acc = clampAnatomicalR15Pose({ ...acc, ...k.pose });
    resolved.push({ frame: k.frame, pose: acc, easing: k.easing ?? 'cubicInOut' });
  }

  if (frame <= resolved[0].frame) return { ...resolved[0].pose };
  if (frame >= resolved[resolved.length - 1].frame) return { ...resolved[resolved.length - 1].pose };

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
  const t = applyEasing((frame - a.frame) / span, b.easing);

  return clampAnatomicalR15Pose({
    rootPos: lerpVec3(a.pose.rootPos, b.pose.rootPos, t, false),
    rootRot: lerpVec3(a.pose.rootRot, b.pose.rootRot, t, true),
    waistRot: lerpVec3(a.pose.waistRot, b.pose.waistRot, t, true),
    headRot: lerpVec3(a.pose.headRot, b.pose.headRot, t, true),
    upperArmLRot: lerpVec3(a.pose.upperArmLRot, b.pose.upperArmLRot, t, true),
    upperArmRRot: lerpVec3(a.pose.upperArmRRot, b.pose.upperArmRRot, t, true),
    lowerArmLRot: lerpVec3(a.pose.lowerArmLRot, b.pose.lowerArmLRot, t, true),
    lowerArmRRot: lerpVec3(a.pose.lowerArmRRot, b.pose.lowerArmRRot, t, true),
    handLRot: lerpVec3(a.pose.handLRot, b.pose.handLRot, t, true),
    handRRot: lerpVec3(a.pose.handRRot, b.pose.handRRot, t, true),
    upperLegLRot: lerpVec3(a.pose.upperLegLRot, b.pose.upperLegLRot, t, true),
    upperLegRRot: lerpVec3(a.pose.upperLegRRot, b.pose.upperLegRRot, t, true),
    lowerLegLRot: lerpVec3(a.pose.lowerLegLRot, b.pose.lowerLegLRot, t, true),
    lowerLegRRot: lerpVec3(a.pose.lowerLegRRot, b.pose.lowerLegRRot, t, true),
    footLRot: lerpVec3(a.pose.footLRot, b.pose.footLRot, t, true),
    footRRot: lerpVec3(a.pose.footRRot, b.pose.footRRot, t, true),
    squashY: lerpNum(a.pose.squashY ?? 1, b.pose.squashY ?? 1, t),
    face: t >= 0.99 ? b.pose.face : a.pose.face,
    airborne: t >= 0.5 ? b.pose.airborne : a.pose.airborne,
  });
}

export interface SampleR15Options {
  onTwos?: boolean;
  whipChainLag?: boolean;
}

export function sampleR15Pose(
  keys: R15Keyframe[],
  frame: number,
  opts: SampleR15Options = {}
): R15Pose {
  const f = opts.onTwos ? Math.floor(frame / 2) * 2 : frame;
  const base = sampleRawR15Pose(keys, f);
  if (opts.whipChainLag ?? true) {
    const lag1 = sampleRawR15Pose(keys, Math.max(0, f - 1));
    const lag2 = sampleRawR15Pose(keys, Math.max(0, f - 2));
    const lag3 = sampleRawR15Pose(keys, Math.max(0, f - 3));
    base.upperArmLRot = lag1.upperArmLRot;
    base.upperArmRRot = lag1.upperArmRRot;
    base.lowerArmLRot = lag2.lowerArmLRot;
    base.lowerArmRRot = lag2.lowerArmRRot;
    base.handLRot = lag3.handLRot;
    base.handRRot = lag3.handRRot;
    base.headRot = lag3.headRot;
  }
  return clampAnatomicalR15Pose(base);
}

export function addR15LivingMotion(
  pose: R15Pose,
  frame: number,
  phaseOffset = 0
): R15Pose {
  const t = (frame + phaseOffset) * 0.22;
  const breath = Math.sin(t);
  const sway = Math.cos(t * 0.7);
  return clampAnatomicalR15Pose({
    ...pose,
    waistRot: [
      pose.waistRot[0] + breath * 2.2,
      pose.waistRot[1] + sway * 2.5,
      pose.waistRot[2],
    ],
    headRot: [
      pose.headRot[0] - breath * 1.4,
      pose.headRot[1],
      pose.headRot[2],
    ],
    upperArmLRot: [
      pose.upperArmLRot[0] + breath * 2.5,
      pose.upperArmLRot[1],
      pose.upperArmLRot[2] - sway * 1.5,
    ],
    upperArmRRot: [
      pose.upperArmRRot[0] - breath * 2.5,
      pose.upperArmRRot[1],
      pose.upperArmRRot[2] + sway * 1.5,
    ],
  });
}
