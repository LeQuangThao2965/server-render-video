import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {checkActorOverlap, checkArmAnatomy, checkMoonwalk} from './action-metrics.mjs';

const require = createRequire(import.meta.url);
const esbuild = require('../node_modules/esbuild');

const bundle = esbuild.buildSync({
  entryPoints: ['remotion-studio/src/episodes/VengeancePathJudgment/motion.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  write: false,
});

const mod = {exports: {}};
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const {judgmentStage1Motion, gavelBodyDeg, barsDropY} = mod.exports;

const spec = JSON.parse(fs.readFileSync('projects/vengeance-four-paths/blueprints/environment_spec.json', 'utf8'));
assert.equal(spec.panels.rowHeights[1], 364, 'Row 1 height must be 364px');

// 1. Gavel-to-hand & overhead wind-up -> downward slam
const st760 = judgmentStage1Motion(760);
assert.ok(st760.courtJudge.j.wristR.y < st760.courtJudge.j.shoulder.y - 18, `Judge gavel wrist must be raised above shoulder at f760: wristY=${st760.courtJudge.j.wristR.y.toFixed(1)}, shoulderY=${st760.courtJudge.j.shoulder.y.toFixed(1)}`);
assert.ok(st760.bailiff.j.hip.x < 200, `Bailiff must stand on left side of courtroom, got x=${st760.bailiff.j.hip.x.toFixed(1)}`);
const st780 = judgmentStage1Motion(780);
assert.ok(gavelBodyDeg(780) >= 20, `Gavel must angle downward at f780, got ${gavelBodyDeg(780)}`);
const gavelTipY = st780.courtJudge.j.wristR.y + 58 * Math.sin((gavelBodyDeg(780) * Math.PI) / 180);
assert.ok(gavelTipY >= 490, `Gavel mallet tip must strike sounding block at f780, got y=${gavelTipY.toFixed(1)}`);

// 2. Vertical prison bars drop check & reactive prisoner motion
assert.ok(barsDropY(825) < -200, `Bars must start above ceiling at f825, got ${barsDropY(825)}`);
assert.equal(barsDropY(842), 0, 'Bars must land at y=0 at f842');
const st835 = judgmentStage1Motion(835);
const st872 = judgmentStage1Motion(872);
assert.ok(Math.abs(st835.villain.j.hip.y - st872.villain.j.hip.y) >= 18, 'Boss must visibly react/drop between f835 and f872');

let prevFatherX = null;
let prevScene = null;
for (let f = 0; f < 900; f++) {
  const st = judgmentStage1Motion(f);
  const {name, hasWetFloor} = st.scene;
  if (name !== prevScene) {
    prevFatherX = null;
    prevScene = name;
  }

  if (['evidenceBoard', 'warehouseBreak', 'cuffBooking', 'rooftopFight', 'rooftopDangle', 'courtGavel', 'prisonBars'].includes(name)) {
    assert.equal(hasWetFloor, false, `hasWetFloor must be false in ${name}`);
  }

  let activeActors = [];
  if (name === 'alleyAmbush') activeActors = [st.father, st.thug];
  else if (name === 'curbDrop') activeActors = [st.father, st.thug, st.cop1, st.cop2];
  else if (name === 'warehouseBreak' || name === 'rooftopFight' || name === 'rooftopDangle') activeActors = [st.father, st.villain];
  else if (name === 'precinctWalk') activeActors = [st.father, st.villain, st.cop1, st.cop2];
  else if (name === 'courtGavel') activeActors = [st.courtJudge, st.villain, st.dockBroker, st.dockThug, st.bailiff];
  else if (name === 'prisonBars') activeActors = [st.father, st.cagedThug, st.villain, st.cagedBroker];

  for (const a of activeActors) {
    for (const pt of Object.values(a.j)) {
      assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y), `Non-finite joint at f=${f} for ${a.id}`);
    }
    const armIssues = checkArmAnatomy(a, {facing: a.facing, requireActiveArms: name === 'alleyAmbush' && f >= 42 && f <= 115});
    assert.deepEqual(armIssues, [], `Arm anatomy failed at f=${f} (${a.id}): ${armIssues.join('; ')}`);
  }

  // 3. Walk knee-lift lock on precinctWalk (bans 90-deg flamingo high-knee marching)
  if (name === 'precinctWalk') {
    for (const a of [st.cop1, st.cop2, st.villain]) {
      const lift = 650 - a.sole - Math.min(a.j.ankleL.y, a.j.ankleR.y);
      assert.ok(lift <= 22, `Flamingo high-knee lift (${lift.toFixed(1)}px > 22px) at f=${f} for ${a.id}`);
    }
    const escortDist = Math.hypot(st.cop1.j.wristR.x - (st.villain.j.shoulder.x - 14), st.cop1.j.wristR.y - (st.villain.j.shoulder.y + 10));
    assert.ok(escortDist <= 12, `Cop1 rear-cuff escort grip gap ${escortDist.toFixed(1)}px > 12px at f=${f}`);
  }

  // 4. Collar-grab & cliff lock on rooftopDangle (cliff edge at x=575)
  if (name === 'rooftopDangle' && f >= 580 && f <= 642) {
    const gripDist = Math.hypot(st.father.j.wristR.x - (st.villain.j.shoulder.x - 6), st.father.j.wristR.y - (st.villain.j.shoulder.y + 4));
    assert.ok(gripDist <= 8, `Collar grip gap ${gripDist.toFixed(1)}px > 8px at f=${f}`);
    assert.ok(st.villain.j.hip.x > 590, `Boss must dangle past x=575 cliff edge at f=${f}, got ${st.villain.j.hip.x.toFixed(1)}`);
    assert.ok(st.father.j.ankleR.x < 565, `Father must stand firmly on roof (<565) at f=${f}, got ${st.father.j.ankleR.x.toFixed(1)}`);
    const ribbonClear = Math.hypot(st.father.j.wristL.x - st.father.j.head.x, st.father.j.wristL.y - st.father.j.head.y);
    assert.ok(ribbonClear >= 48, `Father ribbon hand too close to head (${ribbonClear.toFixed(1)}px < 48px) at f=${f}`);
  }

  // 5. Prison-cage enclosure & foot-clearance lock
  if (name === 'prisonBars' && f >= 845) {
    const prisoners = [st.cagedThug, st.villain, st.cagedBroker];
    for (const p of prisoners) {
      for (const [k, pt] of Object.entries(p.j)) {
        assert.ok(pt.x >= 460 && pt.x <= 1020 && pt.y >= 340 && pt.y <= 654, `Prisoner ${p.id}.${k} escaped cage (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) at f=${f}`);
      }
    }
    for (let i = 0; i < prisoners.length; i++) {
      for (let k = i + 1; k < prisoners.length; k++) {
        const dAnkle = Math.min(
          Math.abs(prisoners[i].j.ankleL.x - prisoners[k].j.ankleL.x),
          Math.abs(prisoners[i].j.ankleL.x - prisoners[k].j.ankleR.x),
          Math.abs(prisoners[i].j.ankleR.x - prisoners[k].j.ankleL.x),
          Math.abs(prisoners[i].j.ankleR.x - prisoners[k].j.ankleR.x),
        );
        assert.ok(dAnkle >= 85, `Prisoner feet too close (${dAnkle.toFixed(1)}px < 85px) at f=${f}`);
      }
    }
  }

  if (prevFatherX !== null && ['alleyAmbush', 'curbDrop', 'warehouseBreak', 'rooftopFight'].includes(name)) {
    const mw = checkMoonwalk(st.father, prevFatherX, {minSpeed: 2.0});
    assert.deepEqual(mw, [], `Moonwalk at f=${f}: ${mw.join('; ')}`);
  }
  prevFatherX = st.father.j.hip.x;

  if (activeActors.length >= 2) {
    const allowed =
      (name === 'alleyAmbush' && f >= 60 && f <= 95) ||
      (name === 'warehouseBreak' && f >= 372 && f <= 390) ||
      (name === 'rooftopDangle' && f >= 646 && f <= 658)
        ? [['judge', 'accused']]
        : [];
    const overlap = checkActorOverlap(activeActors, {minSeparation: 72, allowedPairs: allowed});
    assert.deepEqual(overlap, [], `Actor overlap at f=${f}: ${overlap.join('; ')}`);
  }
}

console.log('verify_judgment_standalone: PASS (900 frames, gavel-to-hand, collar-grab, escort-hold, walk-lift, cage-enclosure)');
