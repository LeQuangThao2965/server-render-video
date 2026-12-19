import type { R6Easing, R6FaceId, Vec3 } from './types';

export interface R15Pose {
  rootPos: Vec3;
  rootRot: Vec3;
  waistRot: Vec3;
  headRot: Vec3;
  upperArmLRot: Vec3;
  upperArmRRot: Vec3;
  lowerArmLRot: Vec3;
  lowerArmRRot: Vec3;
  handLRot: Vec3;
  handRRot: Vec3;
  upperLegLRot: Vec3;
  upperLegRRot: Vec3;
  lowerLegLRot: Vec3;
  lowerLegRRot: Vec3;
  footLRot: Vec3;
  footRRot: Vec3;
  squashY?: number;
  face?: R6FaceId;
  airborne?: boolean;
}

export interface R15Palette {
  head: string;
  upperTorso: string;
  lowerTorso: string;
  upperArmL: string;
  upperArmR: string;
  lowerArmL: string;
  lowerArmR: string;
  handL: string;
  handR: string;
  upperLegL: string;
  upperLegR: string;
  lowerLegL: string;
  lowerLegR: string;
  footL: string;
  footR: string;
  visor?: string;
  accent?: string;
}

export interface R15Keyframe {
  frame: number;
  pose: Partial<R15Pose>;
  easing?: R6Easing;
  snap?: boolean;
}
