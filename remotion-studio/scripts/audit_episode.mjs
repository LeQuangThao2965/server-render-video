// Generalized read-only episode auditor. Evaluates actual rig and camera from source without rendering.
import {buildSync} from 'esbuild';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {measurePose, checkIntent} from './action-metrics.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repoRoot = path.dirname(root);
const args = process.argv.slice(2);
const scopeIdx = args.indexOf('--scope');
const scope = scopeIdx >= 0 ? args[scopeIdx + 1] : 'wrath';
const raw = args.includes('--samples');
const strict = args.includes('--strict');

const policy = JSON.parse(readFileSync(path.join(repoRoot, 'projects/_channel/action-review.json'), 'utf8'));
const epConfig = policy.episodes['vengeance-four-paths'];
if (!epConfig || !(scope in epConfig.scopes)) {
  throw new Error(`Unknown scope '${scope}' in projects/_channel/action-review.json`);
}
const [startFrame, endFrame] = epConfig.scopes[scope];
const profile = epConfig.framingProfiles?.[scope] ?? {};

const mod = {exports: {}};
const build = buildSync({
  stdin: {
    contents: `
      export * from './src/episodes/VengeanceFourPathsEp01/choreography';
      export {line} from './src/episodes/VengeanceFourPathsEp01/Titles';
    `,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
});
new Function('module', 'exports', 'require', build.outputFiles[0].text)(mod, mod.exports, createRequire(import.meta.url));
const {cameraAt, evalAct1Scene, evalPanels, panelCamera, panels, ease, set} = mod.exports;

const samples = [];
const renderedTextsSet = new Set();

if (scope === 'opening') {
  const sceneW = 1080, sceneH = 1920;
  for (let f = startFrame; f <= endFrame; f++) {
    const a = evalAct1Scene(f);
    const insert = a.f >= 32 && a.f < 68;
    const zoom = insert
      ? 2.41 + 0.38 * ease(a.f, 32, 68)
      : a.f < 32
        ? 1 + 0.13 * ease(a.f, 0, 32)
        : 1 + 0.21 * (1 - ease(a.f, 68, 107));
    // Street.tsx:89 pivots around (540, 1330) with (insert ? 161 : 0) offset
    const cx = 540 + (insert ? 161 : 0) + (540 - (540 + (insert ? 161 : 0))) / zoom;
    const cy = 1330 + (960 - 1330) / zoom;
    const camera = {x: cx, y: cy, z: zoom};
    const txt = mod.exports.line(a.f);
    if (txt) renderedTextsSet.add(txt);
    samples.push({
      f, shot: insert ? 'hand' : a.f < 32 ? 'rain' : a.f < 90 ? 'puddle' : a.f < 115 ? 'blackout' : a.f < 140 ? 'witness' : 'fracture',
      cut: insert ? 32 : a.f < 32 ? 0 : a.f < 90 ? 68 : a.f < 115 ? 90 : a.f < 140 ? 115 : 140,
      zoom, x: camera.x, y: camera.y,
      hipX: a.father.j.hip.x,
      ...(raw ? {joints: a.father.j} : {}),
      ...measurePose(a.father, camera, sceneH, sceneW),
    });
  }
  const range = nums => [Math.min(...nums), Math.max(...nums)];
  const shares = samples.map(s => s.frameShare).sort((a, b) => a - b);
  const report = {
    composition: epConfig.composition, scope, frames: [startFrame, endFrame], count: samples.length,
    sceneW, sceneH, zoom: range(samples.map(s => s.zoom)), share: range(shares),
    medianShare: shares[Math.floor(shares.length / 2)],
    renderedTexts: [...renderedTextsSet],
    issues: [],
  };
  console.log(JSON.stringify(raw ? samples : report, (_, v) => typeof v === 'number' && !raw ? Number(v.toFixed(4)) : v, raw ? 0 : 2));
  if (!raw && strict && report.issues.length) process.exitCode = 1;
} else {
  const rowIdx = epConfig.rows[scope];
  const primaryKey = {wrath: 'wrath', judgment: 'judge', haunting: 'haunted', ascension: 'ascended'}[scope];
  const secondaryKeys = {wrath: ['run1', 'run2'], judgment: ['culprit'], haunting: [], ascension: []}[scope];
  const {sceneH} = panelCamera(rowIdx);
  const sceneW = panels.width;
  const evalEnd = Math.min(endFrame, 872);

  for (let f = startFrame; f <= endFrame; f++) {
    const p = evalPanels(f);
    const camera = cameraAt(rowIdx, Math.min(f, 872), p);
    const actor = p[primaryKey];
    const m = measurePose(actor, camera, sceneH, sceneW);
    const visibleActors = [actor, ...secondaryKeys.map(k => p[k]).filter(a => a && a.opacity > 0.1)];
    const groupLeft = Math.min(...visibleActors.map(a => measurePose(a, camera, sceneH, sceneW).left));
    const groupRight = Math.max(...visibleActors.map(a => measurePose(a, camera, sceneH, sceneW).right));
    samples.push({
      f, shot: camera.name, cut: camera.cut, zoom: camera.z, x: camera.x, y: camera.y,
      hipX: actor.j.hip.x,
      ...(raw ? {joints: actor.j} : {}),
      ...m,
      groupBounds: {left: groupLeft, right: groupRight},
    });
  }

  const range = nums => [Math.min(...nums), Math.max(...nums)];
  const shares = samples.map(s => s.frameShare).sort((a, b) => a - b);
  const wideTarget = {
    maxShare: profile.maxWideShare ?? epConfig.wideLimit ?? 0.45,
    maxNormalizedShare: profile.maxNormalizedWideShare ?? 0.55,
    checkHorizontal: true,
  };
  const minWideFrames = profile.minWideFrames ?? 24;
  const uprightTarget = {
    upright: true, maxKnee: 12, maxLean: 8,
    minUprightFrames: profile.standMinFrames ?? 4,
  };

  const cutSamples = samples.filter(s => s.f <= evalEnd);
  const cuts = [...new Set(cutSamples.map(s => s.cut))].map(start => {
    const group = cutSamples.filter(s => s.cut === start);
    const wideOk = !checkIntent(group, wideTarget).length && group.length >= minWideFrames;
    return {
      shot: group[0].shot, frames: [start, group.at(-1).f],
      zoom: range(group.map(s => s.zoom)),
      share: range(group.map(s => s.frameShare)),
      verticalCropFrames: group.filter(s => s.top < 0 || s.bottom > 1).length,
      horizontalCropFrames: group.filter(s => !s.inFrameHorizontal).length,
      wide: wideOk,
    };
  });

  const issues = [];
  if (profile.requireWide !== false && !cuts.some(c => c.wide)) {
    issues.push('No full shot meets the wide target');
  }
  if (scope === 'wrath') {
    const stand = samples.filter(s => s.f >= 827 && s.f <= 833);
    issues.push(...checkIntent(stand, uprightTarget));
  } else if (scope === 'judgment') {
    const stand = samples.filter(s => s.f >= 814 && s.f <= 872);
    issues.push(...checkIntent(stand, uprightTarget));
  }

  const report = {
    composition: epConfig.composition, scope, frames: [startFrame, endFrame], count: samples.length,
    method: 'Projected top of head circle to lowest foot / inner row height, plus horizontal bounds and normalized standing scale.',
    sceneH, sceneW, zoom: range(samples.map(s => s.zoom)), share: range(shares),
    medianShare: shares[Math.floor(shares.length / 2)],
    tallerThanRow: shares.filter(v => v > 1).length,
    leastBendBothLegs: Math.min(...samples.map(s => Math.max(s.kneeL, s.kneeR))),
    ...(scope === 'wrath' ? {frame830: samples.find(s => s.f === 830)} : {}),
    targets: {wide: wideTarget, minWideFrames, upright: uprightTarget},
    issues, cuts,
  };
  console.log(JSON.stringify(raw ? samples : report, (_, v) => typeof v === 'number' && !raw ? Number(v.toFixed(4)) : v, raw ? 0 : 2));
  if (!raw && strict && issues.length) process.exitCode = 1;
}
