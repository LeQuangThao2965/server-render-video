import type {Point2D} from '../../lib/stickman/rigMath';

const {sin, cos, abs} = Math;
const pt = (x: number, y: number): Point2D => ({x, y});

// Facing-local pose library:
// +X is ALWAYS in front of the character, -X is ALWAYS behind, +Y is down from shoulder.
export const standRelaxed = (t: number) => ({
  posture: 'standing' as const,
  crouch: 0,
  stride: 0,
  lean: sin(t * 0.06),
  footLOffset: -20,
  footROffset: 20,
  left: pt(-52, 98),
  right: pt(52, 98),
});

export const walkStride = (phase: number) => ({
  posture: 'standing' as const,
  crouch: 0.02,
  stride: 0.85,
  footLift: 16,
  lean: 6,
  footLOffset: -24,
  footROffset: 24,
  left: pt(-48 - 44 * sin(phase), 88 - 16 * abs(sin(phase))),
  right: pt(48 + 44 * sin(phase), 88 - 16 * abs(sin(phase))),
});

export const ambushOverheadSwing = (u: number) => ({
  posture: 'ready' as const,
  crouch: 0.22,
  stride: 0.3,
  lean: -10 + 34 * u,
  footLOffset: -36,
  footROffset: 40,
  left: pt(48, 22),
  right: pt(-14 + 110 * u, -86 + 78 * u),
});

export const turnDuckBlock = () => ({
  posture: 'ready' as const,
  crouch: 0.52,
  stride: 0,
  lean: -14,
  footLOffset: -38,
  footROffset: 34,
  left: pt(62, -32),
  right: pt(76, -42),
});

export const kneeSnapBreak = () => ({
  posture: 'ready' as const,
  crouch: 0.38,
  stride: 0,
  lean: 16,
  footLOffset: -42,
  footROffset: 28,
  left: pt(54, 42),
  right: pt(68, 36),
});

export const wallSlamStrike = () => ({
  posture: 'ready' as const,
  crouch: 0.32,
  stride: 0,
  lean: 26,
  footLOffset: -52,
  footROffset: 30,
  left: pt(-34, 28),
  right: pt(114, -18),
});

export const pipeGripRecoil = () => ({
  posture: 'ready' as const,
  crouch: 0.28,
  stride: 0,
  lean: 12,
  footLOffset: -36,
  footROffset: 34,
  left: pt(34, 38),
  right: pt(92, 12),
});

export const wallImpactRecoil = () => ({
  posture: 'ready' as const,
  crouch: 0.35,
  stride: 0,
  lean: -18,
  footLOffset: -34,
  footROffset: 32,
  left: pt(58, 14),
  right: pt(-42, 22),
});

export const wallSlammedSlump = (t = 0) => ({
  posture: 'ready' as const,
  kneel: 0,
  crouch: 0.36,
  stride: 0,
  lean: -18 + 3 * sin(t * 0.2),
  footLOffset: -30,
  footROffset: 26,
  left: pt(64, 52),
  right: pt(-48, 36),
});

export const thugSlumped = (t = 0) => ({
  posture: 'kneel' as const,
  kneel: 0.9,
  crouch: 0.65,
  stride: 0,
  lean: 18 + 8 * sin((t - 135) * 0.12),
  footLOffset: -32,
  footROffset: 28,
  left: pt(-32, 72 + 4 * sin((t - 135) * 0.14)),
  right: pt(44, 66 - 4 * sin((t - 135) * 0.14)),
});

export const copKneelCuff = (t = 0) => ({
  posture: 'kneel' as const,
  kneel: 0.78,
  crouch: 0.55,
  stride: 0,
  lean: 12 + 8 * sin((t - 135) * 0.14),
  footLOffset: -34,
  footROffset: 32,
  left: pt(-24, 72),
  right: pt(96 + 14 * sin((t - 135) * 0.16), 46 + 10 * cos((t - 135) * 0.16)),
});

export const copFlashlightStand = (t = 0) => ({
  posture: 'standing' as const,
  crouch: 0,
  stride: 0,
  lean: 2 + 2.5 * sin((t - 135) * 0.12),
  footLOffset: -22,
  footROffset: 22,
  left: pt(-24, 104),
  right: pt(94, -18 + 26 * sin((t - 135) * 0.11)),
});

export const dropLandCrouch = (u: number) => ({
  posture: 'ready' as const,
  crouch: 0.55 * (1 - u) + 0.2 * u,
  stride: 0,
  lean: 14,
  footLOffset: -36,
  footROffset: 34,
  left: pt(48, 24),
  right: pt(-36, 18),
});

export const brokerRunBriefcase = (phase: number) => ({
  posture: 'standing' as const,
  crouch: 0.06,
  stride: 0.85,
  footLift: 20,
  lean: 10,
  footLOffset: -24,
  footROffset: 24,
  left: pt(-38 - 30 * sin(phase), 84),
  right: pt(52, 74),
});

export const collarHoldPose = (t: number) => ({
  posture: 'ready' as const,
  crouch: 0.32,
  stride: 0,
  lean: 26,
  footLOffset: -42,
  footROffset: 35,
  left: pt(62, -88 + 3 * sin(t * 0.18)),
  right: pt(106, 8),
});

export const danglingPanic = (t: number) => ({
  posture: 'airborne' as const,
  kneel: 0,
  crouch: 0.2,
  stride: 0,
  lean: 14 + 4 * sin(t * 0.35),
  footLOffset: -18 + 18 * sin(t * 0.42),
  footROffset: 18 - 18 * cos(t * 0.42),
  left: pt(-24, 38 + 10 * sin(t * 0.4)),
  right: pt(-18, 44 + 10 * cos(t * 0.4)),
});

export const cuffedWalk = (phase: number) => ({
  posture: 'standing' as const,
  crouch: 0.06,
  stride: 0.72,
  footLift: 14,
  lean: 18,
  footLOffset: -20,
  footROffset: 20,
  left: pt(-38, 56 + 3 * sin(phase)),
  right: pt(-42, 54 + 3 * sin(phase)),
});

export const courtJudgeGavelPose = (gavelProgress: number) => ({
  posture: 'standing' as const,
  crouch: 0,
  stride: 0,
  lean: 4 + 8 * gavelProgress,
  footLOffset: -20,
  footROffset: 20,
  left: pt(38, 106),
  right: pt(52 + 34 * gavelProgress, -32 + 96 * gavelProgress),
});

export const bossDockPose = (jolt: number, variant = 0) => ({
  posture: 'standing' as const,
  crouch: (variant === 1 ? 0.12 : 0.04) + 0.24 * jolt,
  stride: 0,
  lean: variant === 1 ? 14 + 12 * jolt : variant === 2 ? -6 - 16 * jolt : 4 - 20 * jolt,
  footLOffset: -22,
  footROffset: 22,
  left: variant === 1 ? pt(28, -22) : variant === 2 ? pt(38, 18 + 10 * jolt) : pt(42, 54 + 12 * jolt),
  right: variant === 1 ? pt(34, -18) : variant === 2 ? pt(46, 22 + 10 * jolt) : pt(52, 58 + 12 * jolt),
});

export const cagedKneelCompact = (t: number, variant = 0) => ({
  posture: 'ready' as const,
  kneel: 0,
  crouch: 0.44 + variant * 0.05,
  stride: 0,
  lean: (variant === 1 ? 22 : variant === 2 ? 12 : 16) + 4 * sin(t * 0.12 + variant),
  footLOffset: -20,
  footROffset: 22,
  left: pt(34 + variant * 8, 60 + 6 * sin(t * 0.14)),
  right: pt(46 + variant * 6, 54 - 6 * sin(t * 0.14)),
});

export const prisonBossKneel = (kneelAmt: number, t: number) => ({
  posture: (kneelAmt > 0.35 ? 'kneel' : 'ready') as 'kneel' | 'ready',
  kneel: kneelAmt,
  crouch: 0.55,
  stride: 0,
  lean: 16 + 3 * sin(t * 0.12),
  footLOffset: -32,
  footROffset: 28,
  left: pt(48, 52),
  right: pt(-28, 62),
});

export const fatherHoldRibbonStand = (t: number) => ({
  posture: 'standing' as const,
  crouch: 0,
  stride: 0,
  lean: sin(t * 0.06),
  footLOffset: -20,
  footROffset: 20,
  left: pt(-42, 98),
  right: pt(64, 18),
});
