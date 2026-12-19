import type { StickStyle } from '../stickman/types';

export type GauntletLayout = 'grid-2x2' | 'rows-4';

export type PanelOutcome = 'active' | 'pass' | 'fail' | 'twist';

export type SakugaExpression =
  | 'focused'
  | 'greedy'
  | 'sleepy'
  | 'mad'
  | 'shocked'
  | 'smug';

export interface SakugaStickStyle extends StickStyle {
  accentColor: string;
  scarf?: boolean;
  madnessAura?: boolean;
  rimLight?: {
    color: string;
    side?: 1 | -1;
    width?: number;
  };
  groundShadow?: {
    y: number;
    color?: string;
    radiusX?: number;
  };
  shadowWitness?: {
    intensity: number;
    color?: string;
    eyeColor?: string;
    clockHalo?: boolean;
    haloScale?: number;
    armsReach?: number;
  };
  ribbonTrail?: boolean;
}

export interface PanelConfig {
  id: string;
  label: string;
  accentColor: string;
  outcome: PanelOutcome;
  stampText?: string;
  stampFrame?: number;
}
