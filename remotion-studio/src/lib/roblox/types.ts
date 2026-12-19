export type R6FaceId =
  | 'idle'
  | 'smirk'
  | 'determined'
  | 'shocked'
  | 'impact'
  | 'dizzy';

export type Vec3 = [number, number, number];

export type R6Easing =
  | 'linear'
  | 'cubicIn'
  | 'cubicOut'
  | 'cubicInOut'
  | 'backIn'
  | 'backOut'
  | 'hold';

export interface R6Pose {
  rootPos: Vec3;
  rootRot: Vec3;
  torsoRot: Vec3;
  headRot: Vec3;
  armLRot: Vec3;
  armRRot: Vec3;
  legLRot: Vec3;
  legRRot: Vec3;
  armLSmear?: number;
  armRSmear?: number;
  legLSmear?: number;
  legRSmear?: number;
  squashY?: number;
  face?: R6FaceId;
  airborne?: boolean;
}

export interface R6Palette {
  head: string;
  torso: string;
  armL: string;
  armR: string;
  legL: string;
  legR: string;
  accent?: string;
}

export interface R6Keyframe {
  frame: number;
  pose: Partial<R6Pose>;
  easing?: R6Easing;
  snap?: boolean;
}

export interface MotionTrackTemplate {
  id: string;
  name: string;
  durationFrames: number;
  keyframes: R6Keyframe[];
}
