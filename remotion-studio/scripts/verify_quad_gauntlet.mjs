import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve('remotion-studio/node_modules/esbuild'));

const choreoEntry = path.resolve(
  'remotion-studio/src/episodes/QuadPowerGauntletEp01/choreography.ts'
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

const tmpFile = path.resolve('remotion-studio/scripts/.tmp_verify_gauntlet.mjs');
fs.writeFileSync(tmpFile, buildRes.outputFiles[0].text);

const mod = await import('file:///' + tmpFile.replace(/\\/g, '/'));
fs.unlinkSync(tmpFile);

const {
  evalHeroPanel,
  evalGreedPanel,
  evalLazyPanel,
  evalMadnessPanel,
  evalMeteorState,
  METEOR_RADIUS,
  HERO_SHIELD_TOP_Y,
  LAZY_ARCH_TOP_Y,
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

const panels = [
  ['HERO', evalHeroPanel, 'hero'],
  ['GREED', evalGreedPanel, 'greed'],
  ['LAZY', evalLazyPanel, 'lazy'],
  ['MADNESS', evalMadnessPanel, 'madness'],
];

for (const [name, evalFn, panelKey] of panels) {
  let prevJoints = null;
  let deadStreak = 0;

  for (let f = 0; f < 360; f++) {
    const res = evalFn(f);
    const j = forwardJoints(res.pose, GAUNTLET_STYLE_BASE);

    for (const [k, pt] of Object.entries(j)) {
      if (Number.isNaN(pt.x) || Number.isNaN(pt.y)) {
        errors.push(`${name} f${f}: NaN in ${k}`);
      }
    }

    // No teleport jumps (hip delta <= 45px)
    if (prevJoints) {
      const hipDelta = Math.hypot(j.hip.x - prevJoints.hip.x, j.hip.y - prevJoints.hip.y);
      if (hipDelta > 45) {
        errors.push(`${name} f${f}: hip teleport delta=${hipDelta.toFixed(1)} > 45px`);
      }
    }

    // Grounded feet +-2.5px of 650 when not airborne
    if (!res.airborne) {
      const maxFootY = Math.max(j.footL.y, j.footR.y);
      if (Math.abs(maxFootY - PANEL_GROUND_Y) > 2.5) {
        errors.push(`${name} f${f}: maxFootY=${maxFootY.toFixed(1)} not within +-2.5px of ${PANEL_GROUND_Y}`);
      }
    }

    // Hero anti-phasing + raised hands
    if (panelKey === 'hero') {
      const m = evalMeteorState('hero', f);
      if (m.visible && !m.shattered && m.y + METEOR_RADIUS > HERO_SHIELD_TOP_Y + 2) {
        errors.push(`HERO f${f}: meteor bottom ${(m.y + METEOR_RADIUS).toFixed(1)} phased below shield ${HERO_SHIELD_TOP_Y}`);
      }
      if (f >= 160 && (j.wristL.y >= j.head.y || j.wristR.y >= j.head.y)) {
        errors.push(`HERO f${f}: hands not raised above head (wristL.y=${j.wristL.y.toFixed(1)}, wristR.y=${j.wristR.y.toFixed(1)}, head.y=${j.head.y.toFixed(1)})`);
      }
    }

    // Lazy anti-phasing + head inside bunker
    if (panelKey === 'lazy') {
      const m = evalMeteorState('lazy', f);
      if (m.visible && !m.shattered && m.y + METEOR_RADIUS > LAZY_ARCH_TOP_Y + 2) {
        errors.push(`LAZY f${f}: meteor bottom ${(m.y + METEOR_RADIUS).toFixed(1)} phased below arch roof ${LAZY_ARCH_TOP_Y}`);
      }
      if (f >= 155 && j.head.y - GAUNTLET_STYLE_BASE.headRadius < 484) {
        errors.push(`LAZY f${f}: head top ${(j.head.y - GAUNTLET_STYLE_BASE.headRadius).toFixed(1)} clipped bunker ceiling 482`);
      }
    }

    // Madness fist contact at f230 & launch at f268
    if (panelKey === 'madness') {
      if (f === 230) {
        const fistDist = Math.hypot(j.wristR.x - 300, j.wristR.y - 211);
        if (fistDist > 35) {
          errors.push(`MADNESS f230: wristR (${j.wristR.x.toFixed(1)}, ${j.wristR.y.toFixed(1)}) too far from (300, 211): dist=${fistDist.toFixed(1)}`);
        }
      }
      if (f === 268) {
        const m = evalMeteorState('madness', 268);
        if (m.y >= -50) {
          errors.push(`MADNESS f268: meteor y=${m.y.toFixed(1)} did not launch out of frame (< -50)`);
        }
      }
    }

    if (prevJoints && res.awake) {
      let travel = 0;
      for (const k of Object.keys(j)) {
        travel += Math.hypot(j[k].x - prevJoints[k].x, j[k].y - prevJoints[k].y);
      }
      if (travel < 0.2) {
        deadStreak++;
        if (deadStreak >= 24) {
          errors.push(`${name} f${f}: dead-freeze window >= 24f while awake`);
          break;
        }
      } else {
        deadStreak = 0;
      }
    } else {
      deadStreak = 0;
    }

    prevJoints = j;
  }
}

if (errors.length > 0) {
  console.error(`verify_quad_gauntlet FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 20)) console.error('  -', e);
  process.exit(1);
}

console.log(
  `verify_quad_gauntlet PASSED: 360/360 frames x 4 panels verified (0 NaN, 0 teleports, grounded +-2.5px of ${PANEL_GROUND_Y}, 0 dead-freeze >=24f, Hero/Lazy anti-phasing OK, Madness f230 contact & f268 launch OK, safe-zone panelsMaxX=${panelsMaxX}<=955, panelsMinY=${panelsMinY}>=290, footerMaxY=${footerMaxY}<=1595).`
);
