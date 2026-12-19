import { FPS, HEIGHT, sec, WIDTH } from '../lib/timing';
import { CrimsonScarfDuel } from './CrimsonScarfDuel';
import { crimsonScarfDuelSchema } from './CrimsonScarfDuel/schema';
import { ShowcaseShort } from './ShowcaseShort';
import { showcaseShortSchema } from './ShowcaseShort/schema';
import { StickmanToolkitDemo, stickmanToolkitDemoSchema } from './StickmanToolkitDemo';
import { RobloxCartoonDemo, robloxCartoonDemoSchema } from './RobloxCartoonDemo';
import { RobloxR15CinematicDemo, robloxR15CinematicDemoSchema } from './RobloxR15CinematicDemo';
import { QuadPowerGauntletEp01, quadPowerGauntletEp01Schema } from './QuadPowerGauntletEp01';
import { VengeanceLoopPreview, vengeanceLoopPreviewSchema } from './VengeanceLoopPreview';
import { VengeanceFourPathsEp01, vengeanceFourPathsSchema } from './VengeanceFourPathsEp01';
import { VengeancePathJudgment, vengeancePathJudgmentSchema } from './VengeancePathJudgment';
import { ButtonFourPaths } from './ButtonFourPaths';
import { buttonFourPathsSchema } from './ButtonFourPaths/schema';
import { RelicEscape3D } from './RelicEscape3D';
import { relicEscape3DSchema } from './RelicEscape3D/schema';

export const episodes = [
  {
    id: 'RelicEscape3D',
    component: RelicEscape3D,
    durationInFrames: sec(16), // 480 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: relicEscape3DSchema,
    defaultProps: relicEscape3DSchema.parse({}),
  },
  {
    id: 'ButtonFourPaths',
    component: ButtonFourPaths,
    durationInFrames: sec(28), // 840 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: buttonFourPathsSchema,
    defaultProps: buttonFourPathsSchema.parse({}),
  },
  {
    id: 'VengeanceFourPathsEp01',
    component: VengeanceFourPathsEp01,
    durationInFrames: sec(36),
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: vengeanceFourPathsSchema,
    defaultProps: vengeanceFourPathsSchema.parse({}),
  },
  {
    id: 'VengeancePathJudgment',
    component: VengeancePathJudgment,
    durationInFrames: sec(30), // 900 frames @ 30fps (Full Stage 1 + Stage 2)
    fps: FPS,
    width: 1080,
    height: 364,
    schema: vengeancePathJudgmentSchema,
    defaultProps: vengeancePathJudgmentSchema.parse({}),
  },
  {
    id: 'CrimsonScarfDuel',
    component: CrimsonScarfDuel,
    durationInFrames: sec(18), // 540 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: crimsonScarfDuelSchema,
    defaultProps: crimsonScarfDuelSchema.parse({}),
  },
  {
    id: 'ShowcaseShort',
    component: ShowcaseShort,
    durationInFrames: sec(12), // 360 frames
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: showcaseShortSchema,
    defaultProps: showcaseShortSchema.parse({}),
  },
  {
    id: 'StickmanToolkitDemo',
    component: StickmanToolkitDemo,
    durationInFrames: sec(3), // 90 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: stickmanToolkitDemoSchema,
    defaultProps: stickmanToolkitDemoSchema.parse({}),
  },
  {
    id: 'RobloxCartoonDemo',
    component: RobloxCartoonDemo,
    durationInFrames: sec(4), // 120 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: robloxCartoonDemoSchema,
    defaultProps: robloxCartoonDemoSchema.parse({}),
  },
  {
    id: 'RobloxR15CinematicDemo',
    component: RobloxR15CinematicDemo,
    durationInFrames: sec(4), // 120 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: robloxR15CinematicDemoSchema,
    defaultProps: robloxR15CinematicDemoSchema.parse({}),
  },
  {
    id: 'QuadPowerGauntletEp01',
    component: QuadPowerGauntletEp01,
    durationInFrames: sec(12), // 360 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: quadPowerGauntletEp01Schema,
    defaultProps: quadPowerGauntletEp01Schema.parse({}),
  },
  {
    id: 'VengeanceLoopPreview',
    component: VengeanceLoopPreview,
    durationInFrames: sec(10), // 300 frames @ 30fps
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    schema: vengeanceLoopPreviewSchema,
    defaultProps: vengeanceLoopPreviewSchema.parse({}),
  },
] as const;
