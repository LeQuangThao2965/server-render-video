import { StickPose } from './types';

export type EaseFn = (t: number) => number;

export interface PoseKeyframe {
  frame: number;
  pose: StickPose;
  ease?: EaseFn;
}

export const linear: EaseFn = (t) => t;
export const easeInOutSine: EaseFn = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeInBack: EaseFn = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return c3 * t * t * t - c1 * t * t;
};
export const easeOutBack: EaseFn = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const hold = (frame: number, pose: StickPose): PoseKeyframe => ({
  frame,
  pose,
  ease: () => 0,
});

function lerpAngle(a: number, b: number, t: number): number {
  const diff = ((((b - a) % 360) + 540) % 360) - 180;
  return a + diff * t;
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function samplePose(
  keys: PoseKeyframe[],
  frame: number,
  opts?: { onTwos?: boolean }
): StickPose {
  if (keys.length === 0) {
    throw new Error('samplePose requires at least one keyframe');
  }
  const f = opts?.onTwos ? Math.floor(frame / 2) * 2 : frame;
  if (f <= keys[0].frame) return keys[0].pose;
  if (f >= keys[keys.length - 1].frame) return keys[keys.length - 1].pose;

  for (let i = 0; i < keys.length - 1; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (f >= k0.frame && f <= k1.frame) {
      const span = Math.max(1, k1.frame - k0.frame);
      const rawT = (f - k0.frame) / span;
      const t = (k0.ease ?? easeInOutSine)(Math.min(1, Math.max(0, rawT)));
      const p0 = k0.pose;
      const p1 = k1.pose;
      return {
        x: lerpNum(p0.x, p1.x, t),
        y: lerpNum(p0.y, p1.y, t),
        torsoAngle: lerpAngle(p0.torsoAngle, p1.torsoAngle, t),
        chest: lerpAngle(p0.chest ?? 0, p1.chest ?? 0, t),
        headOffsetX: lerpNum(p0.headOffsetX ?? 0, p1.headOffsetX ?? 0, t),
        headOffsetY: lerpNum(p0.headOffsetY ?? 0, p1.headOffsetY ?? 0, t),
        shoulderL: lerpAngle(p0.shoulderL, p1.shoulderL, t),
        elbowL: lerpAngle(p0.elbowL, p1.elbowL, t),
        wristL: lerpAngle(p0.wristL ?? 0, p1.wristL ?? 0, t),
        shoulderR: lerpAngle(p0.shoulderR, p1.shoulderR, t),
        elbowR: lerpAngle(p0.elbowR, p1.elbowR, t),
        wristR: lerpAngle(p0.wristR ?? 0, p1.wristR ?? 0, t),
        hipL: lerpAngle(p0.hipL, p1.hipL, t),
        kneeL: lerpAngle(p0.kneeL, p1.kneeL, t),
        ankleL: lerpAngle(p0.ankleL ?? 0, p1.ankleL ?? 0, t),
        hipR: lerpAngle(p0.hipR, p1.hipR, t),
        kneeR: lerpAngle(p0.kneeR, p1.kneeR, t),
        ankleR: lerpAngle(p0.ankleR ?? 0, p1.ankleR ?? 0, t),
      };
    }
  }
  return keys[keys.length - 1].pose;
}
