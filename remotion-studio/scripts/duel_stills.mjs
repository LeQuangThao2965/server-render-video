import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
import {mkdir, mkdtemp, rm, readdir} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.dirname(studio);
const [dest, list, scaleArg = '0.3'] = process.argv.slice(2);
if (!dest || !list) throw new Error('Usage: node scripts/duel_stills.mjs <output-dir> <comma-separated-frames> [scale]');
const frames = list.split(',').map(Number);
const scale = Number(scaleArg);
if (frames.some(f => !Number.isInteger(f) || f < 0 || f > 539) || !(scale > 0 && scale <= 1)) throw new Error('Invalid frames or scale');
const output = path.resolve(root, dest);
await mkdir(output, {recursive: true});
async function findChrome(dir) {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const p = path.join(dir, entry.name);
    if (entry.isFile() && entry.name === 'chrome-headless-shell.exe') return p;
    if (entry.isDirectory()) { const found = await findChrome(p); if (found) return found; }
  }
}
const executable = process.env.REMOTION_BROWSER_EXECUTABLE || await findChrome(path.join(studio, 'node_modules/.remotion'));
if (!executable) throw new Error('Set REMOTION_BROWSER_EXECUTABLE to an installed browser; downloads are disabled.');
const temp = await mkdtemp(path.join(os.tmpdir(), 'duel-stills-'));
let browser;
try {
  const serveUrl = await bundle({entryPoint: path.join(studio, 'src/index.ts'), outDir: path.join(temp, 'bundle'), enableCaching: false});
  browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions: {gl: 'angle'}});
  const composition = await selectComposition({serveUrl, id: 'CrimsonScarfDuel', puppeteerInstance: browser});
  for (const frame of frames) {
    await renderStill({serveUrl, composition, frame, scale, puppeteerInstance: browser, imageFormat: 'png', output: path.join(output, `f${String(frame).padStart(3, '0')}.png`)});
    process.stdout.write(`f${frame} `);
  }
  // Pillow adds labels outside the picture and preserves the supplied frame order.
  execFileSync('python', ['-c', `
from PIL import Image, ImageDraw, ImageFont
import sys, os, math
out, raw = sys.argv[1:]
frames = list(map(int, raw.split(',')))
ims = [Image.open(os.path.join(out, 'f%03d.png' % f)).convert('RGB') for f in frames]
w, h = ims[0].size
cols = min(6, len(ims))
sheet = Image.new('RGB', (cols*(w+8)+8, math.ceil(len(ims)/cols)*(h+30)+8), '#161a22')
draw = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('arial.ttf', 16)
except OSError: font = ImageFont.load_default()
for i, (im, f) in enumerate(zip(ims, frames)):
    x, y = 8+(i%cols)*(w+8), 8+(i//cols)*(h+30)
    sheet.paste(im, (x,y))
    draw.text((x+4,y+h+3), 'Frame %03d' % f, fill='white', font=font)
sheet.save(os.path.join(out, 'contact-sheet.png'))
`, output, frames.join(',')], {stdio: 'inherit'});
  console.log('\nSaved', output);
} finally {
  if (browser) await browser.close({silent: true});
  await rm(temp, {recursive: true, force: true});
}
