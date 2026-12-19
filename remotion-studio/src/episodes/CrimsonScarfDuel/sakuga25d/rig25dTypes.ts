export const FLOOR_Y = 1480;

export interface FighterPose25D {
  rootX: number;
  rootY: number;
  scale: number;
  facing: 1 | -1;
  bodyRollDeg: number;
  squashX: number;
  squashY: number;
  torsoLean: number;
  headTilt: number;
  eyeGlow: number;
  aura: number;
  /** Pelvis-relative IK foot targets */
  lFootX: number;
  lFootY: number;
  rFootX: number;
  rFootY: number;
  /** Pelvis-relative IK hand targets (in front of chest) */
  lHandX: number;
  lHandY: number;
  rHandX: number;
  rHandY: number;
  /** 215 full, 68 broken stub, 255 awakened odachi, 0 unarmed */
  bladeLength: number;
  /** Explicit forward-facing angle relative to facing: 0=toward opponent, -90=up, +90=down */
  bladeAimDeg: number;
  scarfWind: number;
}

export type Easing25D = 'linear' | 'easeInOutSine' | 'easeInOutQuad' | 'easeInBack' | 'easeOutQuad';

export interface RigKeyframe25D {
  frame: number;
  pose: Partial<FighterPose25D>;
  easing?: Easing25D;
}

export interface BladeSegment2D {
  hiltX: number;
  hiltY: number;
  tipX: number;
  tipY: number;
  length: number;
}

export interface CameraShot25D {
  zoom: number;
  focusX: number;
  focusY: number;
  dutchDeg: number;
}

export interface FighterPalette25D {
  bodyFill: string;
  bodyHighlight: string;
  rimColor: string;
  eyeColor: string;
  bladeCore: string;
  bladeGlow: string;
  scarfColor?: string;
  scarfShadow?: string;
}

export const HERO_PALETTE_25D: FighterPalette25D = {
  bodyFill: '#090c14',
  bodyHighlight: '#1c2336',
  rimColor: '#ff2d55',
  eyeColor: '#ff3b5c',
  bladeCore: '#ffffff',
  bladeGlow: '#ff1e42',
  scarfColor: '#e6193c',
  scarfShadow: '#7a0a1e',
};

export const RIVAL_PALETTE_25D: FighterPalette25D = {
  bodyFill: '#090c14',
  bodyHighlight: '#162436',
  rimColor: '#00e5ff',
  eyeColor: '#00f5ff',
  bladeCore: '#ffffff',
  bladeGlow: '#00d9ff',
};
