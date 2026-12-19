import { StickPose, StickStyle } from './types';

export interface Point2D {
  x: number;
  y: number;
}

export interface StickJoints {
  hip: Point2D;
  mid: Point2D;
  shoulder: Point2D;
  head: Point2D;
  elbowL: Point2D;
  wristL: Point2D;
  handL: Point2D;
  elbowR: Point2D;
  wristR: Point2D;
  handR: Point2D;
  kneeL: Point2D;
  ankleL: Point2D;
  footL: Point2D;
  kneeR: Point2D;
  ankleR: Point2D;
  footR: Point2D;
}

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export const pt = (ox: number, oy: number, len: number, deg: number): Point2D => ({
  x: ox + Math.sin(deg * RAD) * len,
  y: oy - Math.cos(deg * RAD) * len,
});

export function forwardJoints(pose: StickPose, style: StickStyle): StickJoints {
  const torsoLen = style.torsoLength ?? 95;
  const chestRatio = style.chestRatio ?? 0.5;
  const lowerTorso = torsoLen * chestRatio;
  const upperTorso = torsoLen * (1 - chestRatio);
  const chestAngle = pose.torsoAngle + (pose.chest ?? 0);

  const uArm = style.upperArmLength ?? 58;
  const fArm = style.forearmLength ?? 54;
  const hLen = style.handLength ?? 0;
  const thigh = style.thighLength ?? 68;
  const shin = style.shinLength ?? 66;
  const fLen = style.footLength ?? 0;

  const hip = { x: pose.x, y: pose.y };
  const mid = pt(hip.x, hip.y, lowerTorso, pose.torsoAngle);
  const shoulder = pt(mid.x, mid.y, upperTorso, chestAngle);
  const head = {
    x: shoulder.x + (pose.headOffsetX ?? 0) + Math.sin(chestAngle * RAD) * (style.headRadius + 10),
    y: shoulder.y + (pose.headOffsetY ?? 0) - Math.cos(chestAngle * RAD) * (style.headRadius + 10),
  };

  const elbowL = pt(shoulder.x, shoulder.y, uArm, pose.shoulderL);
  const wristL = pt(elbowL.x, elbowL.y, fArm, pose.shoulderL + pose.elbowL);
  const handL = hLen > 0 ? pt(wristL.x, wristL.y, hLen, pose.shoulderL + pose.elbowL + (pose.wristL ?? 0)) : wristL;

  const elbowR = pt(shoulder.x, shoulder.y, uArm, pose.shoulderR);
  const wristR = pt(elbowR.x, elbowR.y, fArm, pose.shoulderR + pose.elbowR);
  const handR = hLen > 0 ? pt(wristR.x, wristR.y, hLen, pose.shoulderR + pose.elbowR + (pose.wristR ?? 0)) : wristR;

  const kneeL = pt(hip.x, hip.y, thigh, pose.hipL);
  const ankleL = pt(kneeL.x, kneeL.y, shin, pose.hipL + pose.kneeL);
  const footL = fLen > 0 ? pt(ankleL.x, ankleL.y, fLen, pose.hipL + pose.kneeL + (pose.ankleL ?? 0)) : ankleL;

  const kneeR = pt(hip.x, hip.y, thigh, pose.hipR);
  const ankleR = pt(kneeR.x, kneeR.y, shin, pose.hipR + pose.kneeR);
  const footR = fLen > 0 ? pt(ankleR.x, ankleR.y, fLen, pose.hipR + pose.kneeR + (pose.ankleR ?? 0)) : ankleR;

  return {
    hip,
    mid,
    shoulder,
    head,
    elbowL,
    wristL,
    handL,
    elbowR,
    wristR,
    handR,
    kneeL,
    ankleL,
    footL,
    kneeR,
    ankleR,
    footR,
  };
}

export function plantFeet(pose: StickPose, style: StickStyle, groundY: number): StickPose {
  const j = forwardJoints(pose, style);
  const lowestY = Math.max(j.ankleL.y, j.footL.y, j.ankleR.y, j.footR.y);
  return {
    ...pose,
    y: pose.y + (groundY - lowestY),
  };
}

export function mirrorPose(pose: StickPose): StickPose {
  return {
    ...pose,
    torsoAngle: -pose.torsoAngle,
    chest: pose.chest !== undefined ? -pose.chest : undefined,
    shoulderL: -pose.shoulderL,
    elbowL: -pose.elbowL,
    wristL: pose.wristL !== undefined ? -pose.wristL : undefined,
    shoulderR: -pose.shoulderR,
    elbowR: -pose.elbowR,
    wristR: pose.wristR !== undefined ? -pose.wristR : undefined,
    hipL: -pose.hipL,
    kneeL: -pose.kneeL,
    ankleL: pose.ankleL !== undefined ? -pose.ankleL : undefined,
    hipR: -pose.hipR,
    kneeR: -pose.kneeR,
    ankleR: pose.ankleR !== undefined ? -pose.ankleR : undefined,
  };
}

export function solveTwoBoneAngles(
  rootX: number,
  rootY: number,
  targetX: number,
  targetY: number,
  len1: number,
  len2: number,
  bendDir: 1 | -1
): { parentAngle: number; childRelAngle: number } {
  const dx = targetX - rootX;
  const dy = targetY - rootY;
  const maxReach = Math.max(0.001, len1 + len2 - 0.001);
  const minReach = Math.abs(len1 - len2) + 0.001;
  const dist = Math.min(maxReach, Math.max(minReach, Math.hypot(dx, dy)));

  // Base angle in pt() convention: 0 deg = up (0, -1), +90 deg = right (+1, 0)
  const baseAngle = Math.atan2(dx, -dy) * DEG;
  const cosA = Math.min(1, Math.max(-1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist)));
  const alpha = Math.acos(cosA) * DEG;
  const cosB = Math.min(1, Math.max(-1, (len1 * len1 + len2 * len2 - dist * dist) / (2 * len1 * len2)));
  const beta = Math.acos(cosB) * DEG;

  const parentAngle = baseAngle + bendDir * alpha;
  const childRelAngle = -bendDir * (180 - beta);
  return { parentAngle, childRelAngle };
}
