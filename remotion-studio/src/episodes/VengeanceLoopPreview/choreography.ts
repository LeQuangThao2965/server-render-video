import {
  addLivingBreath,
  GAUNTLET_STYLE_BASE,
  PANEL_GROUND_Y,
} from '../../lib/gauntlet/actingPoses';
import type { LightingMood } from '../../lib/gauntlet/CinematicLighting2D';
import type { SakugaExpression } from '../../lib/gauntlet/types';
import { plantFeet } from '../../lib/stickman/rigMath';
import type { StickPose } from '../../lib/stickman/types';

export const ACT1_GROUND_Y = 1480;
export const PREVIEW_TOTAL_FRAMES = 300;

function groundAct1(p: StickPose): StickPose {
  return plantFeet(p, GAUNTLET_STYLE_BASE, ACT1_GROUND_Y);
}

function groundPanel(p: StickPose): StickPose {
  return plantFeet(p, GAUNTLET_STYLE_BASE, PANEL_GROUND_Y);
}

function lerpPose(a: StickPose, b: StickPose, t: number): StickPose {
  const k = Math.max(0, Math.min(1, t));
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

export const POSE_FATHER_KNEEL: StickPose = groundAct1({
  x: 490,
  y: 1385,
  torsoAngle: 32,
  chest: 12,
  shoulderL: 155,
  elbowL: -25,
  shoulderR: 135,
  elbowR: -20,
  hipL: 132,
  kneeL: 55,
  hipR: 175,
  kneeR: 18,
});

export const POSE_FATHER_AWAKEN: StickPose = groundAct1({
  x: 520,
  y: 1350,
  torsoAngle: -8,
  chest: -6,
  shoulderL: 145,
  elbowL: -45,
  shoulderR: 215,
  elbowR: -45,
  hipL: 155,
  kneeL: 24,
  hipR: 205,
  kneeR: -18,
});

export interface Act1State {
  pose: StickPose;
  mood: LightingMood;
  rainDirection: 1 | -1;
  shadowIntensity: number;
  expression: SakugaExpression;
}

export function evalAct1Scene(
  frame: number,
  totalFrames = PREVIEW_TOTAL_FRAMES
): Act1State {
  // Exact loop closure: f0 and f(totalFrames - 1) return identical deterministic state
  if (frame === 0 || frame >= totalFrames - 3) {
    return {
      pose: POSE_FATHER_KNEEL,
      mood: 'cold-rain',
      rainDirection: 1,
      shadowIntensity: 0,
      expression: 'sleepy',
    };
  }
  if (frame >= 276) {
    return {
      pose: POSE_FATHER_KNEEL,
      mood: 'cold-rain',
      rainDirection: -1,
      shadowIntensity: 0,
      expression: 'sleepy',
    };
  }
  if (frame < 36) {
    return {
      pose: addLivingBreath(POSE_FATHER_KNEEL, frame, 0),
      mood: 'cold-rain',
      rainDirection: 1,
      shadowIntensity: 0,
      expression: 'sleepy',
    };
  }
  const t = Math.min(1, (frame - 36) / 24);
  return {
    pose: groundAct1(lerpPose(POSE_FATHER_KNEEL, POSE_FATHER_AWAKEN, t)),
    mood: 'eclipse-crimson',
    rainDirection: 1,
    shadowIntensity: Math.min(1, (frame - 36) / 20),
    expression: 'mad',
  };
}

export function evalPanelPose(
  panel: 'wrath' | 'judgment' | 'haunting' | 'ascension',
  frame: number
): StickPose {
  if (panel === 'wrath') {
    return addLivingBreath(
      groundPanel({
        x: 240,
        y: 565,
        torsoAngle: 18,
        chest: 8,
        shoulderL: 135,
        elbowL: -65,
        shoulderR: 95,
        elbowR: -25,
        hipL: 150,
        kneeL: 35,
        hipR: 215,
        kneeR: -20,
      }),
      frame,
      1
    );
  }
  if (panel === 'judgment') {
    return addLivingBreath(
      groundPanel({
        x: 220,
        y: 565,
        torsoAngle: -4,
        chest: 0,
        shoulderL: 185,
        elbowL: -25,
        shoulderR: 88,
        elbowR: -10,
        hipL: 158,
        kneeL: 22,
        hipR: 202,
        kneeR: -14,
      }),
      frame,
      3
    );
  }
  if (panel === 'haunting') {
    return addLivingBreath(
      groundPanel({
        x: 200,
        y: 565,
        torsoAngle: -10,
        chest: -4,
        shoulderL: 165,
        elbowL: -35,
        shoulderR: 195,
        elbowR: -35,
        hipL: 158,
        kneeL: 20,
        hipR: 200,
        kneeR: -16,
      }),
      frame,
      5
    );
  }
  // ascension
  return addLivingBreath(
    groundPanel({
      x: 300,
      y: 565,
      torsoAngle: -6,
      chest: -4,
      shoulderL: 145,
      elbowL: -75,
      shoulderR: 215,
      elbowR: -75,
      hipL: 148,
      kneeL: 32,
      hipR: 212,
      kneeR: -24,
    }),
    frame,
    7
  );
}
