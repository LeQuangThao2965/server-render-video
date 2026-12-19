import React from 'react';

export type LightingMood =
  | 'cold-rain'
  | 'eclipse-crimson'
  | 'interrogation-spotlight'
  | 'horror-teal'
  | 'ascension-gold';

export interface LightingPreset {
  skyTop: string;
  skyBottom: string;
  buildingFar: string;
  buildingNear: string;
  groundFill: string;
  groundCurb: string;
  keyLightColor: string;
  rimLightColor: string;
  fogColor: string;
  vignetteColor: string;
  accentGlow: string;
}

export const LIGHTING_PRESETS: Record<LightingMood, LightingPreset> = {
  'cold-rain': {
    skyTop: '#071124',
    skyBottom: '#162844',
    buildingFar: '#0b162c',
    buildingNear: '#12223d',
    groundFill: '#0e172a',
    groundCurb: '#475569',
    keyLightColor: '#7dd3fc',
    rimLightColor: '#38bdf8',
    fogColor: '#38bdf8',
    vignetteColor: '#020617',
    accentGlow: '#0ea5e9',
  },
  'eclipse-crimson': {
    skyTop: '#09030b',
    skyBottom: '#290714',
    buildingFar: '#12050d',
    buildingNear: '#1c0814',
    groundFill: '#12060d',
    groundCurb: '#7f1d1d',
    keyLightColor: '#ff1e42',
    rimLightColor: '#fb7185',
    fogColor: '#dc2626',
    vignetteColor: '#050105',
    accentGlow: '#ff1e42',
  },
  'interrogation-spotlight': {
    skyTop: '#050a18',
    skyBottom: '#0f1d38',
    buildingFar: '#081022',
    buildingNear: '#101d38',
    groundFill: '#0b1326',
    groundCurb: '#94a3b8',
    keyLightColor: '#f8fafc',
    rimLightColor: '#e2e8f0',
    fogColor: '#bae6fd',
    vignetteColor: '#02040a',
    accentGlow: '#ffffff',
  },
  'horror-teal': {
    skyTop: '#031214',
    skyBottom: '#0a272a',
    buildingFar: '#051a1d',
    buildingNear: '#092326',
    groundFill: '#071719',
    groundCurb: '#2dd4bf',
    keyLightColor: '#5eead4',
    rimLightColor: '#2dd4bf',
    fogColor: '#14b8a6',
    vignetteColor: '#010a0b',
    accentGlow: '#2dd4bf',
  },
  'ascension-gold': {
    skyTop: '#160b2e',
    skyBottom: '#432049',
    buildingFar: '#1c0f38',
    buildingNear: '#2b1647',
    groundFill: '#1a102b',
    groundCurb: '#fbbf24',
    keyLightColor: '#fde047',
    rimLightColor: '#fbbf24',
    fogColor: '#f59e0b',
    vignetteColor: '#0b0517',
    accentGlow: '#facc15',
  },
};

export interface CinematicLightingBackdropProps {
  idPrefix: string;
  width?: number;
  height?: number;
  groundY?: number;
  mood: LightingMood;
  frame: number;
  lightAngle?: 'top-left' | 'overhead' | 'eclipse-center' | 'sunrise-back';
  flicker?: boolean;
  silhouetteCity?: boolean;
  drawEclipse?: boolean;
}

export const CinematicLightingBackdrop: React.FC<CinematicLightingBackdropProps> = ({
  idPrefix,
  width = 600,
  height = 760,
  groundY = 650,
  mood,
  frame,
  lightAngle = 'top-left',
  flicker = false,
  silhouetteCity = true,
  drawEclipse = true,
}) => {
  const p = LIGHTING_PRESETS[mood];
  const flickerMul = flicker
    ? 0.55 + 0.45 * (Math.sin(frame * 1.7) * Math.cos(frame * 0.63) > -0.35 ? 1 : 0.15)
    : 1;

  const cx = width * 0.5;

  return (
    <>
      <defs>
        <linearGradient id={`sky-${idPrefix}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="100%" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id={`shaft-${idPrefix}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.keyLightColor} stopOpacity={0.34 * flickerMul} />
          <stop offset="100%" stopColor={p.keyLightColor} stopOpacity={0.02} />
        </linearGradient>
        <linearGradient id={`fog-${idPrefix}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.fogColor} stopOpacity={0} />
          <stop offset="100%" stopColor={p.fogColor} stopOpacity={0.22 * flickerMul} />
        </linearGradient>
        <radialGradient id={`pool-${idPrefix}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.keyLightColor} stopOpacity={0.32 * flickerMul} />
          <stop offset="100%" stopColor={p.keyLightColor} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={width} height={height} fill={`url(#sky-${idPrefix})`} />

      {/* Optional City Skyline */}
      {silhouetteCity && (
        <g>
          <rect x={width * 0.04} y={groundY - 330} width={width * 0.15} height={330} fill={p.buildingFar} />
          <rect x={width * 0.24} y={groundY - 390} width={width * 0.18} height={390} fill={p.buildingFar} />
          <rect x={width * 0.52} y={groundY - 350} width={width * 0.17} height={350} fill={p.buildingFar} />
          <rect x={width * 0.74} y={groundY - 410} width={width * 0.21} height={410} fill={p.buildingFar} />

          <rect x={width * 0.11} y={groundY - 255} width={width * 0.14} height={255} fill={p.buildingNear} />
          <rect x={width * 0.71} y={groundY - 275} width={width * 0.16} height={275} fill={p.buildingNear} />
        </g>
      )}

      {/* Directional Volumetric Key Light */}
      {lightAngle === 'overhead' && (
        <polygon
          points={`${cx - 32},0 ${cx + 32},0 ${cx + 150},${groundY} ${cx - 150},${groundY}`}
          fill={`url(#shaft-${idPrefix})`}
        />
      )}
      {lightAngle === 'top-left' && (
        <polygon
          points={`0,0 ${width * 0.26},0 ${width * 0.72},${groundY} ${width * 0.12},${groundY}`}
          fill={`url(#shaft-${idPrefix})`}
        />
      )}
      {lightAngle === 'eclipse-center' && drawEclipse && (
        <g opacity={0.9 * flickerMul}>
          <circle cx={cx} cy={height * 0.34} r={88} fill={p.keyLightColor} opacity={0.22} />
          <circle cx={cx} cy={height * 0.34} r={58} fill="#050208" stroke={p.keyLightColor} strokeWidth={5} />
        </g>
      )}
      {lightAngle === 'sunrise-back' && (
        <g opacity={0.85 * flickerMul}>
          <circle cx={cx} cy={groundY - 120} r={140} fill={p.keyLightColor} opacity={0.2} />
          {[-2, -1, 0, 1, 2].map((i) => (
            <polygon
              key={i}
              points={`${cx},${groundY - 120} ${cx + i * 95 - 30},0 ${cx + i * 95 + 30},0`}
              fill={`url(#shaft-${idPrefix})`}
            />
          ))}
        </g>
      )}

      {/* Creeping Ground Fog */}
      <rect x={0} y={groundY - 90} width={width} height={90} fill={`url(#fog-${idPrefix})`} />

      {/* Ground Deck & Wet Specular Pool */}
      <rect x={0} y={groundY} width={width} height={height - groundY} fill={p.groundFill} />
      <rect x={0} y={groundY} width={width} height={8} fill={p.groundCurb} />
      <ellipse cx={cx} cy={groundY + 26} rx={width * 0.26} ry={16} fill={`url(#pool-${idPrefix})`} />
    </>
  );
};

export interface CinematicAtmosphereOverlayProps {
  idPrefix: string;
  width?: number;
  height?: number;
  mood: LightingMood;
  frame: number;
  rain?: boolean;
  rainDirection?: 1 | -1;
  particles?: 'none' | 'ash' | 'embers' | 'gold-motes';
  flashIntensity?: number;
  flashColor?: string;
  rewindIntensity?: number;
}

export const CinematicAtmosphereOverlay: React.FC<CinematicAtmosphereOverlayProps> = ({
  idPrefix,
  width = 600,
  height = 760,
  mood,
  frame,
  rain = false,
  rainDirection = 1,
  particles = 'none',
  flashIntensity = 0,
  flashColor = '#ffffff',
  rewindIntensity = 0,
}) => {
  const p = LIGHTING_PRESETS[mood];

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`vig-${idPrefix}`} cx="50%" cy="48%" r="65%">
          <stop offset="55%" stopColor={p.vignetteColor} stopOpacity={0} />
          <stop offset="100%" stopColor={p.vignetteColor} stopOpacity={0.72} />
        </radialGradient>
      </defs>

      {/* Deterministic Rain Streaks */}
      {rain && (
        <g opacity={0.48}>
          {Array.from({ length: 42 }).map((_, i) => {
            const xBase = (((i * 263 + 89) % 997) / 997) * width;
            const ySeed = (((i * 499 + 137) % 991) / 991) * height;
            const speed = 26 + (i % 5) * 7;
            const rawY = (ySeed + frame * speed * rainDirection) % height;
            const y = rawY < 0 ? rawY + height : rawY;
            const len = 28 + (i % 4) * 10;
            const dx = -5;
            const dy = rainDirection === 1 ? len : -len;
            return (
              <line
                key={i}
                x1={xBase}
                y1={y}
                x2={xBase + dx}
                y2={y + dy}
                stroke={p.rimLightColor}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      )}

      {/* Subtle Edge Particles */}
      {particles !== 'none' && (
        <g opacity={0.75}>
          {Array.from({ length: 14 }).map((_, i) => {
            const side = i % 2 === 0 ? 0.12 : 0.88;
            const px = (side * width + Math.sin(frame * 0.08 + i) * 32);
            const py = ((i * 67 - frame * 3.5) % height + height) % height;
            const color =
              particles === 'embers'
                ? '#f97316'
                : particles === 'gold-motes'
                  ? '#fde047'
                  : '#94a3b8';
            return <circle key={i} cx={px} cy={py} r={2.2 + (i % 3)} fill={color} />;
          })}
        </g>
      )}

      {/* Edge Vignette */}
      <rect x={0} y={0} width={width} height={height} fill={`url(#vig-${idPrefix})`} />

      {/* Chromatic Rewind Scanlines */}
      {rewindIntensity > 0 && (
        <g opacity={Math.min(1, rewindIntensity)}>
          {Array.from({ length: 6 }).map((_, i) => {
            const sy = ((i * 131 + frame * 29) % height);
            return (
              <rect
                key={i}
                x={0}
                y={sy}
                width={width}
                height={4 + (i % 3) * 3}
                fill={i % 2 === 0 ? '#22d3ee' : '#f0abfc'}
                opacity={0.35}
              />
            );
          })}
        </g>
      )}

      {/* Sakuga Impact Flash */}
      {flashIntensity > 0 && (
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill={flashColor}
          opacity={Math.min(1, flashIntensity)}
        />
      )}
    </g>
  );
};
