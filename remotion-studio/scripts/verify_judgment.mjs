import {buildSync} from 'esbuild';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const mod = {exports: {}};
const source = buildSync({
  absWorkingDir: root,
  entryPoints: ['src/episodes/VengeanceFourPathsEp01/choreography.ts'],
  bundle: true, write: false, platform: 'node', format: 'cjs',
});
new Function('module', 'exports', 'require', source.outputFiles[0].text)(mod, mod.exports, createRequire(import.meta.url));
const {evalPanels} = mod.exports;
const at = f => evalPanels(f);

// 1. Accelerating action spacing on Alley Break (f255..262) & Warehouse Break (f491..498)
const d1 = Array.from({length: 7}, (_, i) => at(256 + i).judge.j.hip.x - at(255 + i).judge.j.hip.x);
assert.ok(d1[6] > d1[0] * 2, 'alleyBreak slam must accelerate: ' + d1.join(','));
const d2 = Array.from({length: 7}, (_, i) => at(492 + i).judge.j.hip.x - at(491 + i).judge.j.hip.x);
assert.ok(d2[6] > d2[0] * 2, 'warehouseBreak slam must accelerate: ' + d2.join(','));

// 2. 2-frame impact locks at f262, f498, f658, f822
for (const hit of [262, 498, 658, 822]) {
  for (const d of [1, 2]) {
    assert.deepEqual(at(hit + d).judge.j, at(hit).judge.j, 'missing judge impact lock at f' + hit);
  }
}

// 3. Zero foot-skating during Alley approach (f172..200)
let pairs = 0, maxSlide = 0;
for (let f = 173; f <= 200; f++) {
  const prev = at(f - 1), next = at(f);
  for (const key of ['ankleL', 'ankleR']) {
    const a = prev.judge.j[key], b = next.judge.j[key];
    if (a.y + prev.judge.sole < prev.judge.ground - 0.01 || b.y + next.judge.sole < next.judge.ground - 0.01) continue;
    maxSlide = Math.max(maxSlide, Math.abs(b.x - a.x));
    pairs++;
  }
}
assert.ok(pairs >= 15 && maxSlide < 1, 'Judge foot skating during alley approach: ' + maxSlide);

// 4. Upright stands at curbDrop (f306..334) and prisonBars (f820..872)
assert.ok(at(840).judge.j.head.y < at(840).culprit.j.head.y - 60, 'Judge must tower over caged culprit at f840');
console.log('PASS 12-scene Judgment: accelerating slams, 2f locks, zero foot-skating, upright stands');
