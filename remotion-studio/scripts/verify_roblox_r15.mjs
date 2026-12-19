import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve('remotion-studio/node_modules/esbuild'));

const choreoEntry = path.resolve(
  'remotion-studio/src/episodes/RobloxR15CinematicDemo/choreography.ts'
);
const mathEntry = path.resolve('remotion-studio/src/lib/roblox/r15Math.ts');
const colEntry = path.resolve('remotion-studio/src/lib/roblox/r15Collision.ts');
const arenaEntry = path.resolve('remotion-studio/src/lib/roblox/RobloxRefArena3D.tsx');

const buildRes = esbuild.buildSync({
  stdin: {
    contents: `
      export * from ${JSON.stringify(choreoEntry)};
      export * from ${JSON.stringify(mathEntry)};
      export * from ${JSON.stringify(colEntry)};
      export { STAGE_COLLIDERS } from ${JSON.stringify(arenaEntry)};
    `,
    resolveDir: path.dirname(choreoEntry),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  external: ['three', 'react', 'remotion'],
});

const tmpFile = path.resolve('remotion-studio/scripts/.tmp_verify_r15.mjs');
fs.writeFileSync(tmpFile, buildRes.outputFiles[0].text);

const mod = await import('file:///' + tmpFile.replace(/\\/g, '/'));
fs.unlinkSync(tmpFile);

const {
  evaluateR15DemoPoses,
  computeR15WorldBounds,
  computeR15WorldParts,
  checkFighterCollisions3D,
  getR15WeaponSegment,
  segmentSegmentClosest3D,
  STAGE_COLLIDERS,
  R15_FIGHTER_A_KEYS,
  R15_FIGHTER_B_KEYS,
} = mod;

const snapFramesA = new Set(R15_FIGHTER_A_KEYS.filter((k) => k.snap).map((k) => k.frame));
const snapFramesB = new Set(R15_FIGHTER_B_KEYS.filter((k) => k.snap).map((k) => k.frame));

const errors = [];

const JOINTS = [
  'rootRot',
  'waistRot',
  'headRot',
  'upperArmLRot',
  'upperArmRRot',
  'lowerArmLRot',
  'lowerArmRRot',
  'handLRot',
  'handRRot',
  'upperLegLRot',
  'upperLegRRot',
  'lowerLegLRot',
  'lowerLegRRot',
  'footLRot',
  'footRRot',
];

function checkPose(pose, label, frame) {
  for (const key of ['rootPos', ...JOINTS]) {
    if (pose[key].some((n) => typeof n !== 'number' || Number.isNaN(n))) {
      errors.push(`f${frame} ${label}: NaN in ${key}`);
    }
  }
  if (typeof (pose.squashY ?? 1) !== 'number' || Number.isNaN(pose.squashY ?? 1)) {
    errors.push(`f${frame} ${label}: NaN in squashY`);
  }
  if (pose.lowerArmLRot[0] > 0.01 || pose.lowerArmLRot[0] < -150.01) {
    errors.push(`f${frame} ${label}: lowerArmL hyperextension (${pose.lowerArmLRot[0].toFixed(1)} deg)`);
  }
  if (pose.lowerArmRRot[0] > 0.01 || pose.lowerArmRRot[0] < -150.01) {
    errors.push(`f${frame} ${label}: lowerArmR hyperextension (${pose.lowerArmRRot[0].toFixed(1)} deg)`);
  }
  if (pose.lowerLegLRot[0] < -0.01 || pose.lowerLegLRot[0] > 145.01) {
    errors.push(`f${frame} ${label}: lowerLegL hyperextension (${pose.lowerLegLRot[0].toFixed(1)} deg)`);
  }
  if (pose.lowerLegRRot[0] < -0.01 || pose.lowerLegRRot[0] > 145.01) {
    errors.push(`f${frame} ${label}: lowerLegR hyperextension (${pose.lowerLegRRot[0].toFixed(1)} deg)`);
  }
}

function checkDeltaDeg(prev, curr, label, frame, isSnap) {
  if (!prev || isSnap) return;
  for (const j of JOINTS) {
    for (let i = 0; i < 3; i++) {
      const diff = Math.abs(((((curr[j][i] - prev[j][i]) % 360) + 540) % 360) - 180);
      if (diff > 125) {
        errors.push(`f${frame} ${label}: ${j}[${i}] deltaDeg=${diff.toFixed(1)} > 125`);
      }
    }
  }
  const dx = curr.rootPos[0] - prev.rootPos[0];
  const dy = curr.rootPos[1] - prev.rootPos[1];
  const dz = curr.rootPos[2] - prev.rootPos[2];
  const stepDist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (stepDist > 1.5) {
    errors.push(`f${frame} ${label}: teleport spike rootPos delta=${stepDist.toFixed(2)} > 1.5`);
  }
}

function totalPartTravel(partsPrev, partsCurr) {
  let sum = 0;
  for (let i = 0; i < partsCurr.length; i++) {
    const a = partsPrev[i].center;
    const b = partsCurr[i].center;
    sum += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  return sum;
}

let prevA = null;
let prevB = null;
let prevPartsA = null;
let prevPartsB = null;
const travelA = [];
const travelB = [];
let minClashDist = Infinity;

for (let f = 0; f < 120; f++) {
  const { fighterA, fighterB } = evaluateR15DemoPoses(f);

  checkPose(fighterA, 'fighterA', f);
  checkPose(fighterB, 'fighterB', f);
  checkDeltaDeg(prevA, fighterA, 'fighterA', f, snapFramesA.has(f));
  checkDeltaDeg(prevB, fighterB, 'fighterB', f, snapFramesB.has(f));

  if (!fighterA.airborne) {
    const bA = computeR15WorldBounds(fighterA);
    if (Math.abs(bA.minFootY) > 0.08) {
      errors.push(`f${f} fighterA: minFootY=${bA.minFootY.toFixed(3)} not within +-0.08 of 0`);
    }
  }
  if (!fighterB.airborne) {
    const bB = computeR15WorldBounds(fighterB);
    if (Math.abs(bB.minFootY) > 0.08) {
      errors.push(`f${f} fighterB: minFootY=${bB.minFootY.toFixed(3)} not within +-0.08 of 0`);
    }
  }

  const sep = Math.abs(fighterB.rootPos[0] - fighterA.rootPos[0]);
  if (sep < 2.2) {
    errors.push(`f${f}: separation ${sep.toFixed(2)} < 2.2 studs`);
  }

  if (f >= 48 && f <= 50) {
    const wA = getR15WeaponSegment(fighterA, 3.0);
    const wB = getR15WeaponSegment(fighterB, 3.0);
    const clash = segmentSegmentClosest3D(wA.hilt, wA.tip, wB.hilt, wB.tip);
    minClashDist = Math.min(minClashDist, clash.dist);
    if (clash.dist > 0.18) {
      errors.push(`f${f}: bladeToBladeDist ${clash.dist.toFixed(3)} > 0.18 studs`);
    }
    const projT = (p, hilt, tip) => {
      const vx = tip[0] - hilt[0], vy = tip[1] - hilt[1], vz = tip[2] - hilt[2];
      const lenSq = vx * vx + vy * vy + vz * vz || 1;
      return ((p[0] - hilt[0]) * vx + (p[1] - hilt[1]) * vy + (p[2] - hilt[2]) * vz) / lenSq;
    };
    const tA = projT(clash.pointA, wA.hilt, wA.tip);
    const tB = projT(clash.pointB, wB.hilt, wB.tip);
    if (tA < 0.15 || tA > 0.9 || tB < 0.15 || tB > 0.9) {
      errors.push(`f${f}: blade contact not on steel (tA=${tA.toFixed(2)}, tB=${tB.toFixed(2)})`);
    }
    const dot = wA.dir[0] * wB.dir[0] + wA.dir[1] * wB.dir[1] + wA.dir[2] * wB.dir[2];
    const crossAngle = (Math.acos(Math.min(1, Math.max(-1, dot))) * 180) / Math.PI;
    if (crossAngle < 30 || crossAngle > 140) {
      errors.push(`f${f}: bladeCrossAngle ${crossAngle.toFixed(1)} deg outside [30, 140]`);
    }
    const handDist = Math.hypot(
      wA.handCenter[0] - wB.handCenter[0],
      wA.handCenter[1] - wB.handCenter[1],
      wA.handCenter[2] - wB.handCenter[2]
    );
    if (handDist < 1.1) {
      errors.push(`f${f}: handToHandDist ${handDist.toFixed(2)} < 1.10 (looks like hand punching!)`);
    }
  }

  if (f <= 12) {
    const wA = getR15WeaponSegment(fighterA, 3.0);
    const wB = getR15WeaponSegment(fighterB, 3.0);
    const toB = [
      fighterB.rootPos[0] - fighterA.rootPos[0],
      0,
      fighterB.rootPos[2] - fighterA.rootPos[2],
    ];
    const lenAB = Math.hypot(toB[0], toB[2]) || 1;
    const dotA = (wA.dir[0] * toB[0] + wA.dir[2] * toB[2]) / lenAB;
    const dotB = (wB.dir[0] * -toB[0] + wB.dir[2] * -toB[2]) / lenAB;
    if (dotA < 0.4 || dotB < 0.4) {
      errors.push(`f${f}: pre-clash blade not aimed at opponent (dotA=${dotA.toFixed(2)}, dotB=${dotB.toFixed(2)})`);
    }
  }

  if (fighterA.rootRot[1] <= 0 || fighterB.rootRot[1] >= 0) {
    errors.push(
      `f${f}: fighters not facing each other (A.rotY=${fighterA.rootRot[1]}, B.rotY=${fighterB.rootRot[1]})`
    );
  }

  // Gate 1: Zero Phasing Gate
  const col = checkFighterCollisions3D(fighterA, fighterB, STAGE_COLLIDERS);
  if (col.bodyInterpenetrations.length > 0) {
    const first = col.bodyInterpenetrations[0];
    errors.push(`f${f}: body interpenetration ${first.partA}<->${first.partB} depth=${first.depth.toFixed(3)}`);
  }
  if (col.stagePenetrations.length > 0) {
    const first = col.stagePenetrations[0];
    errors.push(`f${f}: stage penetration ${first.part}<->${first.colliderId} depth=${first.depth.toFixed(3)}`);
  }
  if (col.floorPenetrations.length > 0) {
    const first = col.floorPenetrations[0];
    errors.push(`f${f}: floor penetration ${first.part} minY=${first.minY.toFixed(3)}`);
  }

  // Gate 2: Real Clash Contact Gate (f48..50) handled by bladeToBladeDist <= 0.18 above

  // Gate 3: Zero Dead-Window Gate
  const partsA = computeR15WorldParts(fighterA);
  const partsB = computeR15WorldParts(fighterB);
  if (prevPartsA && prevPartsB) {
    travelA.push(totalPartTravel(prevPartsA, partsA));
    travelB.push(totalPartTravel(prevPartsB, partsB));
  }

  prevA = fighterA;
  prevB = fighterB;
  prevPartsA = partsA;
  prevPartsB = partsB;
}

for (const [label, arr] of [
  ['fighterA', travelA],
  ['fighterB', travelB],
]) {
  for (let i = 0; i <= arr.length - 18; i++) {
    let windowSum = 0;
    for (let j = 0; j < 18; j++) windowSum += arr[i + j];
    if (windowSum < 0.15) {
      errors.push(`${label}: dead window f${i + 1}..f${i + 18} total 3D joint travel=${windowSum.toFixed(3)} < 0.15`);
      break;
    }
  }
}

if (errors.length > 0) {
  console.error(`verify_roblox_r15 FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 20)) console.error('  -', e);
  process.exit(1);
}

console.log(
  `verify_roblox_r15 PASSED: 120/120 frames verified (0 NaN, 0 hyperextensions, 0 phasing/stage penetrations, clashDist=${minClashDist.toFixed(3)}<=0.45, 0 dead windows >=18f, grounded +-0.08, sep >=2.2).`
);
