// Fast single-still strip capturer (ZERO full video render).
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
import {mkdir, mkdtemp, rm, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (flag, def = undefined) => {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : def;
};
const compositionId = arg('--composition');
const framesArg = arg('--frames');
const outDir = arg('--outDir');
const scale = Number(arg('--scale', '0.3333333'));
if (!compositionId || !framesArg || !outDir) {
  throw new Error('Usage: node scripts/capture_strip.mjs --composition <id> --frames <f1,f2,...> --outDir <dir> [--scale 0.3333]');
}
const frames = framesArg.split(',').map(Number).filter(n => Number.isInteger(n) && n >= 0);
if (!frames.length) throw new Error('No valid frames specified');

async function findChrome(dir) {
  for (const ent of await readdir(dir, {withFileTypes: true})) {
    const p = path.join(dir, ent.name);
    if (ent.isFile() && ent.name === 'chrome-headless-shell.exe') return p;
    if (ent.isDirectory()) {
      const found = await findChrome(p);
      if (found) return found;
    }
  }
}

const executable = process.env.REMOTION_BROWSER_EXECUTABLE || await findChrome(path.join(studio, 'node_modules/.remotion'));
if (!executable) throw new Error('Set REMOTION_BROWSER_EXECUTABLE to an installed browser; downloads are disabled.');

await mkdir(outDir, {recursive: true});
await mkdir(path.join(studio, '.tmp'), {recursive: true});
const temp = await mkdtemp(path.join(studio, '.tmp', 'strip-'));
let browser;
try {
  const serveUrl = await bundle({entryPoint: path.join(studio, 'src/index.ts'), outDir: path.join(temp, 'bundle'), enableCaching: false});
  browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions: {gl: 'angle'}});
  const composition = await selectComposition({serveUrl, id: compositionId, puppeteerInstance: browser});
  for (const frame of frames) {
    const file = path.join(outDir, `f${frame}.png`);
    await renderStill({serveUrl, composition, frame, scale, puppeteerInstance: browser, imageFormat: 'png', output: file});
  }
} finally {
  if (browser) await browser.close({silent: true});
  await rm(temp, {recursive: true, force: true});
}
