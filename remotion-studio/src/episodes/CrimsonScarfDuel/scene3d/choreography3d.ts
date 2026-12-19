import type { ClashEvent3D, RigKeyframe3D } from './rig3dTypes';

export const CLASH_EVENTS_3D: ClashEvent3D[] = [
  { frame: 76, pos: [0, 1.45, 0], duration: 12, count: 65, intensity: 1.0 },
  { frame: 116, pos: [-0.25, 1.38, 0.12], duration: 12, count: 70, intensity: 1.1 },
  { frame: 179, pos: [0, 1.55, 0], duration: 16, count: 85, intensity: 1.35 },
  { frame: 205, pos: [0.18, 2.55, -0.25], duration: 12, count: 65, intensity: 1.1 },
  { frame: 234, pos: [-0.28, 2.95, 0.3], duration: 12, count: 65, intensity: 1.1 },
  { frame: 264, pos: [0.12, 2.75, 0.15], duration: 12, count: 75, intensity: 1.2 },
  { frame: 294, pos: [-0.15, 2.45, -0.28], duration: 12, count: 65, intensity: 1.1 },
  { frame: 324, pos: [0.08, 2.35, 0], duration: 12, count: 75, intensity: 1.25 },
  { frame: 352, pos: [0.0, 2.15, 0], duration: 18, count: 95, intensity: 1.5 },
];

export const HERO_KEYFRAMES_3D: RigKeyframe3D[] = [
  // 0..48: Combat guard + simultaneous katana draw
  {
    frame: 0,
    pose: {
      x: -1.35, y: 0, z: 0, yaw: Math.PI / 2, roll: 0,
      torsoLean: 0.18, torsoTwist: 0.15,
      rShoulderX: -0.25, rShoulderZ: -0.25, rElbowX: -0.85, weaponPitch: 0.45,
      lShoulderX: 0.35, lShoulderZ: 0.25, lElbowX: -0.65,
      lHipX: -0.25, lKneeX: 0.4, rHipX: 0.3, rKneeX: 0.35,
      aura: 0.4, scarfWind: 1.0,
    },
  },
  {
    frame: 12,
    easing: 'easeInOutSine',
    pose: {
      x: -1.4, torsoLean: 0.24, torsoTwist: 0.05, rShoulderX: -0.75, rElbowX: -1.05, weaponPitch: 0.0,
    },
  },
  {
    frame: 24,
    easing: 'easeInBack',
    pose: {
      x: -1.45, torsoLean: 0.3, rShoulderX: -1.25, rElbowX: -1.2, weaponPitch: -0.45, aura: 0.75,
    },
  },
  {
    frame: 36,
    easing: 'easeOutQuad',
    pose: {
      x: -1.35, torsoLean: 0.22, rShoulderX: 0.35, rElbowX: -0.45, weaponPitch: 0.75, scarfWind: 1.4,
    },
  },
  {
    frame: 48,
    easing: 'easeInOutQuad',
    pose: {
      x: -1.15, torsoLean: 0.35, rShoulderX: -0.45, rElbowX: -0.7, weaponPitch: 0.3, scarfWind: 1.8,
    },
  },
  // 48..84: Mutual sprint -> Wind-up (f66) -> Clash #1 (f76)
  {
    frame: 58,
    easing: 'easeInOutSine',
    pose: {
      x: -0.82, torsoLean: 0.48, rShoulderX: -0.95, scarfWind: 2.3,
    },
  },
  {
    frame: 66,
    easing: 'easeInBack',
    pose: {
      x: -0.58, y: 0.02, torsoLean: 0.46, torsoTwist: 0.35,
      rShoulderX: -1.5, rShoulderZ: -0.3, rElbowX: -0.95, weaponPitch: -0.55,
      scarfWind: 2.6,
    },
  },
  {
    frame: 76,
    easing: 'easeOutQuad',
    pose: {
      x: -0.32, y: 0.05, torsoLean: 0.38, torsoTwist: -0.35,
      rShoulderX: 1.35, rShoulderZ: -0.35, rElbowX: -0.25, weaponPitch: 1.15,
      lHipX: -0.45, lKneeX: 0.5, rHipX: 0.55, rKneeX: 0.45,
      aura: 1.0, scarfWind: 2.8,
    },
  },
  {
    frame: 84,
    easing: 'easeInOutSine',
    pose: { x: -0.42, rShoulderX: 1.05, torsoTwist: -0.2 },
  },
  // 85..116: Recoil -> 3D Backflip -> Wind-up (f106) -> Parry Clash #2 (f116)
  {
    frame: 95,
    easing: 'easeOutQuad',
    pose: {
      x: -1.02, y: 0.12, torsoLean: -0.15, rShoulderX: -0.45, rElbowX: -0.8, weaponPitch: 0.3,
    },
  },
  {
    frame: 106,
    easing: 'easeInBack',
    pose: {
      x: -0.82, y: 1.15, roll: -Math.PI, lHipX: 0.6, lKneeX: 1.1, rHipX: 0.6, rKneeX: 1.1,
      rShoulderX: -1.55, rElbowX: -0.9, weaponPitch: -0.6,
      scarfWind: 3.0,
    },
  },
  {
    frame: 116,
    easing: 'easeOutQuad',
    pose: {
      x: -0.52, y: 0, roll: -Math.PI * 2, torsoLean: 0.32, torsoTwist: 0.4,
      rShoulderX: 1.45, rShoulderZ: -0.5, rElbowX: -0.3, weaponPitch: 1.25,
      lHipX: -0.5, lKneeX: 0.65, rHipX: 0.55, rKneeX: 0.5,
    },
  },
  // 117..179: Power-up + Mach dash -> Wind-up (f169) -> X-Clash #3 (f179)
  {
    frame: 128,
    easing: 'easeInOutSine',
    pose: {
      x: -0.95, y: 0, roll: -Math.PI * 2, torsoLean: 0.2, torsoTwist: 0.1,
      rShoulderX: -0.2, rElbowX: -0.75, weaponPitch: 0.4,
    },
  },
  {
    frame: 142,
    easing: 'easeInOutQuad',
    pose: {
      x: -1.38, y: 0, torsoLean: 0.35, rShoulderX: -0.85, rElbowX: -1.0, weaponPitch: -0.2, aura: 1.0,
    },
  },
  {
    frame: 156,
    easing: 'easeInBack',
    pose: {
      x: -1.55, y: 0, torsoLean: 0.52,
      rShoulderX: -1.35, rElbowX: -1.1, weaponPitch: -0.6, aura: 1.2, scarfWind: 3.2,
    },
  },
  {
    frame: 169,
    easing: 'easeInBack',
    pose: {
      x: -0.88, y: 0.06, torsoLean: 0.55, torsoTwist: 0.35,
      rShoulderX: -1.6, rElbowX: -0.85, weaponPitch: -0.65, aura: 1.3,
    },
  },
  {
    frame: 179,
    easing: 'easeOutQuad',
    pose: {
      x: -0.3, y: 0.15, z: 0, torsoLean: 0.45, torsoTwist: -0.4,
      rShoulderX: 1.45, rShoulderZ: -0.2, rElbowX: -0.2, weaponPitch: 1.2,
      aura: 1.4,
    },
  },
  // 180..352: 6 Mid-Air Symmetrical Wormhole Clashes (f205, f234, f264, f294, f324, f352)
  {
    frame: 187,
    easing: 'easeInOutSine',
    pose: {
      x: -0.35, y: 0.75, z: -0.15, yaw: Math.PI * 0.45, torsoLean: 0.25,
      rShoulderX: -0.45, rElbowX: -0.7, weaponPitch: 0.2,
    },
  },
  {
    frame: 195,
    easing: 'easeInBack',
    pose: {
      x: -0.28, y: 1.15, z: -0.22, yaw: Math.PI * 0.4, torsoLean: 0.3, torsoTwist: 0.35,
      rShoulderX: -1.5, rShoulderZ: -0.4, rElbowX: -0.85, weaponPitch: -0.5,
      lHipX: 0.4, lKneeX: 0.8, rHipX: -0.3, rKneeX: 0.7,
    },
  },
  {
    frame: 205,
    easing: 'easeOutQuad',
    pose: {
      x: -0.15, y: 1.35, z: -0.25, yaw: Math.PI * 0.4, torsoLean: 0.35, torsoTwist: -0.3,
      rShoulderX: 1.3, rShoulderZ: -0.45, rElbowX: -0.25, weaponPitch: 1.05,
      lHipX: 0.35, lKneeX: 0.7, rHipX: -0.25, rKneeX: 0.6,
    },
  },
  {
    frame: 215,
    easing: 'easeInOutSine',
    pose: {
      x: -0.42, y: 1.55, z: 0.05, yaw: Math.PI * 0.5, torsoLean: 0.25,
      rShoulderX: -0.35, rElbowX: -0.7, weaponPitch: 0.2,
    },
  },
  {
    frame: 224,
    easing: 'easeInBack',
    pose: {
      x: -0.55, y: 1.7, z: 0.22, yaw: Math.PI * 0.58, torsoLean: 0.35, torsoTwist: 0.4,
      rShoulderX: -1.55, rShoulderZ: -0.3, rElbowX: -0.9, weaponPitch: -0.55,
    },
  },
  {
    frame: 234,
    easing: 'easeOutQuad',
    pose: {
      x: -0.6, y: 1.75, z: 0.3, yaw: Math.PI * 0.6, torsoLean: 0.4, torsoTwist: -0.35,
      rShoulderX: 1.4, rShoulderZ: -0.25, rElbowX: -0.25, weaponPitch: 1.15,
    },
  },
  {
    frame: 244,
    easing: 'easeInOutSine',
    pose: {
      x: -0.42, y: 1.65, z: 0.22, yaw: Math.PI * 0.52, roll: -Math.PI * 2.5,
      rShoulderX: -0.3, weaponPitch: 0.25,
    },
  },
  {
    frame: 254,
    easing: 'easeInBack',
    pose: {
      x: -0.28, y: 1.58, z: 0.18, yaw: Math.PI * 0.48, roll: -Math.PI * 2.8,
      rShoulderX: -1.5, rShoulderZ: -0.35, rElbowX: -0.9, weaponPitch: -0.55,
    },
  },
  {
    frame: 264,
    easing: 'easeOutQuad',
    pose: {
      x: -0.18, y: 1.55, z: 0.15, yaw: Math.PI * 0.45, roll: -Math.PI * 3,
      rShoulderX: 1.35, rShoulderZ: -0.3, rElbowX: -0.25, weaponPitch: 1.2,
    },
  },
  {
    frame: 274,
    easing: 'easeInOutSine',
    pose: {
      x: -0.32, y: 1.42, z: -0.05, yaw: Math.PI * 0.5, roll: -Math.PI * 3.4,
      rShoulderX: -0.35, weaponPitch: 0.2,
    },
  },
  {
    frame: 284,
    easing: 'easeInBack',
    pose: {
      x: -0.42, y: 1.32, z: -0.2, yaw: Math.PI * 0.54, roll: -Math.PI * 3.8,
      rShoulderX: -1.55, rShoulderZ: -0.4, rElbowX: -0.85, weaponPitch: -0.55,
    },
  },
  {
    frame: 294,
    easing: 'easeOutQuad',
    pose: {
      x: -0.45, y: 1.25, z: -0.28, yaw: Math.PI * 0.55, roll: -Math.PI * 4,
      rShoulderX: 1.45, rShoulderZ: -0.4, rElbowX: -0.25, weaponPitch: 1.1,
    },
  },
  {
    frame: 304,
    easing: 'easeInOutSine',
    pose: {
      x: -0.35, y: 1.22, z: -0.14, yaw: Math.PI * 0.52, torsoLean: 0.35,
      rShoulderX: -0.35, weaponPitch: 0.25,
    },
  },
  {
    frame: 314,
    easing: 'easeInBack',
    pose: {
      x: -0.28, y: 1.18, z: -0.05, yaw: Math.PI * 0.5, torsoLean: 0.42,
      rShoulderX: -1.55, rShoulderZ: -0.25, rElbowX: -0.9, weaponPitch: -0.6,
    },
  },
  {
    frame: 324,
    easing: 'easeOutQuad',
    pose: {
      x: -0.22, y: 1.15, z: 0, yaw: Math.PI * 0.5, torsoLean: 0.5,
      rShoulderX: 1.45, rShoulderZ: -0.2, rElbowX: -0.2, weaponPitch: 1.25, aura: 1.45,
    },
  },
  {
    frame: 334,
    easing: 'easeInOutSine',
    pose: {
      x: -0.35, y: 1.1, z: 0.08, torsoLean: 0.35,
      rShoulderX: -0.4, weaponPitch: 0.2,
    },
  },
  {
    frame: 342,
    easing: 'easeInBack',
    pose: {
      x: -0.42, y: 1.05, z: 0.05, torsoLean: 0.45, torsoTwist: 0.4,
      rShoulderX: -1.65, rShoulderZ: -0.25, rElbowX: -0.95, weaponPitch: -0.65, aura: 1.5,
    },
  },
  {
    frame: 352,
    easing: 'easeOutQuad',
    pose: {
      x: -0.24, y: 0.95, z: 0, yaw: Math.PI * 0.5, torsoLean: 0.52, torsoTwist: -0.4,
      rShoulderX: 1.5, rShoulderZ: -0.2, rElbowX: -0.2, weaponPitch: 1.3, aura: 1.55,
    },
  },
  // 353..430: Superhero 3-point landing
  {
    frame: 372,
    easing: 'easeInOutQuad',
    pose: {
      x: -0.52, y: 0.45, z: 0, torsoLean: 0.38, torsoTwist: -0.1,
      rShoulderX: 0.75, rElbowX: -0.45, weaponPitch: 0.85,
      lHipX: -0.4, lKneeX: 0.75, rHipX: 0.45, rKneeX: 0.7,
    },
  },
  {
    frame: 398,
    easing: 'easeOutQuad',
    pose: {
      x: -0.75, y: 0, z: 0, yaw: Math.PI / 2, roll: -Math.PI * 4,
      torsoLean: 0.48, rShoulderX: 0.4, rElbowX: -0.5, weaponPitch: 0.6,
      lHipX: -0.55, lKneeX: 0.95, rHipX: 0.6, rKneeX: 0.85,
      scarfWind: 1.8,
    },
  },
  {
    frame: 425,
    easing: 'easeInOutSine',
    pose: {
      x: -0.92, y: 0, torsoLean: 0.35, rShoulderX: 0.1, rElbowX: -0.65, weaponPitch: 0.5,
      lHipX: -0.4, lKneeX: 0.65, rHipX: 0.45, rKneeX: 0.6,
    },
  },
  // 426..540: Seamless loop back to f0
  {
    frame: 455,
    easing: 'easeInOutQuad',
    pose: {
      x: -1.1, torsoLean: 0.26, torsoTwist: 0.05, rShoulderX: -0.15, rElbowX: -0.75,
      lHipX: -0.32, lKneeX: 0.5, rHipX: 0.38, rKneeX: 0.45, aura: 0.8, scarfWind: 1.4,
    },
  },
  {
    frame: 495,
    easing: 'easeInOutQuad',
    pose: {
      x: -1.25, torsoLean: 0.21, torsoTwist: 0.22, rShoulderX: -0.48, rElbowX: -0.92,
      lShoulderX: 0.22, aura: 0.55, scarfWind: 1.15,
    },
  },
  {
    frame: 540,
    easing: 'easeInOutSine',
    pose: {
      x: -1.35, y: 0, z: 0, yaw: Math.PI / 2, roll: -Math.PI * 4,
      torsoLean: 0.18, torsoTwist: 0.15,
      rShoulderX: -0.25, rShoulderZ: -0.25, rElbowX: -0.85, weaponPitch: 0.45,
      lShoulderX: 0.35, lShoulderZ: 0.25, lElbowX: -0.65,
      lHipX: -0.25, lKneeX: 0.4, rHipX: 0.3, rKneeX: 0.35,
      aura: 0.4, scarfWind: 1.0,
    },
  },
];

export const RIVAL_KEYFRAMES_3D: RigKeyframe3D[] = [
  {
    frame: 0,
    pose: {
      x: 1.35, y: 0, z: 0, yaw: -Math.PI / 2, roll: 0,
      torsoLean: 0.18, torsoTwist: -0.15,
      rShoulderX: -0.25, rShoulderZ: -0.25, rElbowX: -0.85, weaponPitch: 0.45,
      lShoulderX: 0.35, lShoulderZ: 0.25, lElbowX: -0.65,
      lHipX: -0.25, lKneeX: 0.4, rHipX: 0.3, rKneeX: 0.35,
      aura: 0.4, scarfWind: 1.0,
    },
  },
  {
    frame: 12,
    easing: 'easeInOutSine',
    pose: { x: 1.4, torsoLean: 0.22, torsoTwist: -0.05, rShoulderX: -0.7, rElbowX: -1.0, weaponPitch: 0.0 },
  },
  {
    frame: 24,
    easing: 'easeInBack',
    pose: { x: 1.45, torsoLean: 0.28, rShoulderX: -1.2, rElbowX: -1.15, weaponPitch: -0.4, aura: 0.75 },
  },
  {
    frame: 36,
    easing: 'easeOutQuad',
    pose: { x: 1.35, torsoLean: 0.2, rShoulderX: 0.35, rElbowX: -0.45, weaponPitch: 0.75 },
  },
  {
    frame: 48,
    easing: 'easeInOutQuad',
    pose: { x: 1.15, torsoLean: 0.34, rShoulderX: -0.45, rElbowX: -0.7, weaponPitch: 0.3 },
  },
  // Symmetrical sprint -> Wind-up (f66) -> Clash #1 (f76)
  {
    frame: 58,
    easing: 'easeInOutSine',
    pose: { x: 0.82, torsoLean: 0.45, rShoulderX: -0.9 },
  },
  {
    frame: 66,
    easing: 'easeInBack',
    pose: {
      x: 0.58, y: 0.02, torsoLean: 0.44, torsoTwist: -0.35,
      rShoulderX: -1.45, rShoulderZ: -0.3, rElbowX: -0.95, weaponPitch: -0.5,
    },
  },
  {
    frame: 76,
    easing: 'easeOutQuad',
    pose: {
      x: 0.32, y: 0.05, torsoLean: 0.36, torsoTwist: 0.35,
      rShoulderX: 1.3, rShoulderZ: -0.3, rElbowX: -0.25, weaponPitch: 1.1,
      lHipX: -0.45, lKneeX: 0.5, rHipX: 0.55, rKneeX: 0.45, aura: 1.0,
    },
  },
  { frame: 84, easing: 'easeInOutSine', pose: { x: 0.42, rShoulderX: 1.0, torsoTwist: 0.2 } },
  // Counter-rush -> Wind-up (f106) -> Clash #2 (f116)
  {
    frame: 95,
    easing: 'easeOutQuad',
    pose: { x: 0.15, y: 0, torsoLean: 0.4, rShoulderX: -0.4, weaponPitch: 0.25 },
  },
  {
    frame: 106,
    easing: 'easeInBack',
    pose: {
      x: 0.02, y: 0.04, torsoLean: 0.42, torsoTwist: 0.35,
      rShoulderX: -1.5, rShoulderZ: -0.35, rElbowX: -0.9, weaponPitch: -0.55,
    },
  },
  {
    frame: 116,
    easing: 'easeOutQuad',
    pose: {
      x: 0.05, y: 0, torsoLean: 0.34, torsoTwist: -0.35,
      rShoulderX: 1.4, rShoulderZ: -0.4, rElbowX: -0.25, weaponPitch: 1.2,
    },
  },
  // Power-up + Mach dash -> Wind-up (f169) -> X-Clash #3 (f179)
  {
    frame: 128,
    easing: 'easeInOutSine',
    pose: { x: 0.75, y: 0, torsoLean: 0.2, torsoTwist: -0.1, rShoulderX: -0.2, rElbowX: -0.75, weaponPitch: 0.4 },
  },
  {
    frame: 142,
    easing: 'easeInOutQuad',
    pose: { x: 1.35, y: 0, torsoLean: 0.35, rShoulderX: -0.85, rElbowX: -1.0, weaponPitch: -0.2, aura: 1.0 },
  },
  {
    frame: 156,
    easing: 'easeInBack',
    pose: { x: 1.55, y: 0, torsoLean: 0.5, rShoulderX: -1.35, rElbowX: -1.1, weaponPitch: -0.55, aura: 1.2 },
  },
  {
    frame: 169,
    easing: 'easeInBack',
    pose: {
      x: 0.88, y: 0.06, torsoLean: 0.54, torsoTwist: -0.35,
      rShoulderX: -1.55, rElbowX: -0.85, weaponPitch: -0.6, aura: 1.3,
    },
  },
  {
    frame: 179,
    easing: 'easeOutQuad',
    pose: { x: 0.3, y: 0.15, z: 0, torsoLean: 0.45, torsoTwist: 0.4, rShoulderX: 1.4, weaponPitch: 1.15, aura: 1.4 },
  },
  // 6 Mid-Air Symmetrical Wormhole Clashes (f205, f234, f264, f294, f324, f352)
  {
    frame: 187,
    easing: 'easeInOutSine',
    pose: { x: 0.38, y: 0.75, z: -0.15, yaw: -Math.PI * 0.55, rShoulderX: -0.45, weaponPitch: 0.2 },
  },
  {
    frame: 195,
    easing: 'easeInBack',
    pose: {
      x: 0.45, y: 1.15, z: -0.22, yaw: -Math.PI * 0.6, torsoLean: 0.3, torsoTwist: -0.35,
      rShoulderX: -1.45, rElbowX: -0.85, weaponPitch: -0.5,
    },
  },
  {
    frame: 205,
    easing: 'easeOutQuad',
    pose: {
      x: 0.48, y: 1.35, z: -0.25, yaw: -Math.PI * 0.6, torsoLean: 0.35, torsoTwist: 0.3,
      rShoulderX: 1.25, rElbowX: -0.25, weaponPitch: 1.05,
    },
  },
  {
    frame: 215,
    easing: 'easeInOutSine',
    pose: { x: 0.25, y: 1.55, z: 0.05, yaw: -Math.PI * 0.5, rShoulderX: -0.35, weaponPitch: 0.2 },
  },
  {
    frame: 224,
    easing: 'easeInBack',
    pose: {
      x: 0.08, y: 1.7, z: 0.22, yaw: -Math.PI * 0.42, torsoLean: 0.35, torsoTwist: -0.4,
      rShoulderX: -1.5, rElbowX: -0.9, weaponPitch: -0.55,
    },
  },
  {
    frame: 234,
    easing: 'easeOutQuad',
    pose: {
      x: 0.02, y: 1.75, z: 0.3, yaw: -Math.PI * 0.4, torsoLean: 0.4, torsoTwist: 0.35,
      rShoulderX: 1.35, rElbowX: -0.25, weaponPitch: 1.1,
    },
  },
  {
    frame: 244,
    easing: 'easeInOutSine',
    pose: { x: 0.22, y: 1.65, z: 0.22, yaw: -Math.PI * 0.48, rShoulderX: -0.3, weaponPitch: 0.25 },
  },
  {
    frame: 254,
    easing: 'easeInBack',
    pose: {
      x: 0.36, y: 1.58, z: 0.18, yaw: -Math.PI * 0.52,
      rShoulderX: -1.48, rElbowX: -0.9, weaponPitch: -0.55,
    },
  },
  {
    frame: 264,
    easing: 'easeOutQuad',
    pose: { x: 0.42, y: 1.55, z: 0.15, yaw: -Math.PI * 0.55, rShoulderX: 1.3, rElbowX: -0.25, weaponPitch: 1.15 },
  },
  {
    frame: 274,
    easing: 'easeInOutSine',
    pose: { x: 0.28, y: 1.42, z: -0.05, yaw: -Math.PI * 0.5, rShoulderX: -0.35, weaponPitch: 0.2 },
  },
  {
    frame: 284,
    easing: 'easeInBack',
    pose: {
      x: 0.2, y: 1.32, z: -0.2, yaw: -Math.PI * 0.46,
      rShoulderX: -1.52, rElbowX: -0.85, weaponPitch: -0.55,
    },
  },
  {
    frame: 294,
    easing: 'easeOutQuad',
    pose: { x: 0.15, y: 1.25, z: -0.28, yaw: -Math.PI * 0.45, rShoulderX: 1.4, rElbowX: -0.25, weaponPitch: 1.1 },
  },
  {
    frame: 304,
    easing: 'easeInOutSine',
    pose: { x: 0.28, y: 1.22, z: -0.14, yaw: -Math.PI * 0.48, rShoulderX: -0.35, weaponPitch: 0.25 },
  },
  {
    frame: 314,
    easing: 'easeInBack',
    pose: {
      x: 0.35, y: 1.18, z: -0.05, yaw: -Math.PI * 0.5,
      rShoulderX: -1.5, rElbowX: -0.9, weaponPitch: -0.6,
    },
  },
  {
    frame: 324,
    easing: 'easeOutQuad',
    pose: { x: 0.38, y: 1.15, z: 0, yaw: -Math.PI * 0.5, rShoulderX: 1.45, rElbowX: -0.2, weaponPitch: 1.25, aura: 1.45 },
  },
  {
    frame: 334,
    easing: 'easeInOutSine',
    pose: { x: 0.42, y: 1.1, z: 0.08, rShoulderX: -0.4, weaponPitch: 0.2 },
  },
  {
    frame: 342,
    easing: 'easeInBack',
    pose: {
      x: 0.45, y: 1.05, z: 0.05, torsoLean: 0.45, torsoTwist: -0.4,
      rShoulderX: -1.6, rElbowX: -0.95, weaponPitch: -0.65, aura: 1.5,
    },
  },
  {
    frame: 352,
    easing: 'easeOutQuad',
    pose: {
      x: 0.24, y: 0.95, z: 0, yaw: -Math.PI * 0.5, torsoLean: 0.52, torsoTwist: 0.4,
      rShoulderX: 1.45, rElbowX: -0.2, weaponPitch: 1.25, aura: 1.55,
    },
  },
  // Skid landing -> seamless loop
  {
    frame: 372,
    easing: 'easeInOutQuad',
    pose: {
      x: 0.72, y: 0.45, z: 0, torsoLean: 0.15, torsoTwist: 0.1,
      rShoulderX: 0.5, rElbowX: -0.45, weaponPitch: 0.8,
      lHipX: -0.4, lKneeX: 0.7, rHipX: 0.4, rKneeX: 0.65,
    },
  },
  {
    frame: 398,
    easing: 'easeOutQuad',
    pose: {
      x: 1.25, y: 0, z: 0, yaw: -Math.PI / 2, torsoLean: -0.2,
      rShoulderX: -0.35, rElbowX: -0.6, weaponPitch: 0.4,
      lHipX: -0.5, lKneeX: 0.8, rHipX: 0.5, rKneeX: 0.7,
    },
  },
  {
    frame: 425,
    easing: 'easeInOutSine',
    pose: {
      x: 1.28, y: 0, torsoLean: 0.0, rShoulderX: -0.15, rElbowX: -0.7, weaponPitch: 0.42,
      lHipX: -0.38, lKneeX: 0.6, rHipX: 0.4, rKneeX: 0.55,
    },
  },
  {
    frame: 455,
    easing: 'easeInOutQuad',
    pose: {
      x: 1.3, torsoLean: 0.12, torsoTwist: -0.05, rShoulderX: -0.3, rElbowX: -0.78,
      lHipX: -0.3, lKneeX: 0.48, rHipX: 0.35, rKneeX: 0.42, aura: 0.8,
    },
  },
  {
    frame: 495,
    easing: 'easeInOutQuad',
    pose: {
      x: 1.33, torsoLean: 0.16, torsoTwist: -0.22, rShoulderX: -0.48, rElbowX: -0.92,
      lShoulderX: 0.22, aura: 0.55,
    },
  },
  {
    frame: 540,
    easing: 'easeInOutSine',
    pose: {
      x: 1.35, y: 0, z: 0, yaw: -Math.PI / 2, roll: 0,
      torsoLean: 0.18, torsoTwist: -0.15,
      rShoulderX: -0.25, rShoulderZ: -0.25, rElbowX: -0.85, weaponPitch: 0.45,
      lShoulderX: 0.35, lShoulderZ: 0.25, lElbowX: -0.65,
      lHipX: -0.25, lKneeX: 0.4, rHipX: 0.3, rKneeX: 0.35,
      aura: 0.4, scarfWind: 1.0,
    },
  },
];
