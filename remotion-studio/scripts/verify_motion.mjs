import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve('remotion-studio/node_modules/esbuild'));

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-motion-'));
const entryFile = path.join(tmpDir, 'entry.ts');
const outFile = path.join(tmpDir, 'bundle.mjs');

const mathPath = path.resolve('remotion-studio/src/episodes/CrimsonScarfDuel/scene3d/rig3dMath.ts').replace(/\\/g, '/');
const choreoPath = path.resolve('remotion-studio/src/episodes/CrimsonScarfDuel/scene3d/choreography3d.ts').replace(/\\/g, '/');

fs.writeFileSync(
  entryFile,
  `export { evaluateRig3D } from '${mathPath}';\nexport { HERO_KEYFRAMES_3D, RIVAL_KEYFRAMES_3D, CLASH_EVENTS_3D } from '${choreoPath}';\n`
);

await esbuild.build({
  entryPoints: [entryFile],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: outFile,
  logLevel: 'silent',
});

const { evaluateRig3D, HERO_KEYFRAMES_3D, RIVAL_KEYFRAMES_3D, CLASH_EVENTS_3D } = await import(
  pathToFileURL(outFile).href
);

fs.rmSync(tmpDir, { recursive: true, force: true });

const TOTAL_FRAMES = 540;
const EXPECTED_CLASHES = [76, 116, 179, 205, 234, 264, 294, 324, 352];
const JOINT_KEYS = [
  'x', 'y', 'z', 'yaw', 'roll', 'torsoLean', 'torsoTwist', 'headPitch',
  'lShoulderX', 'lShoulderZ', 'lElbowX', 'rShoulderX', 'rShoulderZ', 'rElbowX',
  'weaponPitch', 'weaponYaw', 'lHipX', 'lKneeX', 'rHipX', 'rKneeX',
];

let failed = false;
const fail = (msg) => {
  console.error(`FAIL: ${msg}`);
  failed = true;
};

// 1. Keyframe count & clash alignment
if (HERO_KEYFRAMES_3D.length < 35) {
  fail(`HERO_KEYFRAMES_3D has ${HERO_KEYFRAMES_3D.length} keyframes (expected >= 35)`);
}
if (RIVAL_KEYFRAMES_3D.length < 35) {
  fail(`RIVAL_KEYFRAMES_3D has ${RIVAL_KEYFRAMES_3D.length} keyframes (expected >= 35)`);
}

const clashFrames = CLASH_EVENTS_3D.map((c) => c.frame);
if (JSON.stringify(clashFrames) !== JSON.stringify(EXPECTED_CLASHES)) {
  fail(`CLASH_EVENTS_3D frames ${JSON.stringify(clashFrames)} !== ${JSON.stringify(EXPECTED_CLASHES)}`);
}

// 2. Evaluate all 540 frames (0..539)
const heroPoses = [];
const rivalPoses = [];
for (let f = 0; f < TOTAL_FRAMES; f++) {
  heroPoses.push(evaluateRig3D(HERO_KEYFRAMES_3D, f));
  rivalPoses.push(evaluateRig3D(RIVAL_KEYFRAMES_3D, f, undefined, 1.5));
}

// 3. Assert ZERO dead 10-frame windows (total joint delta > 0.08 rad)
const checkDeadWindows = (poses, name) => {
  let deadCount = 0;
  for (let start = 0; start <= TOTAL_FRAMES - 10; start++) {
    let totalDelta = 0;
    for (let f = start + 1; f < start + 10; f++) {
      for (const k of JOINT_KEYS) {
        totalDelta += Math.abs(poses[f][k] - poses[f - 1][k]);
      }
    }
    if (totalDelta <= 0.08) {
      deadCount++;
      if (deadCount <= 5) {
        fail(`${name} dead 10-frame window [${start}..${start + 9}]: totalDelta=${totalDelta.toFixed(4)} <= 0.08`);
      }
    }
  }
  if (deadCount > 5) {
    fail(`${name} had ${deadCount} total dead 10-frame windows`);
  }
};

checkDeadWindows(heroPoses, 'Hero');
checkDeadWindows(rivalPoses, 'Rival');

// 4. Assert peak arm swing speed >= 0.14 rad/frame + total arm sweep >= 0.9 rad in [clashFrame - 10, clashFrame]
for (const cf of EXPECTED_CLASHES) {
  for (const [name, poses] of [['Hero', heroPoses], ['Rival', rivalPoses]]) {
    let maxSpeed = 0;
    let totalSweep = 0;
    for (let f = cf - 9; f <= cf; f++) {
      const d = Math.abs(poses[f].rShoulderX - poses[f - 1].rShoulderX);
      if (d > maxSpeed) maxSpeed = d;
      totalSweep += d;
    }
    if (maxSpeed < 0.14) {
      fail(`${name} clash f${cf}: peak rShoulderX speed ${maxSpeed.toFixed(4)} < 0.14 rad/frame`);
    }
    if (totalSweep < 0.9) {
      fail(`${name} clash f${cf}: total rShoulderX sweep ${totalSweep.toFixed(4)} < 0.9 rad`);
    }
  }
}

if (failed) {
  process.exit(1);
}

console.log(
  `PASS: ${TOTAL_FRAMES} frames verified | Hero KFs=${HERO_KEYFRAMES_3D.length}, Rival KFs=${RIVAL_KEYFRAMES_3D.length} | 0 dead 10-frame windows | all ${EXPECTED_CLASHES.length} clashes passed swing speed & sweep checks.`
);
