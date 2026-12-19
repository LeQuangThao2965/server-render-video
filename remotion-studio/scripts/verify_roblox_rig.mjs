import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve('remotion-studio/node_modules/esbuild'));

const choreoEntry = path.resolve(
  'remotion-studio/src/episodes/RobloxCartoonDemo/choreography.ts'
);
const mathEntry = path.resolve('remotion-studio/src/lib/roblox/r6Math.ts');

const buildRes = esbuild.buildSync({
  stdin: {
    contents: `
      export * from ${JSON.stringify(choreoEntry)};
      export * from ${JSON.stringify(mathEntry)};
    `,
    resolveDir: path.dirname(choreoEntry),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  external: ['three'],
});

const tmpFile = path.resolve('remotion-studio/scripts/.tmp_verify_roblox.mjs');
fs.writeFileSync(tmpFile, buildRes.outputFiles[0].text);

const mod = await import('file:///' + tmpFile.replace(/\\/g, '/'));
fs.unlinkSync(tmpFile);

const {
  evaluateDemoPoses,
  computeR6WorldBounds,
  FIGHTER_A_KEYS,
  FIGHTER_B_KEYS,
} = mod;

const snapFramesA = new Set(FIGHTER_A_KEYS.filter((k) => k.snap).map((k) => k.frame));
const snapFramesB = new Set(FIGHTER_B_KEYS.filter((k) => k.snap).map((k) => k.frame));

const errors = [];

function checkNoNaN(pose, label, frame) {
  const vecs = [
    pose.rootPos,
    pose.rootRot,
    pose.torsoRot,
    pose.headRot,
    pose.armLRot,
    pose.armRRot,
    pose.legLRot,
    pose.legRRot,
  ];
  for (const v of vecs) {
    if (v.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
      errors.push(`f${frame} ${label}: NaN detected in vector ${JSON.stringify(v)}`);
    }
  }
  const nums = [
    pose.squashY ?? 1,
    pose.armLSmear ?? 0,
    pose.armRSmear ?? 0,
    pose.legLSmear ?? 0,
    pose.legRSmear ?? 0,
  ];
  if (nums.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
    errors.push(`f${frame} ${label}: NaN detected in scalar`);
  }
}

function checkSmear(pose, label, frame) {
  const smears = [
    pose.armLSmear ?? 0,
    pose.armRSmear ?? 0,
    pose.legLSmear ?? 0,
    pose.legRSmear ?? 0,
  ];
  for (const s of smears) {
    if (s > 0.75 + 1e-6 || s < 0) {
      errors.push(`f${frame} ${label}: smear ${s} out of [0, 0.75]`);
    }
  }
}

function checkDeltaDeg(prev, curr, label, frame, isSnap) {
  if (!prev || isSnap) return;
  const joints = [
    'rootRot',
    'torsoRot',
    'headRot',
    'armLRot',
    'armRRot',
    'legLRot',
    'legRRot',
  ];
  for (const j of joints) {
    for (let i = 0; i < 3; i++) {
      const diff = Math.abs(((((curr[j][i] - prev[j][i]) % 360) + 540) % 360) - 180);
      if (diff > 125) {
        errors.push(`f${frame} ${label}: ${j}[${i}] deltaDeg=${diff.toFixed(1)} > 125`);
      }
    }
  }
}

let prevA = null;
let prevB = null;

for (let f = 0; f < 120; f++) {
  const { fighterA, fighterB } = evaluateDemoPoses(f);

  checkNoNaN(fighterA, 'fighterA', f);
  checkNoNaN(fighterB, 'fighterB', f);
  checkSmear(fighterA, 'fighterA', f);
  checkSmear(fighterB, 'fighterB', f);
  checkDeltaDeg(prevA, fighterA, 'fighterA', f, snapFramesA.has(f));
  checkDeltaDeg(prevB, fighterB, 'fighterB', f, snapFramesB.has(f));

  if (!fighterA.airborne) {
    const bA = computeR6WorldBounds(fighterA);
    if (Math.abs(bA.minFootY) > 0.08) {
      errors.push(`f${f} fighterA: minFootY=${bA.minFootY.toFixed(3)} not within +-0.08 of 0`);
    }
  }
  if (!fighterB.airborne) {
    const bB = computeR6WorldBounds(fighterB);
    if (Math.abs(bB.minFootY) > 0.08) {
      errors.push(`f${f} fighterB: minFootY=${bB.minFootY.toFixed(3)} not within +-0.08 of 0`);
    }
  }

  const sep = Math.abs(fighterB.rootPos[0] - fighterA.rootPos[0]);
  if (sep < 2.0) {
    errors.push(`f${f}: separation ${sep.toFixed(2)} < 2.0 studs`);
  }

  if (fighterA.rootRot[1] <= 0 || fighterB.rootRot[1] >= 0) {
    errors.push(
      `f${f}: fighters not facing each other (A.rotY=${fighterA.rootRot[1]}, B.rotY=${fighterB.rootRot[1]})`
    );
  }

  prevA = fighterA;
  prevB = fighterB;
}

if (errors.length > 0) {
  console.error(`verify_roblox_rig FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 20)) console.error('  -', e);
  process.exit(1);
}

console.log('verify_roblox_rig PASSED: 120/120 frames verified (0 NaN, smear <= 0.75, |deltaDeg| <= 125/f, grounded +-0.08, sep >= 2.0, facing each other).');
