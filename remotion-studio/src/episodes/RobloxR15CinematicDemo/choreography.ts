import {
  addR15LivingMotion,
  groundR15Pose,
  sampleR15Pose,
} from '../../lib/roblox/r15Math';
import {
  resolveFighterAntiPhase,
  STAGE_COLLIDERS,
} from '../../lib/roblox';
import type { R15Keyframe, R15Palette, R15Pose } from '../../lib/roblox/r15Types';

export const CRIMSON_OBSIDIAN_PALETTE: R15Palette = {
  head: '#fca5a5',
  upperTorso: '#dc2626',
  lowerTorso: '#18181b',
  upperArmL: '#b91c1c',
  upperArmR: '#b91c1c',
  lowerArmL: '#27272a',
  lowerArmR: '#27272a',
  handL: '#fca5a5',
  handR: '#fca5a5',
  upperLegL: '#18181b',
  upperLegR: '#18181b',
  lowerLegL: '#3f3f46',
  lowerLegR: '#3f3f46',
  footL: '#09090b',
  footR: '#09090b',
  visor: '#f59e0b',
  accent: '#fbbf24',
};

export const COBALT_TITANIUM_PALETTE: R15Palette = {
  head: '#bae6fd',
  upperTorso: '#2563eb',
  lowerTorso: '#1e293b',
  upperArmL: '#1d4ed8',
  upperArmR: '#1d4ed8',
  lowerArmL: '#475569',
  lowerArmR: '#475569',
  handL: '#bae6fd',
  handR: '#bae6fd',
  upperLegL: '#1e293b',
  upperLegR: '#1e293b',
  lowerLegL: '#64748b',
  lowerLegR: '#64748b',
  footL: '#0f172a',
  footR: '#0f172a',
  visor: '#06b6d4',
  accent: '#38bdf8',
};

// Fighter A: Chudan-no-kamae -> diagonal wind-up -> diagonal downward slash -> X-cross clash -> rebound -> counter -> Chudan
export const R15_FIGHTER_A_KEYS: R15Keyframe[] = [
  {
    frame: 0,
    pose: {
      rootPos: [-3.2, 2.0, 0],
      rootRot: [0, 68, 0],
      waistRot: [12, -16, 0],
      headRot: [-8, 14, 0],
      upperArmLRot: [35, 0, -18],
      lowerArmLRot: [-75, 0, 0],
      upperArmRRot: [-35, 0, 10],
      lowerArmRRot: [-40, 0, 0],
      handRRot: [55, 0, 0], // Total X = -20 deg: points forward + 20 deg up toward Fighter B!
      upperLegLRot: [-42, 0, 0],
      lowerLegLRot: [70, 0, 0],
      upperLegRRot: [24, 0, 0],
      lowerLegRRot: [36, 0, 0],
      squashY: 0.96,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 14,
    easing: 'cubicInOut',
    pose: {
      rootPos: [-3.5, 1.95, 0],
      waistRot: [16, -24, 0],
      headRot: [-10, 20, 0],
      upperArmRRot: [-42, 0, 14],
      lowerArmRRot: [-45, 0, 0],
      handRRot: [65, 0, 0],
      upperLegLRot: [-50, 0, 0],
      lowerLegLRot: [82, 0, 0],
      squashY: 0.88,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 28,
    easing: 'cubicIn',
    pose: {
      rootPos: [-3.8, 1.9, 0],
      waistRot: [18, -18, 0],
      headRot: [-12, 24, 0],
      upperArmRRot: [115, 0, 38],
      lowerArmRRot: [-65, 0, 0],
      handRRot: [10, 0, -15],
      squashY: 0.82,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 39,
    easing: 'cubicOut',
    pose: {
      rootPos: [-2.4, 2.75, 0],
      waistRot: [-8, 12, 0],
      headRot: [4, -10, 0],
      upperArmRRot: [95, 0, 26],
      lowerArmRRot: [-30, 0, 0],
      handRRot: [15, 0, -28],
      upperLegLRot: [-60, 0, 0],
      lowerLegLRot: [102, 0, 0],
      upperLegRRot: [32, 0, 0],
      lowerLegRRot: [24, 0, 0],
      squashY: 1.12,
      face: 'determined',
      airborne: true,
    },
  },
  {
    frame: 48,
    easing: 'cubicOut',
    pose: {
      rootPos: [-1.45, 2.1, 0],
      rootRot: [0, 82, 0],
      waistRot: [8, 12, 0],
      headRot: [-4, -12, 0],
      upperArmLRot: [25, 0, -24],
      lowerArmLRot: [-68, 0, 0],
      upperArmRRot: [-65, -32, -30],
      lowerArmRRot: [-20, 0, 0],
      handRRot: [25, 0, -25], // Diagonal X-cross slash across center!
      upperLegLRot: [-38, 0, 0],
      lowerLegLRot: [64, 0, 0],
      upperLegRRot: [28, 0, 0],
      lowerLegRRot: [34, 0, 0],
      squashY: 1.02,
      face: 'impact',
      airborne: false,
    },
  },
  // 3-frame hitstop (f48-50)
  {
    frame: 50,
    easing: 'hold',
    pose: {
      rootPos: [-1.45, 2.1, 0],
      rootRot: [0, 82, 0],
      waistRot: [8, 12, 0],
      headRot: [-4, -12, 0],
      upperArmRRot: [-65, -32, -30],
      lowerArmRRot: [-20, 0, 0],
      handRRot: [25, 0, -25],
      squashY: 0.94,
      face: 'impact',
      airborne: false,
    },
  },
  {
    frame: 68,
    easing: 'backOut',
    pose: {
      rootPos: [-2.8, 2.4, 0],
      waistRot: [10, 0, 0],
      headRot: [-6, 0, 0],
      upperArmRRot: [45, 0, 18],
      lowerArmRRot: [-48, 0, 0],
      handRRot: [20, 0, 0],
      upperLegLRot: [-34, 0, 0],
      lowerLegLRot: [62, 0, 0],
      squashY: 0.92,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 92,
    easing: 'cubicInOut',
    pose: {
      rootPos: [-3.4, 2.0, 0],
      waistRot: [14, -18, 0],
      headRot: [-8, 16, 0],
      upperArmRRot: [62, 0, 14],
      lowerArmRRot: [-40, 0, 0],
      handRRot: [18, 0, 12],
      squashY: 0.95,
      face: 'smirk',
      airborne: false,
    },
  },
  {
    frame: 119,
    easing: 'cubicOut',
    pose: {
      rootPos: [-3.2, 2.0, 0],
      rootRot: [0, 68, 0],
      waistRot: [12, -16, 0],
      headRot: [-8, 14, 0],
      upperArmRRot: [48, 0, 12],
      lowerArmRRot: [-42, 0, 0],
      handRRot: [22, 0, 0],
      squashY: 0.96,
      face: 'smirk',
      airborne: false,
    },
  },
];

// Fighter B: Mirrored Chudan -> active guard -> diagonal opposing parry (X-cross!) -> rebound -> counter -> Chudan
export const R15_FIGHTER_B_KEYS: R15Keyframe[] = [
  {
    frame: 0,
    pose: {
      rootPos: [3.2, 2.0, 0],
      rootRot: [0, -68, 0],
      waistRot: [12, 16, 0],
      headRot: [-8, -14, 0],
      upperArmLRot: [35, 0, 18],
      lowerArmLRot: [-75, 0, 0],
      upperArmRRot: [-35, 0, -10],
      lowerArmRRot: [-40, 0, 0],
      handRRot: [55, 0, 0], // Total X = -20 deg: points forward + 20 deg up toward Fighter A!
      upperLegLRot: [24, 0, 0],
      lowerLegLRot: [36, 0, 0],
      upperLegRRot: [-42, 0, 0],
      lowerLegRRot: [70, 0, 0],
      squashY: 0.96,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 14,
    easing: 'cubicInOut',
    pose: {
      rootPos: [3.3, 1.95, 0],
      waistRot: [14, 22, 0],
      headRot: [-10, -18, 0],
      upperArmRRot: [55, 0, -18],
      lowerArmRRot: [-52, 0, 0],
      handRRot: [18, 0, 10],
      squashY: 0.9,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 28,
    easing: 'cubicInOut',
    pose: {
      rootPos: [3.1, 1.92, 0],
      waistRot: [10, 26, 0],
      headRot: [-8, -22, 0],
      upperArmRRot: [68, 0, -24],
      lowerArmRRot: [-65, 0, 0],
      handRRot: [12, 0, 28],
      squashY: 0.88,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 40,
    easing: 'cubicOut',
    pose: {
      rootPos: [2.2, 2.0, 0],
      waistRot: [4, 20, 0],
      headRot: [-4, -18, 0],
      upperArmRRot: [78, 0, -16],
      lowerArmRRot: [-45, 0, 0],
      handRRot: [20, 10, 40],
      squashY: 0.96,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 48,
    easing: 'cubicOut',
    pose: {
      rootPos: [1.45, 2.1, 0],
      rootRot: [0, -82, 0],
      waistRot: [8, -12, 0],
      headRot: [-4, 12, 0],
      upperArmLRot: [30, 0, 24],
      lowerArmLRot: [-75, 0, 0],
      upperArmRRot: [-65, -32, -30],
      lowerArmRRot: [-20, 0, 0],
      handRRot: [25, 0, 25], // Opposing diagonal parry -> X-cross!
      upperLegLRot: [30, 0, 0],
      lowerLegLRot: [36, 0, 0],
      upperLegRRot: [-40, 0, 0],
      lowerLegRRot: [68, 0, 0],
      squashY: 0.94,
      face: 'shocked',
      airborne: false,
    },
  },
  // 3-frame hitstop (f48-50)
  {
    frame: 50,
    easing: 'hold',
    pose: {
      rootPos: [1.45, 2.1, 0],
      rootRot: [0, -82, 0],
      waistRot: [8, -12, 0],
      headRot: [-4, 12, 0],
      upperArmRRot: [-65, -32, -30],
      lowerArmRRot: [-20, 0, 0],
      handRRot: [25, 0, 25],
      squashY: 0.88,
      face: 'shocked',
      airborne: false,
    },
  },
  {
    frame: 68,
    easing: 'backOut',
    pose: {
      rootPos: [2.8, 2.35, 0],
      waistRot: [10, 0, 0],
      headRot: [-6, 0, 0],
      upperArmRRot: [48, 0, -16],
      lowerArmRRot: [-48, 0, 0],
      handRRot: [20, 0, 0],
      squashY: 0.92,
      face: 'determined',
      airborne: false,
    },
  },
  {
    frame: 92,
    easing: 'cubicInOut',
    pose: {
      rootPos: [3.4, 2.0, 0],
      waistRot: [14, 18, 0],
      headRot: [-8, -16, 0],
      upperArmRRot: [60, 0, -14],
      lowerArmRRot: [-40, 0, 0],
      handRRot: [18, 0, -12],
      squashY: 0.95,
      face: 'smirk',
      airborne: false,
    },
  },
  {
    frame: 119,
    easing: 'cubicOut',
    pose: {
      rootPos: [3.2, 2.0, 0],
      rootRot: [0, -68, 0],
      waistRot: [12, 16, 0],
      headRot: [-8, -14, 0],
      upperArmRRot: [48, 0, -12],
      lowerArmRRot: [-42, 0, 0],
      handRRot: [22, 0, 0],
      squashY: 0.96,
      face: 'smirk',
      airborne: false,
    },
  },
];

export function evaluateR15DemoPoses(frame: number): {
  fighterA: R15Pose;
  fighterB: R15Pose;
} {
  const isHitstop = frame >= 48 && frame <= 50;
  const sampledA = sampleR15Pose(R15_FIGHTER_A_KEYS, frame, {
    onTwos: false,
    whipChainLag: !isHitstop,
  });
  const sampledB = sampleR15Pose(R15_FIGHTER_B_KEYS, frame, {
    onTwos: false,
    whipChainLag: !isHitstop,
  });

  const liveA = isHitstop ? sampledA : addR15LivingMotion(sampledA, frame, 0);
  const liveB = isHitstop ? sampledB : addR15LivingMotion(sampledB, frame, 1.8);

  const gA = groundR15Pose(liveA, 0);
  const gB = groundR15Pose(liveB, 0);
  const resolved = resolveFighterAntiPhase(gA, gB, STAGE_COLLIDERS);

  return {
    fighterA: resolved.poseA,
    fighterB: resolved.poseB,
  };
}
