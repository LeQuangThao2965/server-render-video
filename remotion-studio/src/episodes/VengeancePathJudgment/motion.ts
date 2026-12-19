import {actor, type Rig} from '../VengeanceFourPathsEp01/choreography';
import {
  ambushOverheadSwing,
  bossDockPose,
  brokerRunBriefcase,
  cagedKneelCompact,
  collarHoldPose,
  copFlashlightStand,
  copKneelCuff,
  courtJudgeGavelPose,
  cuffedWalk,
  danglingPanic,
  dropLandCrouch,
  fatherHoldRibbonStand,
  kneeSnapBreak,
  pipeGripRecoil,
  standRelaxed,
  thugSlumped,
  turnDuckBlock,
  walkStride,
  wallImpactRecoil,
  wallSlamStrike,
  wallSlammedSlump,
} from './poses';

type Key = [number, number];
const {min, max, sin, cos, PI} = Math;
const clip = (v: number) => min(1, max(0, v));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const easeInCubic = (u: number) => clip(u) ** 3;

function path(t: number, ...keys: Key[]) {
  const slope = (i: number) => (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  const tangent = (i: number) => {
    if (i === 0 || i === keys.length - 1) return 0;
    const a = slope(i - 1), b = slope(i);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, x] = keys[i], [b, y] = keys[i + 1];
    if (t > b) continue;
    const u = (t - a) / (b - a);
    return mix(x, y, u * u * (3 - 2 * u)) + (b - a) * u * (1 - u) * ((1 - u) * tangent(i) - u * tangent(i + 1));
  }
  return keys[keys.length - 1][1];
}

export const JUDGMENT_STAGE1_CUTS: [number, string][] = [
  [0, 'alleyAmbush'],
  [135, 'curbDrop'],
  [240, 'evidenceBoard'],
  [330, 'warehouseBreak'],
  [430, 'cuffBooking'],
  [505, 'rooftopFight'],
  [580, 'rooftopDangle'],
  [675, 'precinctWalk'],
  [745, 'courtGavel'],
  [820, 'prisonBars'],
];

export const JUDGMENT_STAGE1_IMPACTS = [78, 102, 382, 392, 446, 548, 556, 662, 780, 842];

export function judgmentStage1SceneAt(f: number) {
  let idx = 0;
  for (let i = 0; i < JUDGMENT_STAGE1_CUTS.length; i++) {
    if (f >= JUDGMENT_STAGE1_CUTS[i][0]) idx = i;
  }
  const [start, name] = JUDGMENT_STAGE1_CUTS[idx];
  const end = idx + 1 < JUDGMENT_STAGE1_CUTS.length ? JUDGMENT_STAGE1_CUTS[idx + 1][0] - 1 : 899;
  const localF = f - start, dur = end - start + 1;
  return {
    name,
    index: idx,
    start,
    end,
    localF,
    dur,
    u: clip(localF / max(1, dur - 1)),
    hasWetFloor: name === 'alleyAmbush' || name === 'curbDrop' || name === 'precinctWalk',
  };
}

export function judgmentStage1Time(f: number) {
  for (const impact of JUDGMENT_STAGE1_IMPACTS) {
    if (f >= impact && f < impact + 3) return impact;
    if (f >= impact + 3 && f < impact + 10) return f - 2 + (2 * (f - impact - 3)) / 7;
  }
  return f;
}

// Progress 0 = raised HIGH overhead, 1 = slammed DOWN onto sounding block
export function gavelSlamProgress(f: number) {
  const t = judgmentStage1Time(f);
  if (t < 764) return 0;
  if (t < 780) return easeInCubic((t - 764) / 16);
  return 1;
}

export function gavelBodyDeg(f: number) {
  return mix(-22, 28, gavelSlamProgress(f));
}

export function barsDropY(f: number) {
  const t = judgmentStage1Time(f);
  if (t < 824) return -220;
  if (t < 842) return mix(-220, 0, (t - 824) / 18);
  return 0;
}

export function judgmentStage1Motion(f: number) {
  const t = judgmentStage1Time(f);
  const sc = judgmentStage1SceneAt(f);
  const s = (a: number, b: number) => {
    const u = clip((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const pulse = (at: number, w: number) => {
    const u = clip(Math.abs(t - at) / w);
    return 1 - u * u * (3 - 2 * u);
  };

  // Father X
  const fatherXAt = (tf: number) => {
    if (tf < 135) return path(tf, [0, 320], [42, 540], [62, 555], [88, 555], [102, 560], [134, 560]);
    if (tf < 240) return path(tf, [135, 390], [162, 390], [225, 130], [239, 115]);
    if (tf < 330) return 175;
    if (tf < 430) return path(tf, [330, 230], [352, 360], [382, 645], [429, 645]);
    if (tf < 505) return path(tf, [430, 125], [465, 145], [504, 168]);
    if (tf < 580) return path(tf, [505, 215], [534, 395], [548, 425], [579, 425]);
    if (tf < 675) return path(tf, [580, 492], [644, 492], [662, 365], [674, 365]);
    if (tf < 745) return path(tf, [675, 175], [744, 205]);
    if (tf < 820) return 220;
    return path(tf, [820, 235], [835, 235], [872, 205], [899, 200]);
  };
  const fx = fatherXAt(t);
  const fVelX = fx - fatherXAt(t - 1);

  let fFacing: 1 | -1 = 1;
  if (t >= 60 && t < 88) fFacing = -1;
  else if (t >= 164 && t < 240) fFacing = -1;

  type PoseSlice = Pick<Rig, 'posture' | 'crouch' | 'stride' | 'lean' | 'footLOffset' | 'footROffset' | 'left' | 'right'> & {
    kneel?: number;
    footLift?: number;
  };
  let fPose: PoseSlice = standRelaxed(t);
  if (t < 42) fPose = walkStride(fx * (PI / 96));
  else if (t < 60) fPose = standRelaxed(t);
  else if (t < 72) fPose = turnDuckBlock();
  else if (t < 88) fPose = kneeSnapBreak();
  else if (t < 118) fPose = wallSlamStrike();
  else if (t < 135) fPose = standRelaxed(t);
  else if (t < 164) fPose = standRelaxed(t);
  else if (t < 240) fPose = walkStride(fx * (PI / 96));
  else if (t >= 240 && t < 330) fPose = standRelaxed(t);
  else if (t >= 330 && t < 352) fPose = dropLandCrouch(clip((t - 330) / 22));
  else if (t >= 352 && t < 372) fPose = {...walkStride(fx * (PI / 96) + 1.7), footLift: 22};
  else if (t >= 372 && t < 395) fPose = wallSlamStrike();
  else if (t >= 395 && t < 430) fPose = standRelaxed(t);
  else if (t >= 430 && t < 476) fPose = {...walkStride(fx * (PI / 96)), stride: 0.4, footLift: 10};
  else if (t >= 476 && t < 505) fPose = {...standRelaxed(t), right: {x: 76, y: 12}};
  else if (t >= 505 && t < 538) fPose = {...walkStride(fx * (PI / 96)), footLift: 22, left: {x: 68, y: 22}, right: {x: 48, y: 34}};
  else if (t >= 538 && t < 564) fPose = wallSlamStrike();
  else if (t >= 564 && t < 580) fPose = standRelaxed(t);
  else if (t >= 580 && t < 656) fPose = collarHoldPose(t);
  else if (t >= 656 && t < 675) fPose = {...standRelaxed(t), left: {x: 74, y: 18}, right: {x: -28, y: 42}};
  else if (t >= 675 && t < 745) fPose = {...walkStride(fx * (PI / 96)), stride: 0.35, footLift: 8};
  else if (t >= 820) {
    const slam = s(840, 865);
    fPose = {...fatherHoldRibbonStand(t), lean: 6 - 6 * slam, right: {x: 64 - 14 * slam, y: 4 + 38 * slam}};
  }

  // J3 Marker IK Target (Card 1 at x=250..406, y=360..548)
  const redX1 = s(252, 288);
  const mx1 = redX1 <= 0.5 ? 268 + 112 * (redX1 * 2) : 380 - 112 * ((redX1 - 0.5) * 2);
  const my1 = redX1 <= 0.5 ? 388 + 118 * (redX1 * 2) : 388 + 118 * ((redX1 - 0.5) * 2);

  // Primary Villain per scene (Thug #1 -> Broker #2 -> Boss #3)
  const targetRole = t < 330 ? 'thug' : t < 505 ? 'broker' : 'boss';
  const vTone = targetRole === 'thug' ? '#263238' : targetRole === 'broker' ? '#1f2e3d' : '#181326';
  const vRim = targetRole === 'thug' ? '#cbd5e1' : targetRole === 'broker' ? '#fde68a' : '#a5b4fc';

  const villainXAt = (tf: number) => {
    if (tf < 135) return path(tf, [0, 185], [42, 265], [62, 375], [88, 405], [102, 935], [134, 935]);
    if (tf < 240) return 715;
    if (tf < 330) return 715;
    if (tf < 430) return path(tf, [330, 460], [380, 725], [392, 765], [429, 765]);
    if (tf < 505) return 625;
    if (tf < 580) return path(tf, [505, 505], [548, 505], [556, 568], [579, 568]);
    if (tf < 675) return path(tf, [580, 648], [644, 648], [662, 505], [674, 505]);
    if (tf < 745) return path(tf, [675, 545], [744, 620]);
    if (tf < 820) return 645;
    return 765;
  };
  const vx = villainXAt(t);
  const vVelX = vx - villainXAt(t - 1);

  let vPose: PoseSlice = standRelaxed(t);
  if (t < 42) vPose = walkStride(vx * (PI / 96));
  else if (t < 64) vPose = ambushOverheadSwing(clip((t - 42) / 20));
  else if (t < 88) vPose = pipeGripRecoil();
  else if (t < 102) vPose = wallImpactRecoil();
  else if (t < 135) vPose = wallSlammedSlump(t);
  else if (t < 330) vPose = thugSlumped(t);
  else if (t >= 330 && t < 380) vPose = brokerRunBriefcase(vx * (PI / 96));
  else if (t >= 380 && t < 392) vPose = wallImpactRecoil();
  else if (t >= 392 && t < 430) vPose = wallSlammedSlump(t);
  else if (t >= 430 && t < 505) vPose = {posture: 'ready', crouch: 0.08, stride: 0, lean: 16, footLOffset: -20, footROffset: 20, left: {x: -34, y: 64}, right: {x: -38, y: 66}};
  else if (t >= 505 && t < 548) vPose = standRelaxed(t);
  else if (t >= 548 && t < 580) vPose = wallImpactRecoil();
  else if (t >= 580 && t < 644) vPose = danglingPanic(t);
  else if (t >= 644 && t < 675) vPose = thugSlumped(t);
  else if (t >= 675 && t < 745) vPose = cuffedWalk(vx * (PI / 96));
  else if (t >= 745 && t < 820) vPose = bossDockPose(pulse(782, 16));
  else if (t >= 820) {
    const slamReact = s(840, 858);
    vPose = {
      posture: (slamReact > 0.5 ? 'kneel' : 'ready') as 'kneel' | 'ready',
      kneel: 0.82 * slamReact,
      crouch: 0.14 + 0.48 * slamReact,
      stride: 0,
      lean: 12 + 10 * slamReact,
      footLOffset: -28,
      footROffset: 26,
      left: slamReact > 0.5 ? {x: 34, y: 48} : {x: 64, y: 10},
      right: slamReact > 0.5 ? {x: 42, y: 52} : {x: 72, y: 4},
    };
  }

  const vFacing: 1 | -1 =
    t < 100 ? 1 : t < 330 ? -1 : t < 386 ? 1 : t < 675 ? -1 : t < 745 ? 1 : -1;
  const vGround = t >= 580 && t < 644 ? 632 : t >= 644 && t < 656 ? mix(632, 650, (t - 644) / 12) : 650;
  const vScale =
    t >= 135 && t < 240 ? 0.76 : t >= 430 && t < 505 ? 0.88 : t >= 580 && t < 644 ? 0.72 : targetRole === 'boss' ? 0.84 : targetRole === 'broker' ? 0.80 : 0.84;

  const villainRig: Rig = {
    id: 'accused',
    role: targetRole,
    localHands: true,
    frame: t,
    x: vx,
    velX: vVelX,
    facing: vFacing,
    ground: vGround,
    height: 118,
    spread: 24,
    phase: vx * (PI / 96),
    travel: true,
    headTilt: t >= 135 && t < 240 ? 8 * sin((t - 135) * 0.11) : t >= 745 && t < 820 ? -10 * pulse(780, 12) : 0,
    expression: t >= 78 ? 'shocked' : 'mad',
    tone: vTone,
    rim: vRim,
    side: -1,
    scale: vScale,
    opacity: t < 20 ? mix(0, 1, t / 20) : 1,
    ...vPose,
  };
  const villain = actor(villainRig);

  const fatherScale = t >= 135 && t < 240 ? 0.78 : t >= 240 && t < 330 ? 0.76 : t >= 820 ? 0.76 : 0.86;
  const isDangle = t >= 580 && t < 656;
  const isBoardDraw = t >= 240 && t < 330 && redX1 > 0 && redX1 < 1;

  const fatherRig: Rig = {
    id: 'judge',
    role: 'father',
    localHands: true,
    frame: t,
    x: fx,
    velX: fVelX,
    facing: fFacing,
    ground: t >= 240 && t < 330 ? 664 : 650,
    height: 124,
    spread: 26,
    scale: fatherScale,
    phase: fx * (PI / 96),
    travel: true,
    headTilt: t >= 820 ? 8 * s(840, 865) : 0,
    expression: (t >= 135 && t < 164) || t >= 675 ? 'focused' : 'mad',
    tone: '#235d95',
    rim: '#e4f7ff',
    side: 1,
    opacity: t >= 210 && t < 240 ? mix(1, 0.15, (t - 210) / 30) : 1,
    ...(isDangle ? {target: {x: villain.j.shoulder.x - 6, y: villain.j.shoulder.y + 4}, touch: 1} : {}),
    ...(isBoardDraw ? {target: {x: mx1 - 34, y: my1 + 18}, touch: 1} : {}),
    ...fPose,
  };

  // Supporting Cast: Cop #1 & Cop #2
  const isCuffBooking = sc.name === 'cuffBooking';
  const isPrecinct = sc.name === 'precinctWalk';
  const cop1 = actor({
    id: 'cop1',
    role: 'cop',
    localHands: true,
    frame: t,
    x: isCuffBooking ? (t < 464 ? 738 : mix(738, 768, s(464, 490))) : isPrecinct ? mix(448, 523, s(675, 744)) : 520 + 18 * s(150, 215),
    facing: isCuffBooking ? -1 : 1,
    height: 122,
    spread: 24,
    scale: isCuffBooking ? 0.88 : isPrecinct ? 0.82 : 0.78,
    expression: 'focused',
    tone: '#143154',
    rim: '#93c5fd',
    side: isCuffBooking ? -1 : 1,
    ...(isCuffBooking
      ? {...standRelaxed(t), target: {x: villain.j.wristR.x + 6, y: villain.j.wristR.y}, touch: t < 464 ? 1 : 0}
      : isPrecinct
        ? {...walkStride(t * 0.22), target: {x: villain.j.shoulder.x - 14, y: villain.j.shoulder.y + 10}, touch: 1}
        : copKneelCuff(t)),
  });

  const cop2 = actor({
    id: 'cop2',
    role: 'cop',
    localHands: true,
    frame: t,
    x: isPrecinct ? mix(695, 770, s(675, 744)) : 865 - 12 * s(145, 220),
    facing: isPrecinct ? 1 : -1,
    height: 122,
    spread: 24,
    scale: isPrecinct ? 0.82 : 0.78,
    expression: 'focused',
    tone: '#143154',
    rim: '#93c5fd',
    side: isPrecinct ? 1 : -1,
    ...(isPrecinct ? walkStride(t * 0.22 + 1.4) : copFlashlightStand(t)),
  });

  // Courtroom Judge + All 3 Defendants in Dock
  const gProg = gavelSlamProgress(f);
  const courtJudge = actor({
    id: 'courtJudge',
    role: 'courtJudge',
    localHands: true,
    frame: t,
    x: 345,
    ground: 618,
    facing: 1,
    height: 122,
    spread: 24,
    scale: 0.84,
    expression: 'focused',
    tone: '#1e1b2e',
    rim: '#f8fafc',
    side: 1,
    ...courtJudgeGavelPose(gProg),
  });

  const dockJolt = pulse(782, 16);
  const dockBroker = actor({
    id: 'dockBroker',
    role: 'broker',
    localHands: true,
    frame: t,
    x: 815,
    facing: -1,
    height: 118,
    spread: 22,
    scale: 0.80,
    headTilt: -10 * dockJolt,
    expression: dockJolt > 0.1 ? 'shocked' : 'mad',
    tone: '#1f2e3d',
    rim: '#fde68a',
    side: -1,
    ...bossDockPose(dockJolt, 1),
  });

  const dockThug = actor({
    id: 'dockThug',
    role: 'thug',
    localHands: true,
    frame: t,
    x: 945,
    facing: -1,
    height: 118,
    spread: 22,
    scale: 0.80,
    headTilt: -10 * dockJolt,
    expression: 'shocked',
    tone: '#263238',
    rim: '#cbd5e1',
    side: -1,
    ...bossDockPose(dockJolt, 2),
  });

  const bailiff = actor({
    id: 'bailiff',
    role: 'bailiff',
    localHands: true,
    frame: t,
    x: 118,
    facing: 1,
    height: 122,
    spread: 24,
    scale: 0.82,
    expression: 'focused',
    tone: '#1e293b',
    rim: '#94a3b8',
    side: 1,
    ...standRelaxed(t),
    lean: 3 + 6 * dockJolt,
    right: {x: 48 + 14 * dockJolt, y: 88 - 18 * dockJolt},
  });

  // Prison Cell Villains (3 distinct reactive poses inside x=458..1028)
  const slamReact = s(840, 858);
  const cagedThug = actor({
    id: 'cagedThug',
    role: 'thug',
    localHands: true,
    frame: t,
    x: 550,
    facing: 1,
    height: 112,
    spread: 22,
    scale: 0.78,
    expression: 'sleepy',
    tone: '#263238',
    rim: '#cbd5e1',
    side: 1,
    posture: 'kneel',
    kneel: 0.55 + 0.30 * slamReact,
    crouch: 0.58 + 0.16 * slamReact,
    stride: 0,
    lean: 14 + 12 * slamReact,
    footLOffset: -26,
    footROffset: 26,
    left: {x: 34, y: 58},
    right: {x: 42, y: 54},
  });

  const cagedBroker = actor({
    id: 'cagedBroker',
    role: 'broker',
    localHands: true,
    frame: t,
    x: 950,
    facing: -1,
    height: 112,
    spread: 22,
    scale: 0.78,
    expression: 'shocked',
    tone: '#1f2e3d',
    rim: '#fde68a',
    side: -1,
    posture: 'ready',
    crouch: 0.22 + 0.26 * slamReact,
    stride: 0,
    lean: -8 + 20 * slamReact,
    footLOffset: -22,
    footROffset: 22,
    left: {x: 26, y: mix(32, -24, slamReact)},
    right: {x: 34, y: mix(36, -20, slamReact)},
  });

  return {
    t,
    scene: {
      ...sc,
      pipeSnap: s(74, 78),
      wallCrack: s(102, 108),
      sirenPhase: sin(t * 0.45),
      redX1,
      redYarn: s(290, 308),
      redCircle: s(308, 325),
      papersPop: s(382, 412),
      crateSmash: s(392, 405),
      mugFlash: pulse(472, 5),
      redX2: s(478, 498),
      lightning: max(pulse(510, 6), pulse(618, 6)),
      glassBreak: s(554, 570),
      gavelBodyDeg: gavelBodyDeg(f),
      gavelHit: pulse(780, 8),
      barsY: barsDropY(f),
      barsLanded: s(842, 850),
    },
    father: actor(fatherRig),
    thug: villain,
    villain,
    cop1,
    cop2,
    courtJudge,
    dockBroker,
    dockThug,
    bailiff,
    cagedThug,
    cagedBroker,
  };
}
