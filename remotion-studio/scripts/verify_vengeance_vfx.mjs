import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve('remotion-studio/node_modules/esbuild'));

const choreoEntry = path.resolve(
  'remotion-studio/src/episodes/VengeanceLoopPreview/choreography.ts'
);
const stageEntry = path.resolve(
  'remotion-studio/src/lib/gauntlet/QuadGauntletStage.tsx'
);
const actingEntry = path.resolve(
  'remotion-studio/src/lib/gauntlet/actingPoses.ts'
);
const rigEntry = path.resolve('remotion-studio/src/lib/stickman/rigMath.ts');

const buildRes = esbuild.buildSync({
  stdin: {
    contents: `
      export * from ${JSON.stringify(choreoEntry)};
      export { GAUNTLET_SAFE_ZONE } from ${JSON.stringify(stageEntry)};
      export { GAUNTLET_STYLE_BASE, PANEL_GROUND_Y } from ${JSON.stringify(actingEntry)};
      export { forwardJoints } from ${JSON.stringify(rigEntry)};
    `,
    resolveDir: path.dirname(choreoEntry),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  external: ['react', 'remotion'],
});

const tmpFile = path.resolve('remotion-studio/scripts/.tmp_verify_vengeance.mjs');
fs.writeFileSync(tmpFile, buildRes.outputFiles[0].text);

const mod = await import('file:///' + tmpFile.replace(/\\/g, '/'));
fs.unlinkSync(tmpFile);

const {
  evalAct1Scene,
  evalPanelPose,
  ACT1_GROUND_Y,
  PREVIEW_TOTAL_FRAMES,
  GAUNTLET_SAFE_ZONE,
  GAUNTLET_STYLE_BASE,
  PANEL_GROUND_Y,
  forwardJoints,
} = mod;

const errors = [];

// Safe-zone geometry check
const panelsMaxX = GAUNTLET_SAFE_ZONE.panelsX + GAUNTLET_SAFE_ZONE.gridW * 2 + GAUNTLET_SAFE_ZONE.gap;
const panelsMinY = GAUNTLET_SAFE_ZONE.panelsY;
const footerMaxY = GAUNTLET_SAFE_ZONE.footerY + GAUNTLET_SAFE_ZONE.footerH;
if (panelsMaxX > 955) errors.push(`panelsMaxX=${panelsMaxX} > 955`);
if (panelsMinY < 290) errors.push(`panelsMinY=${panelsMinY} < 290`);
if (footerMaxY > 1595) errors.push(`footerMaxY=${footerMaxY} > 1595`);

// Act 1 300-frame check + exact loop closure
let prevAct1Joints = null;
for (let f = 0; f < PREVIEW_TOTAL_FRAMES; f++) {
  const st = evalAct1Scene(f, PREVIEW_TOTAL_FRAMES);
  const j = forwardJoints(st.pose, GAUNTLET_STYLE_BASE);
  for (const [k, pt] of Object.entries(j)) {
    if (Number.isNaN(pt.x) || Number.isNaN(pt.y)) {
      errors.push(`ACT1 f${f}: NaN in ${k}`);
    }
  }
  const maxFootY = Math.max(j.footL.y, j.footR.y);
  if (Math.abs(maxFootY - ACT1_GROUND_Y) > 2.5) {
    errors.push(`ACT1 f${f}: maxFootY=${maxFootY.toFixed(1)} not within +-2.5px of ${ACT1_GROUND_Y}`);
  }
  if (prevAct1Joints) {
    const hipDelta = Math.hypot(j.hip.x - prevAct1Joints.hip.x, j.hip.y - prevAct1Joints.hip.y);
    if (hipDelta > 45) {
      errors.push(`ACT1 f${f}: hip teleport delta=${hipDelta.toFixed(1)} > 45px`);
    }
  }
  prevAct1Joints = j;
}

// Exact loop closure assertion: f0 === f299
const s0 = evalAct1Scene(0, PREVIEW_TOTAL_FRAMES);
const sEnd = evalAct1Scene(PREVIEW_TOTAL_FRAMES - 1, PREVIEW_TOTAL_FRAMES);
const j0 = forwardJoints(s0.pose, GAUNTLET_STYLE_BASE);
const jEnd = forwardJoints(sEnd.pose, GAUNTLET_STYLE_BASE);
let maxLoopDelta = 0;
for (const k of Object.keys(j0)) {
  maxLoopDelta = Math.max(maxLoopDelta, Math.hypot(j0[k].x - jEnd[k].x, j0[k].y - jEnd[k].y));
}
if (maxLoopDelta > 0.001) {
  errors.push(`Loop closure failed: max joint delta f0 vs f299 = ${maxLoopDelta}`);
}
if (s0.mood !== sEnd.mood) {
  errors.push(`Loop closure mood mismatch: ${s0.mood} vs ${sEnd.mood}`);
}
if (s0.rainDirection !== sEnd.rainDirection) {
  errors.push(`Loop closure rainDirection mismatch: ${s0.rainDirection} vs ${sEnd.rainDirection}`);
}

// 4-panel grounding check
for (const panel of ['wrath', 'judgment', 'haunting', 'ascension']) {
  for (let f = 80; f < 220; f++) {
    const p = evalPanelPose(panel, f);
    const j = forwardJoints(p, GAUNTLET_STYLE_BASE);
    const maxFootY = Math.max(j.footL.y, j.footR.y);
    if (Math.abs(maxFootY - PANEL_GROUND_Y) > 2.5) {
      errors.push(`${panel} f${f}: maxFootY=${maxFootY.toFixed(1)} not within +-2.5px of ${PANEL_GROUND_Y}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`verify_vengeance_vfx FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 20)) console.error('  -', e);
  process.exit(1);
}

console.log(
  `verify_vengeance_vfx PASSED: 300/300 frames verified (0 NaN, 0 teleports, grounded +-2.5px, exact loop closure f0===f299 delta=${maxLoopDelta}, mood=${s0.mood}, rainDirection=${s0.rainDirection}, safe-zone OK).`
);
