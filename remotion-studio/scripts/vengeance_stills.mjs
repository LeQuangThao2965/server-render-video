import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
import {mkdir, mkdtemp, rm, readdir} from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.dirname(studio);
const mode = process.argv[2];
const configs = {
  '--wrath': {frames:[165,189,215,239,267,286,313,344,365,370,371,372,373,374,375,376,377,378,379,384,401,435,468,491,512,537,558,580,586,588,589,590,591,592,595,605,624,648,678,703,713,723,746,770,787,812,840,875], dir:'projects/vengeance-four-paths/out/wrath', cols:4, sheet:'../wrath.png', cropHeight:161},
  '--contact': {frames:[369,370,371,372,373,374,375,376,377,378,379,380], dir:'projects/vengeance-four-paths/out/contact', cols:4, sheet:'../contact.png'},
  '--checks': {frames:[0,67,115,120,152,158,182,294,375,520,590,686,744,820,898,940], dir:'projects/vengeance-four-paths/out/checks', cols:4, sheet:'contact-sheet.png'},
  '--climax': {frames:[860,865,876,888,898,904,922,940,967,1001,1038,1060], dir:'projects/vengeance-four-paths/out/climax', cols:4, sheet:'../climax-rewind.png'},
  '--edit': {frames:[175,225,263,321,356,375,415,452,486,519,555,590,611,649,685,709,745,771,800,829], dir:'projects/vengeance-four-paths/out/edit', cols:5, sheet:'../edit.png'},
  '--pull': {frames:[865,874,884,895,900,908,921,934,945,957,966,975,987,1004,1018,1037], dir:'projects/vengeance-four-paths/out/pull', cols:4, sheet:'../pull.png'},
};
const config = configs[mode];
if (!config) throw new Error('Usage: node scripts/vengeance_stills.mjs '+Object.keys(configs).join('|'));
const output = path.resolve(root, config.dir);
await mkdir(output,{recursive:true});
async function findChrome(dir) {
  for (const ent of await readdir(dir,{withFileTypes:true})) {
    const p=path.join(dir,ent.name);
    if(ent.isFile()&&ent.name==='chrome-headless-shell.exe') return p;
    if(ent.isDirectory()){const found=await findChrome(p);if(found)return found;}
  }
}
const executable=process.env.REMOTION_BROWSER_EXECUTABLE||await findChrome(path.join(studio,'node_modules/.remotion'));
if(!executable) throw new Error('Set REMOTION_BROWSER_EXECUTABLE to an installed browser; downloads are disabled.');
await mkdir(path.join(studio,'.tmp'),{recursive:true});
const temp=await mkdtemp(path.join(studio,'.tmp','vengeance-stills-'));
let browser;
try {
  const serveUrl=await bundle({entryPoint:path.join(studio,'src/index.ts'),outDir:path.join(temp,'bundle'),enableCaching:false});
  browser=await openBrowser('chrome',{browserExecutable:executable,chromiumOptions:{gl:'angle'}});
  const composition=await selectComposition({serveUrl,id:'VengeanceFourPathsEp01',puppeteerInstance:browser});
  // Refresh just the changed shots after a local pose fix. The sheet always
  // includes every frame so missing previous captures fail at assembly.
  const refresh=process.argv.slice(3).map(Number);
  if(refresh.some(f=>!config.frames.includes(f)))throw new Error('Frame outside this sheet');
  for(const frame of refresh.length?refresh:config.frames){
    const file=path.join(output,`f${frame}.png`);
    await renderStill({serveUrl,composition,frame,scale:1/3,puppeteerInstance:browser,imageFormat:'png',output:file});
    console.log(`Saved ${file}`);
  }
  const frames=config.frames.join(',');
  const sheet=path.resolve(output,config.sheet);
  const ps=String.raw`Add-Type -AssemblyName System.Drawing
$frames=@(${frames})
$folder='${output.replace(/'/g,"''")}'
$sheet='${sheet.replace(/'/g,"''")}'
$ims=@($frames | ForEach-Object {[System.Drawing.Bitmap]::FromFile((Join-Path $folder "f$_.png"))})
$w=$ims[0].Width; $h=${config.cropHeight??'$ims[0].Height'}; $cols=${config.cols}; $label=36; $gap=8; $rows=[math]::Ceiling($ims.Count/$cols)
$bmp=[System.Drawing.Bitmap]::new($cols*($w+$gap)+$gap,$rows*($h+$label+$gap)+$gap)
$g=[System.Drawing.Graphics]::FromImage($bmp); $g.Clear([System.Drawing.Color]::FromArgb(22,26,34)); $font=[System.Drawing.Font]::new('Arial',16); $brush=[System.Drawing.Brushes]::White
for($i=0;$i -lt $ims.Count;$i++){ $x=$gap+($i%$cols)*($w+$gap); $y=$gap+[math]::Floor($i/$cols)*($h+$label+$gap); if(${config.cropHeight??'0'} -gt 0){$src=[System.Drawing.Rectangle]::new(0,0,$w,$h);$dst=[System.Drawing.Rectangle]::new($x,$y,$w,$h);$g.DrawImage($ims[$i],$dst, $src,[System.Drawing.GraphicsUnit]::Pixel)}else{$g.DrawImage($ims[$i],$x,$y,$w,$h)}; $g.DrawString(('Frame {0:D4}' -f $frames[$i]),$font,$brush,$x+4,$y+$h+4) }
$bmp.Save($sheet,[System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose(); $ims | ForEach-Object {$_.Dispose()}; Write-Output "Saved sheet $sheet"`;
  execFileSync('powershell.exe',['-NoProfile','-Command',ps],{stdio:'inherit'});
} finally {if(browser)await browser.close({silent:true});await rm(temp,{recursive:true,force:true});}
