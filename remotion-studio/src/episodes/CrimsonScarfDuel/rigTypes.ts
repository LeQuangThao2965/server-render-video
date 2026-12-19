export interface FighterPose {
  rootX: number;
  rootY: number;
  scale: number;
  facing: 1 | -1;
  bodyRollDeg: number;
  squashX: number;
  squashY: number;
  pelvisTilt: number;
  torsoLean: number;
  headTilt: number;
  eyeGlow: number;
  eyeSquint: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  /** IK foot targets relative to pelvis (0,0) in character local space */
  lFootX: number;
  lFootY: number;
  rFootX: number;
  rFootY: number;
  weaponDraw: number;
  weaponAngle: number;
  smearOpacity: number;
  smearArcDeg: number;
  auraIntensity: number;
  scarfWind: number;
}

export type EasingName = 'linear' | 'easeInBack' | 'easeOutExpo' | 'easeOutBack' | 'easeInOutCubic';

export interface RigKeyframe {
  frame: number;
  pose: Partial<FighterPose>;
  easing?: EasingName;
}

export interface FighterPalette {
  bodyFill: string;
  bodyHighlight: string;
  rimColor: string;
  eyeColor: string;
  bladeCore: string;
  bladeGlow: string;
  scarfColor?: string;
  scarfShadow?: string;
}

export const HERO_PALETTE: FighterPalette = {
  bodyFill: '#070910',
  bodyHighlight: '#1b2030',
  rimColor: '#ff2d55',
  eyeColor: '#ff3b5c',
  bladeCore: '#ffffff',
  bladeGlow: '#ff1e42',
  scarfColor: '#e6193c',
  scarfShadow: '#7a0a1e',
};

export const RIVAL_PALETTE: FighterPalette = {
  bodyFill: '#070910',
  bodyHighlight: '#152232',
  rimColor: '#00e5ff',
  eyeColor: '#00f5ff',
  bladeCore: '#ffffff',
  bladeGlow: '#00d9ff',
};
