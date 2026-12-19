export interface StickPose {
  x: number;
  y: number;
  torsoAngle: number;
  chest?: number;
  headOffsetX?: number;
  headOffsetY?: number;
  shoulderL: number;
  elbowL: number;
  wristL?: number;
  shoulderR: number;
  elbowR: number;
  wristR?: number;
  hipL: number;
  kneeL: number;
  ankleL?: number;
  hipR: number;
  kneeR: number;
  ankleR?: number;
}

export interface StickStyle {
  color: string;
  lineWidth: number;
  headRadius: number;
  outlineColor?: string;
  torsoLength?: number;
  chestRatio?: number;
  upperArmLength?: number;
  forearmLength?: number;
  handLength?: number;
  thighLength?: number;
  shinLength?: number;
  footLength?: number;
  hollowHead?: boolean;
}

export interface StickSmear {
  limb: 'armL' | 'armR' | 'legL' | 'legR';
  vx: number;
  vy: number;
  opacity?: number;
}
