import * as THREE from 'three';
import { degToRad, volumePreservingScale } from './r6Math';
import { R15_CONSTANTS } from './r15Math';
import type { R15Pose } from './r15Types';
import type { Vec3 } from './types';

export interface R15WorldPart {
  name: string;
  min: Vec3;
  max: Vec3;
  center: Vec3;
  p0: Vec3;
  p1: Vec3;
  radius: number;
}

export interface StageCollider {
  id: string;
  min: Vec3;
  max: Vec3;
}

export interface SegmentClosestResult {
  dist: number;
  pointA: Vec3;
  pointB: Vec3;
  midpoint: Vec3;
}

export function segmentSegmentClosest3D(
  a0: Vec3,
  a1: Vec3,
  b0: Vec3,
  b1: Vec3
): SegmentClosestResult {
  const u: Vec3 = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
  const v: Vec3 = [b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]];
  const w: Vec3 = [a0[0] - b0[0], a0[1] - b0[1], a0[2] - b0[2]];
  const a = u[0] * u[0] + u[1] * u[1] + u[2] * u[2];
  const b = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const c = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
  const d = u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  const e = v[0] * w[0] + v[1] * w[1] + v[2] * w[2];
  const D = a * c - b * b;
  const EPS = 1e-6;

  let sc = 0;
  let sN = 0;
  let sD = D;
  let tc = 0;
  let tN = 0;
  let tD = D;

  if (D < EPS) {
    sN = 0;
    sD = 1;
    tN = e;
    tD = c;
  } else {
    sN = b * e - c * d;
    tN = a * e - b * d;
    if (sN < 0) {
      sN = 0;
      tN = e;
      tD = c;
    } else if (sN > sD) {
      sN = sD;
      tN = e + b;
      tD = c;
    }
  }

  if (tN < 0) {
    tN = 0;
    if (-d < 0) sN = 0;
    else if (-d > a) sN = sD;
    else {
      sN = -d;
      sD = a;
    }
  } else if (tN > tD) {
    tN = tD;
    if (-d + b < 0) sN = 0;
    else if (-d + b > a) sN = sD;
    else {
      sN = -d + b;
      sD = a;
    }
  }

  sc = Math.abs(sN) < EPS ? 0 : sN / sD;
  tc = Math.abs(tN) < EPS ? 0 : tN / tD;

  const pointA: Vec3 = [a0[0] + sc * u[0], a0[1] + sc * u[1], a0[2] + sc * u[2]];
  const pointB: Vec3 = [b0[0] + tc * v[0], b0[1] + tc * v[1], b0[2] + tc * v[2]];
  const dx = pointA[0] - pointB[0];
  const dy = pointA[1] - pointB[1];
  const dz = pointA[2] - pointB[2];

  return {
    dist: Math.sqrt(dx * dx + dy * dy + dz * dz),
    pointA,
    pointB,
    midpoint: [
      (pointA[0] + pointB[0]) * 0.5,
      (pointA[1] + pointB[1]) * 0.5,
      (pointA[2] + pointB[2]) * 0.5,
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

function makePart(name: string, mat: THREE.Matrix4, size: Vec3): R15WorldPart {
  const hx = size[0] / 2;
  const hy = size[1] / 2;
  const hz = size[2] / 2;
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  const v = new THREE.Vector3();
  for (const sx of [-hx, hx]) {
    for (const sy of [-hy, hy]) {
      for (const sz of [-hz, hz]) {
        v.set(sx, sy, sz).applyMatrix4(mat);
        if (v.x < min[0]) min[0] = v.x;
        if (v.y < min[1]) min[1] = v.y;
        if (v.z < min[2]) min[2] = v.z;
        if (v.x > max[0]) max[0] = v.x;
        if (v.y > max[1]) max[1] = v.y;
        if (v.z > max[2]) max[2] = v.z;
      }
    }
  }
  const c = new THREE.Vector3(0, 0, 0).applyMatrix4(mat);
  const top = new THREE.Vector3(0, hy, 0).applyMatrix4(mat);
  const bot = new THREE.Vector3(0, -hy, 0).applyMatrix4(mat);
  return {
    name,
    min,
    max,
    center: [c.x, c.y, c.z],
    p0: [bot.x, bot.y, bot.z],
    p1: [top.x, top.y, top.z],
    radius: Math.min(hx, hz) * 0.9,
  };
}

export function computeR15WorldParts(pose: R15Pose): R15WorldPart[] {
  const parts: R15WorldPart[] = [];
  const sq = volumePreservingScale(pose.squashY ?? 1);
  const rootMat = buildMatrix(pose.rootPos, pose.rootRot, sq);
  parts.push(makePart('LowerTorso', rootMat, R15_CONSTANTS.LOWER_TORSO_SIZE));

  const waistMat = new THREE.Matrix4().multiplyMatrices(
    rootMat,
    buildMatrix(R15_CONSTANTS.WAIST_PIVOT, pose.waistRot)
  );
  const upperTorsoMat = new THREE.Matrix4().multiplyMatrices(
    waistMat,
    buildMatrix(R15_CONSTANTS.UPPER_TORSO_OFFSET, [0, 0, 0])
  );
  parts.push(makePart('UpperTorso', upperTorsoMat, R15_CONSTANTS.UPPER_TORSO_SIZE));

  const neckMat = new THREE.Matrix4().multiplyMatrices(
    waistMat,
    buildMatrix(R15_CONSTANTS.NECK_PIVOT, pose.headRot)
  );
  const headMat = new THREE.Matrix4().multiplyMatrices(
    neckMat,
    buildMatrix(R15_CONSTANTS.HEAD_OFFSET, [0, 0, 0])
  );
  parts.push(makePart('Head', headMat, R15_CONSTANTS.HEAD_SIZE));

  for (const side of ['L', 'R'] as const) {
    const shPivot = side === 'L' ? R15_CONSTANTS.SHOULDER_L_PIVOT : R15_CONSTANTS.SHOULDER_R_PIVOT;
    const uaRot = side === 'L' ? pose.upperArmLRot : pose.upperArmRRot;
    const laRot = side === 'L' ? pose.lowerArmLRot : pose.lowerArmRRot;
    const hRot = side === 'L' ? pose.handLRot : pose.handRRot;

    const shMat = new THREE.Matrix4().multiplyMatrices(waistMat, buildMatrix(shPivot, uaRot));
    const uaMat = new THREE.Matrix4().multiplyMatrices(shMat, buildMatrix(R15_CONSTANTS.UPPER_ARM_OFFSET, [0, 0, 0]));
    parts.push(makePart(`UpperArm${side}`, uaMat, R15_CONSTANTS.UPPER_ARM_SIZE));

    const elMat = new THREE.Matrix4().multiplyMatrices(shMat, buildMatrix(R15_CONSTANTS.ELBOW_PIVOT, laRot));
    const laMat = new THREE.Matrix4().multiplyMatrices(elMat, buildMatrix(R15_CONSTANTS.LOWER_ARM_OFFSET, [0, 0, 0]));
    parts.push(makePart(`LowerArm${side}`, laMat, R15_CONSTANTS.LOWER_ARM_SIZE));

    const wrMat = new THREE.Matrix4().multiplyMatrices(elMat, buildMatrix(R15_CONSTANTS.WRIST_PIVOT, hRot));
    const hMat = new THREE.Matrix4().multiplyMatrices(wrMat, buildMatrix(R15_CONSTANTS.HAND_OFFSET, [0, 0, 0]));
    parts.push(makePart(`Hand${side}`, hMat, R15_CONSTANTS.HAND_SIZE));
  }

  for (const side of ['L', 'R'] as const) {
    const hipPivot = side === 'L' ? R15_CONSTANTS.HIP_L_PIVOT : R15_CONSTANTS.HIP_R_PIVOT;
    const ulRot = side === 'L' ? pose.upperLegLRot : pose.upperLegRRot;
    const llRot = side === 'L' ? pose.lowerLegLRot : pose.lowerLegRRot;
    const fRot = side === 'L' ? pose.footLRot : pose.footRRot;

    const hipMat = new THREE.Matrix4().multiplyMatrices(rootMat, buildMatrix(hipPivot, ulRot));
    const ulMat = new THREE.Matrix4().multiplyMatrices(hipMat, buildMatrix(R15_CONSTANTS.UPPER_LEG_OFFSET, [0, 0, 0]));
    parts.push(makePart(`UpperLeg${side}`, ulMat, R15_CONSTANTS.UPPER_LEG_SIZE));

    const knMat = new THREE.Matrix4().multiplyMatrices(hipMat, buildMatrix(R15_CONSTANTS.KNEE_PIVOT, llRot));
    const llMat = new THREE.Matrix4().multiplyMatrices(knMat, buildMatrix(R15_CONSTANTS.LOWER_LEG_OFFSET, [0, 0, 0]));
    parts.push(makePart(`LowerLeg${side}`, llMat, R15_CONSTANTS.LOWER_LEG_SIZE));

    const anMat = new THREE.Matrix4().multiplyMatrices(knMat, buildMatrix(R15_CONSTANTS.ANKLE_PIVOT, fRot));
    const fMat = new THREE.Matrix4().multiplyMatrices(anMat, buildMatrix(R15_CONSTANTS.FOOT_OFFSET, [0, 0, 0]));
    parts.push(makePart(`Foot${side}`, fMat, R15_CONSTANTS.FOOT_SIZE));
  }

  return parts;
}

export function getR15WeaponSegment(
  pose: R15Pose,
  bladeLength = 3.0
): { hilt: Vec3; tip: Vec3; dir: Vec3; handCenter: Vec3 } {
  const sq = volumePreservingScale(pose.squashY ?? 1);
  const rootMat = new THREE.Matrix4().compose(
    new THREE.Vector3(...pose.rootPos),
    new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        degToRad(pose.rootRot[0]),
        degToRad(pose.rootRot[1]),
        degToRad(pose.rootRot[2]),
        'XYZ'
      )
    ),
    new THREE.Vector3(...sq)
  );
  const waistMat = new THREE.Matrix4().multiplyMatrices(
    rootMat,
    buildMatrix(R15_CONSTANTS.WAIST_PIVOT, pose.waistRot)
  );
  const shMat = new THREE.Matrix4().multiplyMatrices(
    waistMat,
    buildMatrix(R15_CONSTANTS.SHOULDER_R_PIVOT, pose.upperArmRRot)
  );
  const elMat = new THREE.Matrix4().multiplyMatrices(
    shMat,
    buildMatrix(R15_CONSTANTS.ELBOW_PIVOT, pose.lowerArmRRot)
  );
  const wrMat = new THREE.Matrix4().multiplyMatrices(
    elMat,
    buildMatrix(R15_CONSTANTS.WRIST_PIVOT, pose.handRRot)
  );

  const hiltV = new THREE.Vector3(0, -0.18, 0).applyMatrix4(wrMat);
  const tipV = new THREE.Vector3(0, -0.18, bladeLength).applyMatrix4(wrMat);
  const dirV = new THREE.Vector3().subVectors(tipV, hiltV).normalize();
  const handV = new THREE.Vector3(...R15_CONSTANTS.HAND_OFFSET).applyMatrix4(wrMat);

  return {
    hilt: [hiltV.x, hiltV.y, hiltV.z],
    tip: [tipV.x, tipV.y, tipV.z],
    dir: [dirV.x, dirV.y, dirV.z],
    handCenter: [handV.x, handV.y, handV.z],
  };
}

function aabbOverlapDepth(aMin: Vec3, aMax: Vec3, bMin: Vec3, bMax: Vec3): number {
  const ox = Math.min(aMax[0], bMax[0]) - Math.max(aMin[0], bMin[0]);
  const oy = Math.min(aMax[1], bMax[1]) - Math.max(aMin[1], bMin[1]);
  const oz = Math.min(aMax[2], bMax[2]) - Math.max(aMin[2], bMin[2]);
  if (ox <= 0 || oy <= 0 || oz <= 0) return 0;
  return Math.min(ox, oy, oz);
}

export interface CollisionCheckResult {
  bodyInterpenetrations: Array<{ partA: string; partB: string; depth: number }>;
  stagePenetrations: Array<{ part: string; colliderId: string; depth: number }>;
  floorPenetrations: Array<{ part: string; minY: number }>;
  clashContactPoint: Vec3;
  strikeToGuardDist: number;
}

export function checkFighterCollisions3D(
  poseA: R15Pose,
  poseB: R15Pose,
  stageColliders: StageCollider[] = []
): CollisionCheckResult {
  const partsA = computeR15WorldParts(poseA);
  const partsB = computeR15WorldParts(poseB);

  const bodyInterpenetrations: CollisionCheckResult['bodyInterpenetrations'] = [];
  for (const pa of partsA) {
    for (const pb of partsB) {
      const depth = aabbOverlapDepth(pa.min, pa.max, pb.min, pb.max);
      if (depth > 0.15) {
        bodyInterpenetrations.push({ partA: pa.name, partB: pb.name, depth });
      }
    }
  }

  const stagePenetrations: CollisionCheckResult['stagePenetrations'] = [];
  const floorPenetrations: CollisionCheckResult['floorPenetrations'] = [];

  for (const [label, parts] of [
    ['A', partsA],
    ['B', partsB],
  ] as const) {
    for (const p of parts) {
      if (p.min[1] < -0.08) {
        floorPenetrations.push({ part: `${label}.${p.name}`, minY: p.min[1] });
      }
      for (const col of stageColliders) {
        if (col.id === 'floor') continue;
        const depth = aabbOverlapDepth(p.min, p.max, col.min, col.max);
        if (depth > 0.08) {
          stagePenetrations.push({
            part: `${label}.${p.name}`,
            colliderId: col.id,
            depth,
          });
        }
      }
    }
  }

  const handRA = partsA.find((p) => p.name === 'HandR')!;
  const guardBL = partsB.find((p) => p.name === 'LowerArmL')!;
  const guardBR = partsB.find((p) => p.name === 'LowerArmR')!;
  // Extend HandR along its pointing axis to represent the 2.0-stud EnergyBlade
  const dirX = handRA.p0[0] - handRA.p1[0];
  const dirY = handRA.p0[1] - handRA.p1[1];
  const dirZ = handRA.p0[2] - handRA.p1[2];
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  const bladeTip: Vec3 = [
    handRA.p0[0] + (dirX / len) * 1.8,
    handRA.p0[1] + (dirY / len) * 1.8,
    handRA.p0[2] + (dirZ / len) * 1.8,
  ];
  const segL = segmentSegmentClosest3D(handRA.p0, bladeTip, guardBL.p0, guardBL.p1);
  const segR = segmentSegmentClosest3D(handRA.p0, bladeTip, guardBR.p0, guardBR.p1);
  const seg = segL.dist <= segR.dist ? segL : segR;

  return {
    bodyInterpenetrations,
    stagePenetrations,
    floorPenetrations,
    clashContactPoint: seg.midpoint,
    strikeToGuardDist: seg.dist,
  };
}

export function resolveFighterAntiPhase(
  poseA: R15Pose,
  poseB: R15Pose,
  stageColliders: StageCollider[] = []
): { poseA: R15Pose; poseB: R15Pose } {
  let a = { ...poseA, rootPos: [...poseA.rootPos] as Vec3 };
  let b = { ...poseB, rootPos: [...poseB.rootPos] as Vec3 };

  for (let iter = 0; iter < 8; iter++) {
    const res = checkFighterCollisions3D(a, b, stageColliders);
    if (res.bodyInterpenetrations.length === 0 && res.floorPenetrations.length === 0) {
      break;
    }
    if (res.bodyInterpenetrations.length > 0) {
      const push = 0.2;
      if (a.rootPos[0] <= b.rootPos[0]) {
        a.rootPos[0] -= push;
        b.rootPos[0] += push;
      } else {
        a.rootPos[0] += push;
        b.rootPos[0] -= push;
      }
    }
    for (const fp of res.floorPenetrations) {
      const dy = Math.abs(fp.minY);
      if (fp.part.startsWith('A.')) a.rootPos[1] += dy;
      if (fp.part.startsWith('B.')) b.rootPos[1] += dy;
    }
  }

  return { poseA: a, poseB: b };
}
