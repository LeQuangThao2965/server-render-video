import {
  addLivingBreath,
  GAUNTLET_STYLE_BASE,
  PANEL_GROUND_Y,
  POSE_ALERT,
  POSE_GREED_GRAB,
  POSE_GREED_KO,
  POSE_GREED_PANIC,
  POSE_HERO_BRACE,
  POSE_LAZY_NAP,
  POSE_LAZY_SIT,
  POSE_MAD_CHARGE_AIR,
  POSE_MAD_LANDED,
  POSE_MAD_LEAP,
  POSE_MAD_PUNCH_SKY,
  POSE_MAD_VIBRATE,
  runCyclePose,
} from '../../lib/gauntlet/actingPoses';
import { plantFeet } from '../../lib/stickman/rigMath';
import type { StickPose } from '../../lib/stickman/types';
import type { SakugaExpression } from '../../lib/gauntlet/types';

export const METEOR_RADIUS = 46;
export const METEOR_X = 300;
export const METEOR_FROZEN_Y = 165;
export const HERO_SHIELD_TOP_Y = 392;
export const HERO_METEOR_IMPACT_Y = HERO_SHIELD_TOP_Y - METEOR_RADIUS; // 346
export const LAZY_ARCH_TOP_Y = 440;
export const LAZY_METEOR_IMPACT_Y = LAZY_ARCH_TOP_Y - METEOR_RADIUS; // 394
export const GREED_IMPACT_Y = 596;

export interface MeteorState {
  x: number;
  y: number;
  visible: boolean;
  shattered: boolean;
  impactProgress: number;
  direction: 'down' | 'up' | 'frozen';
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutQuad(t: number): number {
  const k = clamp01(t);
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
}

function easeOutQuad(t: number): number {
  const k = clamp01(t);
  return 1 - (1 - k) * (1 - k);
}

function lerpPose(a: StickPose, b: StickPose, t: number): StickPose {
  const k = clamp01(t);
  const l = (u: number, v: number) => u + (v - u) * k;
  return {
    x: l(a.x, b.x),
    y: l(a.y, b.y),
    torsoAngle: l(a.torsoAngle, b.torsoAngle),
    chest: l(a.chest ?? 0, b.chest ?? 0),
    shoulderL: l(a.shoulderL, b.shoulderL),
    elbowL: l(a.elbowL, b.elbowL),
    shoulderR: l(a.shoulderR, b.shoulderR),
    elbowR: l(a.elbowR, b.elbowR),
    hipL: l(a.hipL, b.hipL),
    kneeL: l(a.kneeL, b.kneeL),
    hipR: l(a.hipR, b.hipR),
    kneeR: l(a.kneeR, b.kneeR),
  };
}

export function evalMeteorState(
  panel: 'hero' | 'greed' | 'lazy' | 'madness',
  frame: number
): MeteorState {
  if (frame < 30) {
    const t = frame / 30;
    return {
      x: METEOR_X,
      y: 55 + (METEOR_FROZEN_Y - 55) * t,
      visible: true,
      shattered: false,
      impactProgress: 0,
      direction: 'down',
    };
  }
  if (frame <= 229) {
    return {
      x: METEOR_X,
      y: METEOR_FROZEN_Y,
      visible: true,
      shattered: false,
      impactProgress: 0,
      direction: 'frozen',
    };
  }

  if (panel === 'hero') {
    const t = clamp01((frame - 230) / 18);
    const y = Math.min(
      HERO_METEOR_IMPACT_Y,
      METEOR_FROZEN_Y + (HERO_METEOR_IMPACT_Y - METEOR_FROZEN_Y) * t
    );
    const shattered = frame >= 248;
    return {
      x: METEOR_X,
      y,
      visible: frame <= 252,
      shattered,
      impactProgress: shattered ? clamp01((frame - 248) / 40) : 0,
      direction: 'down',
    };
  }

  if (panel === 'greed') {
    const t = clamp01((frame - 230) / 18);
    const y = Math.min(
      GREED_IMPACT_Y,
      METEOR_FROZEN_Y + (GREED_IMPACT_Y - METEOR_FROZEN_Y) * t
    );
    const shattered = frame >= 248;
    return {
      x: METEOR_X,
      y,
      visible: frame <= 250,
      shattered,
      impactProgress: shattered ? clamp01((frame - 248) / 45) : 0,
      direction: 'down',
    };
  }

  if (panel === 'lazy') {
    const t = clamp01((frame - 230) / 18);
    const y = Math.min(
      LAZY_METEOR_IMPACT_Y,
      METEOR_FROZEN_Y + (LAZY_METEOR_IMPACT_Y - METEOR_FROZEN_Y) * t
    );
    const shattered = frame >= 248;
    return {
      x: METEOR_X,
      y,
      visible: frame <= 252,
      shattered,
      impactProgress: shattered ? clamp01((frame - 248) / 40) : 0,
      direction: 'down',
    };
  }

  // madness: punched straight upward at f230
  const t = clamp01((frame - 230) / 38);
  const y = METEOR_FROZEN_Y + (-160 - METEOR_FROZEN_Y) * easeOutQuad(t);
  return {
    x: METEOR_X,
    y,
    visible: y > -140,
    shattered: false,
    impactProgress: clamp01((frame - 230) / 36),
    direction: 'up',
  };
}

export interface PanelEval {
  pose: StickPose;
  expression: SakugaExpression;
  facing: 1 | -1;
  awake: boolean;
  airborne?: boolean;
}

function ground(p: StickPose): StickPose {
  return plantFeet(p, GAUNTLET_STYLE_BASE, PANEL_GROUND_Y);
}

export function evalHeroPanel(frame: number): PanelEval {
  const runEnd = runCyclePose(300, (115 - 30) * 0.32, PANEL_GROUND_Y);

  if (frame < 30) {
    return {
      pose: addLivingBreath(POSE_ALERT, frame, 0),
      expression: 'focused',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 115) {
    const t = (frame - 30) / 85;
    const x = 180 + t * 120;
    return {
      pose: runCyclePose(x, (frame - 30) * 0.32, PANEL_GROUND_Y),
      expression: 'focused',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 155) {
    const t = easeInOutQuad((frame - 115) / 40);
    return {
      pose: ground(lerpPose(runEnd, POSE_HERO_BRACE, t)),
      expression: 'focused',
      facing: 1,
      awake: true,
    };
  }

  let brace = addLivingBreath(POSE_HERO_BRACE, frame, 4);
  if (frame >= 248 && frame < 264) {
    const rec = Math.sin(((frame - 248) / 16) * Math.PI);
    brace = ground({
      ...brace,
      kneeL: brace.kneeL + rec * 10,
      kneeR: brace.kneeR - rec * 6,
    });
  }
  return {
    pose: brace,
    expression: frame >= 270 ? 'smug' : 'focused',
    facing: 1,
    awake: true,
  };
}

export function evalGreedPanel(frame: number): PanelEval {
  const runEnd = runCyclePose(300, (105 - 30) * 0.35, PANEL_GROUND_Y);

  if (frame < 30) {
    return {
      pose: addLivingBreath(POSE_ALERT, frame, 5),
      expression: 'greedy',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 105) {
    const t = (frame - 30) / 75;
    const x = 180 + t * 120;
    return {
      pose: runCyclePose(x, (frame - 30) * 0.35, PANEL_GROUND_Y),
      expression: 'greedy',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 125) {
    const t = easeInOutQuad((frame - 105) / 20);
    return {
      pose: ground(lerpPose(runEnd, POSE_GREED_GRAB, t)),
      expression: 'greedy',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 205) {
    const scoop = Math.sin((frame - 125) * 0.45);
    const grab: StickPose = ground({
      ...POSE_GREED_GRAB,
      shoulderL: POSE_GREED_GRAB.shoulderL + scoop * 18,
      shoulderR: POSE_GREED_GRAB.shoulderR - scoop * 18,
      torsoAngle: POSE_GREED_GRAB.torsoAngle + scoop * 4,
    });
    return {
      pose: grab,
      expression: frame >= 195 ? 'shocked' : 'greedy',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 228) {
    const t = easeInOutQuad((frame - 205) / 23);
    return {
      pose: ground(lerpPose(POSE_GREED_GRAB, POSE_GREED_PANIC, t)),
      expression: 'shocked',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 248) {
    const vib = Math.sin(frame * 1.9) * 4;
    return {
      pose: ground({ ...POSE_GREED_PANIC, x: POSE_GREED_PANIC.x + vib }),
      expression: 'shocked',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 268) {
    const t = easeOutQuad((frame - 248) / 20);
    return {
      pose: ground(lerpPose(POSE_GREED_PANIC, POSE_GREED_KO, t)),
      expression: 'shocked',
      facing: 1,
      awake: true,
    };
  }
  return {
    pose: addLivingBreath(POSE_GREED_KO, frame, 9),
    expression: 'shocked',
    facing: 1,
    awake: true,
  };
}

export function evalLazyPanel(frame: number): PanelEval {
  const walkEnd = runCyclePose(278, 75 * 0.16, PANEL_GROUND_Y);

  if (frame < 75) {
    const t = frame / 75;
    const x = 140 + t * 138;
    return {
      pose: runCyclePose(x, frame * 0.16, PANEL_GROUND_Y),
      expression: 'sleepy',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 115) {
    const t = easeInOutQuad((frame - 75) / 40);
    return {
      pose: ground(lerpPose(walkEnd, POSE_LAZY_SIT, t)),
      expression: 'sleepy',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 150) {
    const t = easeInOutQuad((frame - 115) / 35);
    return {
      pose: ground(lerpPose(POSE_LAZY_SIT, POSE_LAZY_NAP, t)),
      expression: 'sleepy',
      facing: 1,
      awake: false,
    };
  }
  return {
    pose: addLivingBreath(POSE_LAZY_NAP, frame, 12),
    expression: frame >= 280 ? 'smug' : 'sleepy',
    facing: 1,
    awake: false,
  };
}

export function evalMadnessPanel(frame: number): PanelEval {
  if (frame < 75) {
    const vib = Math.sin(frame * 1.8) * 5;
    return {
      pose: {
        ...addLivingBreath(POSE_MAD_VIBRATE, frame * 1.5, 0),
        x: POSE_MAD_VIBRATE.x + vib,
      },
      expression: 'mad',
      facing: 1,
      awake: true,
    };
  }
  if (frame < 155) {
    const t = easeOutQuad((frame - 75) / 80);
    return {
      pose: lerpPose(POSE_MAD_VIBRATE, POSE_MAD_LEAP, t),
      expression: 'mad',
      facing: 1,
      awake: true,
      airborne: true,
    };
  }
  if (frame < 224) {
    const t = easeInOutQuad((frame - 155) / 69);
    return {
      pose: lerpPose(POSE_MAD_LEAP, POSE_MAD_CHARGE_AIR, t),
      expression: 'mad',
      facing: 1,
      awake: true,
      airborne: true,
    };
  }
  if (frame < 230) {
    const t = easeOutQuad((frame - 224) / 6);
    return {
      pose: lerpPose(POSE_MAD_CHARGE_AIR, POSE_MAD_PUNCH_SKY, t),
      expression: 'mad',
      facing: 1,
      awake: true,
      airborne: true,
    };
  }
  if (frame < 268) {
    const t = (frame - 230) / 38;
    return {
      pose: {
        ...POSE_MAD_PUNCH_SKY,
        y: POSE_MAD_PUNCH_SKY.y + t * 25,
      },
      expression: 'smug',
      facing: 1,
      awake: true,
      airborne: true,
    };
  }
  if (frame < 296) {
    const t = easeInOutQuad((frame - 268) / 28);
    const midAir = { ...POSE_MAD_PUNCH_SKY, y: POSE_MAD_PUNCH_SKY.y + 25 };
    return {
      pose: lerpPose(midAir, POSE_MAD_LANDED, t),
      expression: 'smug',
      facing: 1,
      awake: true,
      airborne: true,
    };
  }
  return {
    pose: addLivingBreath(POSE_MAD_LANDED, frame, 3),
    expression: 'smug',
    facing: 1,
    awake: true,
  };
}
