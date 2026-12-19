import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve('remotion-studio/node_modules/esbuild'));

const entry = path.resolve('remotion-studio/src/episodes/CrimsonScarfDuel/sakuga25d/choreography25d.ts');
const mathEntry = path.resolve('remotion-studio/src/episodes/CrimsonScarfDuel/sakuga25d/rig25dMath.ts');

const buildRes = esbuild.buildSync({
  stdin: {
    contents: `
      export * from ${JSON.stringify(entry)};
      export * from ${JSON.stringify(mathEntry)};
    `,
    resolveDir: path.dirname(entry),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  external: ['remotion'],
});

const tmpFile = path.resolve('remotion-studio/scripts/.tmp_verify_25d.mjs');
fs.writeFileSync(tmpFile, buildRes.outputFiles[0].text.replace(/from\s+["']remotion["']/g, 'from "node:assert"'));

// Inject a tiny remotion.interpolate shim
const shimCode = `const interpolate = (v, inp, out) => out[0];\n` + buildRes.outputFiles[0].text.replace(/import\s*\{[^}]*\}\s*from\s*["']remotion["'];?/g, '');
fs.writeFileSync(tmpFile, shimCode);

const mod = await import('file:///' + tmpFile.replace(/\\/g, '/'));
fs.unlinkSync(tmpFile);

const {
  HERO_KEYFRAMES_25D,
  RIVAL_KEYFRAMES_25D,
  CLASH_FRAMES_25D,
  DEFAULT_POSE_25D,
  evaluateRig25D,
  getBladeSegment25D,
  getNeckPos25D,
  getSolvedLimbs25D,
  segmentDistanceAndPoint,
} = mod;

const RIVAL_BASE = { ...DEFAULT_POSE_25D, rootX: 860, facing: -1 };
const errors = [];

for (let f = 0; f < 540; f++) {
  const h = evaluateRig25D(HERO_KEYFRAMES_25D, f, DEFAULT_POSE_25D, 0);
  const r = evaluateRig25D(RIVAL_KEYFRAMES_25D, f, RIVAL_BASE, 11);

  const sep = Math.abs(r.rootX - h.rootX);
  if (sep < 220) {
    errors.push(`f${f}: bodySeparation ${sep.toFixed(1)}px < 220px (headbutting!)`);
  }

  const hb = getBladeSegment25D(h);
  const rb = getBladeSegment25D(r);

  if (hb.length > 0 && (hb.tipX - hb.hiltX) * h.facing <= 0) {
    errors.push(`f${f}: Hero blade pointing backward!`);
  }
  if (rb.length > 0 && (rb.tipX - rb.hiltX) * r.facing <= 0) {
    errors.push(`f${f}: Rival blade pointing backward!`);
  }
  if (f >= 96 && f <= 538 && h.bladeLength !== 68) {
    errors.push(`f${f}: Hero broken blade regrew to ${h.bladeLength}px (must stay 68px!)`);
  }

  // Anatomical IK sanity checks
  const hl = getSolvedLimbs25D(h);
  const rl = getSolvedLimbs25D(r);
  if (hl.lLeg.jointX < Math.min(-10, hl.lLeg.endX) - 2 || hl.rLeg.jointX < Math.min(10, hl.rLeg.endX) - 2) {
    errors.push(`f${f}: Hero knee bent backward!`);
  }
  if (rl.lLeg.jointX < Math.min(-10, rl.lLeg.endX) - 2 || rl.rLeg.jointX < Math.min(10, rl.rLeg.endX) - 2) {
    errors.push(`f${f}: Rival knee bent backward!`);
  }
  if (hl.rArm.jointY < Math.min(hl.rShoulder.y, hl.rArm.endY) - 2) {
    errors.push(`f${f}: Hero elbow bent upside-down!`);
  }
  if (rl.rArm.jointY < Math.min(rl.rShoulder.y, rl.rArm.endY) - 2) {
    errors.push(`f${f}: Rival elbow bent upside-down!`);
  }
}

for (const cf of CLASH_FRAMES_25D) {
  const h = evaluateRig25D(HERO_KEYFRAMES_25D, cf, DEFAULT_POSE_25D, 0);
  const r = evaluateRig25D(RIVAL_KEYFRAMES_25D, cf, RIVAL_BASE, 11);
  const hit = segmentDistanceAndPoint(getBladeSegment25D(h), getBladeSegment25D(r));
  if (hit.dist > 38) {
    errors.push(`Clash f${cf}: bladeToBladeDist=${hit.dist.toFixed(1)}px > 38px`);
  }
}

// Hair's breadth checks
const h235 = evaluateRig25D(HERO_KEYFRAMES_25D, 235, DEFAULT_POSE_25D, 0);
const r235 = evaluateRig25D(RIVAL_KEYFRAMES_25D, 235, RIVAL_BASE, 11);
const rBlade235 = getBladeSegment25D(r235);
const hNeck235 = getNeckPos25D(h235);
const dNeck1 = Math.hypot(rBlade235.tipX - hNeck235.x, rBlade235.tipY - hNeck235.y);
if (dNeck1 > 55) errors.push(`f235: Rival tip too far from Hero neck (${dNeck1.toFixed(1)}px > 55px)`);

const h465 = evaluateRig25D(HERO_KEYFRAMES_25D, 465, DEFAULT_POSE_25D, 0);
const r465 = evaluateRig25D(RIVAL_KEYFRAMES_25D, 465, RIVAL_BASE, 11);
const hBlade465 = getBladeSegment25D(h465);
const rNeck465 = getNeckPos25D(r465);
const dNeck2 = Math.hypot(hBlade465.tipX - rNeck465.x, hBlade465.tipY - rNeck465.y);
if (dNeck2 > 55) errors.push(`f465: Hero tip too far from Rival neck (${dNeck2.toFixed(1)}px > 55px)`);

if (errors.length > 0) {
  console.error('FAIL:', errors.slice(0, 10).join('\n'));
  process.exit(1);
}
console.log(`PASS: 540 frames verified | 0 headbutts | 0 backward blades | all 5 clashes <= 38px | hair-breadth neck1=${dNeck1.toFixed(1)}px, neck2=${dNeck2.toFixed(1)}px`);
