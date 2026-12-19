// World-space measurements. Camera shake, rain and scarf motion cannot hide a frozen pose.
import {buildSync} from 'esbuild';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {writeFileSync} from 'node:fs';

const root = fileURLToPath(new URL('../src/episodes/CrimsonScarfDuel/sakuga25d/', import.meta.url));
const {outputFiles} = buildSync({
  stdin: {contents: "export * from './choreography25d'; export * from './rig25dMath';", resolveDir: root},
  platform: 'node', format: 'esm', bundle: true, write: false,
});
const bundle = 'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64');
const {HERO_KEYFRAMES_25D, RIVAL_KEYFRAMES_25D, CLASH_FRAMES_25D, DEFAULT_POSE_25D,
  evaluateRig25D, getBladeSegment25D, segmentDistanceAndPoint, getSolvedLimbs25D, getNeckPos25D,
  getCameraShot25D, LOCK_SPARK_FRAMES} = await import(bundle);
const errors = [];
if (CLASH_FRAMES_25D.join(',') !== '24,68,158,278,355') errors.push('clash and SFX timing');
const frames = Array.from({length: 540}, (_, f) => {
  const hero = evaluateRig25D(HERO_KEYFRAMES_25D, f);
  const rival = evaluateRig25D(RIVAL_KEYFRAMES_25D, f, {...DEFAULT_POSE_25D, facing: -1, rootX: 860}, 11);
  return {hero, rival, camera: getCameraShot25D(f)};
});
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const round = n => +n.toFixed(3);
const range = values => [round(Math.min(...values)), round(Math.max(...values))];
const summary = {frames: frames.length, separationPx: range(frames.map(({hero,rival}) => rival.rootX-hero.rootX))};
const perFrame = frames.map(({hero,rival,camera},f) => {
  const a = getBladeSegment25D(hero), b = getBladeSegment25D(rival);
  const hit = segmentDistanceAndPoint(a,b);
  const near = (blade,p) => distance({x:blade.tipX,y:blade.tipY}, getNeckPos25D(p));
  return {f, ...camera, separation: rival.rootX-hero.rootX, gap: hit.dist,
    danger: near(b,hero), checkmate: near(a,rival), length: hero.bladeLength};
});
for (const side of ['hero','rival']) {
  const points = frames.map((frame,f) => {
    const pose = frame[side];
    const {lLeg,rLeg,lShoulder,rShoulder,lArm,rArm} = getSolvedLimbs25D(pose);
    const blade = getBladeSegment25D(pose);
    const world = (x,y) => {
      const a = pose.bodyRollDeg*Math.PI/180;
      const dx = x*pose.facing*pose.scale*pose.squashX, dy = y*pose.scale*pose.squashY;
      return {x: pose.rootX+dx*Math.cos(a)-dy*Math.sin(a), y: pose.rootY+dx*Math.sin(a)+dy*Math.cos(a)};
    };
    for (const [arm,shoulder] of [[lArm,lShoulder],[rArm,rShoulder]]) {
      if (arm.jointY < Math.min(shoulder.y,arm.endY)-2) errors.push(side+' elbow f'+f);
    }
    if (distance(world(rArm.endX,rArm.endY), {x:blade.hiltX,y:blade.hiltY})>0.001) errors.push(side+' grip f'+f);
    const {zoom,focusX,focusY,dutchDeg} = frame.camera;
    const lean = pose.torsoLean*Math.PI/180;
    const head = world(2*Math.cos(lean)+115*Math.sin(lean),2*Math.sin(lean)-115*Math.cos(lean));
    const tilt = dutchDeg*Math.PI/180;
    const screenX = 540+zoom*((head.x-focusX)*Math.cos(tilt)-(head.y-focusY)*Math.sin(tilt));
    const closeUp = side==='hero' ? f>=462 && f<=495 : (f>=235 && f<=267)||(f>=304 && f<=325);
    perFrame[f][side+'HeadClearance'] = closeUp ? null : Math.min(screenX,1080-screenX)-zoom*25;
    if (blade.tipY>1480.01) errors.push(side+' tip below deck f'+f);
    if (Math.max(...[lLeg,rLeg].map(leg=>world(leg.endX,leg.endY+9).y))>1480.01) errors.push(side+' sole below deck f'+f);
    return [world(0,0),world(lLeg.endX,lLeg.endY), world(rLeg.endX,rLeg.endY),
      world(lArm.endX,lArm.endY),world(rArm.endX,rArm.endY),world(rShoulder.x,rShoulder.y),
      {x:blade.tipX,y:blade.tipY},world(lArm.jointX,lArm.jointY),world(rArm.jointX,rArm.jointY)];
  });
  const motion = points.map((row,f) => {
    const delta = row.map((pt,i) => distance(pt,points[Math.max(0,f-1)][i]));
    const body = delta.slice(0,6).reduce((a,v) => a+v,0)/6;
    perFrame[f][side] = {body, tip: delta[6], feet: row.slice(1,3)};
    return body;
  });
  const windows = motion.slice(9).map((_,i)=>motion.slice(i+1,i+10).reduce((a,b)=>a+b,0));
  const dead = windows.filter(sum => sum < 1).length;
  const footSteps = points.slice(1).flatMap((row,i)=>row.slice(1,3).map((p,j)=>distance(p,points[i][j+1])));
  // Second difference of each solved world-space ankle, in px/frame².
  // This includes the intentional launch and landing of the somersault.
  const acceleration = points.slice(1,-1).flatMap((row,i) => [1,2].map(j=>Math.hypot(
    points[i][j].x - 2*row[j].x + points[i+2][j].x,
    points[i][j].y - 2*row[j].y + points[i+2][j].y,
  ))).sort((a,b)=>a-b);
  const maxElbow = points.slice(1).map((row,i)=>Math.max(...[7,8].map(j=>distance(row[j],points[i][j]))));
  const edge = perFrame.map(r=>r[side+'HeadClearance']??540);
  const holds = CLASH_FRAMES_25D.map(f=>Math.max(motion[f+1], motion[f+2], perFrame[f+1][side].tip, perFrame[f+2][side].tip));
  summary[side] = {
    ankleAccelerationP95: round(acceleration[Math.floor(.95*acceleration.length)]),
    ankleAccelerationAbove20: acceleration.filter(n=>n>20).length,
    minHeadClearance: round(Math.min(...edge)), minAt: edge.indexOf(Math.min(...edge)),
    maxElbow: round(Math.max(...maxElbow)), elbowAt: 1+maxElbow.indexOf(Math.max(...maxElbow)), dead10f: dead, min10fTravelPx: round(Math.min(...windows)), maxFootStepPx: round(Math.max(...footSteps)),
    maxBodyTravelDuringLocks: round(Math.max(...holds)), keys: side==='hero'? HERO_KEYFRAMES_25D.length:RIVAL_KEYFRAMES_25D.length};
  if (edge.some(v=>v<0)) errors.push(side+' head crosses the frame edge at f'+edge.indexOf(Math.min(...edge)));
  if (dead || holds.some(n=>n>0.001)) errors.push(side+' motion or hitstop');
}
summary.clashGapPx = CLASH_FRAMES_25D.map(f=>round(perFrame[f].gap));
summary.lockGapPx = LOCK_SPARK_FRAMES.map(f=>round(perFrame[f].gap));
if (summary.lockGapPx.some(n=>n>0.01)) errors.push('lock sparks');
summary.dangerPx = range(perFrame.slice(222,261).map(r=>r.danger));
summary.checkmatePx = range(perFrame.slice(440,496).map(r=>r.checkmate));
summary.breakFrame = perFrame.find(row=>row.length===68)?.f;
if (perFrame.some(row=>row.length!==(row.f<95?215:68))) errors.push('blade step');
if (summary.separationPx[0]<220 || summary.clashGapPx.some(n=>n>0.01) ||
    summary.dangerPx[1]>55 || summary.checkmatePx[1]>55) errors.push('spatial constraints');
if (perFrame.some(row=>Object.values(row).some(n=>typeof n==='number'&&!Number.isFinite(n)))) errors.push('non-finite value');
console.log(JSON.stringify(summary,null,2));
const output = process.argv.find(arg=>arg.endsWith('.json'));
if (output) writeFileSync(path.resolve(output),JSON.stringify({summary,perFrame},(_,n)=>typeof n==='number'?round(n):n,2)+'\n');
if (errors.length) {
  console.error([...new Set(errors)].slice(0,10));
  process.exitCode=1;
}
