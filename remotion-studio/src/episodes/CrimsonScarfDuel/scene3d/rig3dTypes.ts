export interface FighterPose3D {
  x: number;
  y: number;
  z: number;
  yaw: number;
  roll: number;
  torsoLean: number;
  torsoTwist: number;
  headPitch: number;
  lShoulderX: number;
  lShoulderZ: number;
  lElbowX: number;
  rShoulderX: number;
  rShoulderZ: number;
  rElbowX: number;
  weaponPitch: number;
  weaponYaw: number;
  lHipX: number;
  lKneeX: number;
  rHipX: number;
  rKneeX: number;
  aura: number;
  scarfWind: number;
}

export type Easing3D =
  | 'linear'
  | 'easeInBack'
  | 'easeOutExpo'
  | 'easeOutBack'
  | 'easeInOutCubic'
  | 'easeInOutSine'
  | 'easeInOutQuad'
  | 'easeOutQuad';

export interface RigKeyframe3D {
  frame: number;
  pose: Partial<FighterPose3D>;
  easing?: Easing3D;
}

export interface ClashEvent3D {
  frame: number;
  pos: [number, number, number];
  duration: number;
  count: number;
  intensity: number;
}

export interface FighterPalette3D {
  armor: string;
  rim: string;
  eye: string;
  bladeCore: string;
  bladeGlow: string;
  scarf?: string;
}

export const HERO_PALETTE_3D: FighterPalette3D = {
  armor: '#0b0e17',
  rim: '#ff2d55',
  eye: '#ff3b5c',
  bladeCore: '#ffffff',
  bladeGlow: '#ff1e42',
  scarf: '#e6193c',
};

export const RIVAL_PALETTE_3D: FighterPalette3D = {
  armor: '#0b0e17',
  rim: '#00e5ff',
  eye: '#00f5ff',
  bladeCore: '#ffffff',
  bladeGlow: '#00d9ff',
};
