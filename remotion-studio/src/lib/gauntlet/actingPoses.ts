import { plantFeet } from '../stickman/rigMath';
import type { StickPose, StickStyle } from '../stickman/types';

export const GAUNTLET_STYLE_BASE: StickStyle = {
  color: '#11131a',
  lineWidth: 14,
  headRadius: 23,
  torsoLength: 72,
  chestRatio: 0.5,
  upperArmLength: 44,
  forearmLength: 42,
  thighLength: 50,
  shinLength: 48,
};

export const PANEL_GROUND_Y = 650;

function grounded(pose: StickPose, groundY = PANEL_GROUND_Y): StickPose {
  return plantFeet(pose, GAUNTLET_STYLE_BASE, groundY);
}

export const POSE_ALERT: StickPose = grounded({
  x: 180,
  y: 560,
  torsoAngle: 8,
  chest: 4,
  shoulderL: 145,
  elbowL: -55,
  shoulderR: 215,
  elbowR: -45,
  hipL: 162,
  kneeL: 24,
  hipR: 198,
  kneeR: 16,
});

export const POSE_HERO_BRACE: StickPose = grounded({
  x: 300,
  y: 565,
  torsoAngle: 6,
  chest: 0,
  shoulderL: -42,
  elbowL: 34,
  shoulderR: 38,
  elbowR: -32,
  hipL: 145,
  kneeL: 35,
  hipR: 218,
  kneeR: -22,
});

export const POSE_HERO_LEAP: StickPose = {
  x: 280,
  y: 440,
  torsoAngle: 24,
  chest: 10,
  shoulderL: 65,
  elbowL: -50,
  shoulderR: 120,
  elbowR: -40,
  hipL: 125,
  kneeL: 75,
  hipR: 220,
  kneeR: 35,
};

export const POSE_GREED_GRAB: StickPose = grounded({
  x: 300,
  y: 575,
  torsoAngle: 34,
  chest: 10,
  shoulderL: 130,
  elbowL: -35,
  shoulderR: 112,
  elbowR: -25,
  hipL: 145,
  kneeL: 42,
  hipR: 205,
  kneeR: 22,
});

export const POSE_GREED_PANIC: StickPose = grounded({
  x: 280,
  y: 565,
  torsoAngle: -16,
  chest: -8,
  shoulderL: -35,
  elbowL: 55,
  shoulderR: 25,
  elbowR: -65,
  hipL: 155,
  kneeL: 28,
  hipR: 210,
  kneeR: -18,
});

export const POSE_GREED_TRIP: StickPose = POSE_GREED_PANIC;

export const POSE_GREED_KO: StickPose = grounded({
  x: 185,
  y: 615,
  torsoAngle: -32,
  chest: -10,
  shoulderL: 155,
  elbowL: -35,
  shoulderR: 195,
  elbowR: -45,
  hipL: 112,
  kneeL: -14,
  hipR: 132,
  kneeR: -28,
});

export const POSE_LAZY_SIT: StickPose = grounded({
  x: 278,
  y: 610,
  torsoAngle: -12,
  chest: -4,
  shoulderL: 160,
  elbowL: -40,
  shoulderR: 180,
  elbowR: -45,
  hipL: 110,
  kneeL: -12,
  hipR: 130,
  kneeR: -26,
});

export const POSE_LAZY_NAP: StickPose = grounded({
  x: 278,
  y: 622,
  torsoAngle: -28,
  chest: -8,
  shoulderL: 155,
  elbowL: -45,
  shoulderR: 175,
  elbowR: -55,
  hipL: 102,
  kneeL: -10,
  hipR: 122,
  kneeR: -28,
});

export const POSE_MAD_VIBRATE: StickPose = grounded({
  x: 220,
  y: 570,
  torsoAngle: -10,
  chest: -8,
  shoulderL: 135,
  elbowL: -95,
  shoulderR: 225,
  elbowR: -95,
  hipL: 155,
  kneeL: 45,
  hipR: 205,
  kneeR: 45,
});

export const POSE_MAD_LEAP: StickPose = {
  x: 275,
  y: 425,
  torsoAngle: 18,
  chest: 8,
  shoulderL: 215,
  elbowL: -55,
  shoulderR: 135,
  elbowR: -75,
  hipL: 130,
  kneeL: 70,
  hipR: 215,
  kneeR: 35,
};

export const POSE_MAD_CHARGE_AIR: StickPose = {
  x: 288,
  y: 375,
  torsoAngle: -10,
  chest: -6,
  shoulderL: 220,
  elbowL: -60,
  shoulderR: 145,
  elbowR: -105,
  hipL: 135,
  kneeL: 65,
  hipR: 215,
  kneeR: 40,
};

export const POSE_MAD_PUNCH_SKY: StickPose = {
  x: 288,
  y: 365,
  torsoAngle: 8,
  chest: 4,
  shoulderL: 225,
  elbowL: -65,
  shoulderR: 6,
  elbowR: -4,
  hipL: 135,
  kneeL: 65,
  hipR: 210,
  kneeR: 40,
};

export const POSE_MAD_LANDED: StickPose = grounded({
  x: 295,
  y: 565,
  torsoAngle: -8,
  chest: -4,
  shoulderL: 195,
  elbowL: -30,
  shoulderR: 22,
  elbowR: -12,
  hipL: 150,
  kneeL: 24,
  hipR: 210,
  kneeR: -18,
});

export function runCyclePose(
  x: number,
  phase: number,
  groundY = PANEL_GROUND_Y
): StickPose {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return grounded(
    {
      x,
      y: groundY - 90 - Math.abs(c) * 10,
      torsoAngle: 20,
      chest: 6,
      shoulderL: 180 - s * 45,
      elbowL: -65,
      shoulderR: 180 + s * 45,
      elbowR: -65,
      hipL: 180 + s * 38,
      kneeL: Math.max(10, 35 - c * 25),
      hipR: 180 - s * 38,
      kneeR: Math.max(10, 35 + c * 25),
    },
    groundY
  );
}

export function addLivingBreath(
  pose: StickPose,
  frame: number,
  offset = 0
): StickPose {
  const b = Math.sin((frame + offset) * 0.18);
  return {
    ...pose,
    chest: (pose.chest ?? 0) + b * 2.5,
    shoulderL: pose.shoulderL + b * 3,
    shoulderR: pose.shoulderR - b * 3,
  };
}
