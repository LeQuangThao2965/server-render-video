import React from 'react';
import { AbsoluteFill } from 'remotion';

export interface RealityFractureOverlayProps {
  frame: number;
  fractureProgress?: number;
  mergeProgress?: number;
  timecodeSeconds?: number;
  keepCenterClear?: boolean;
}

export const RealityFractureOverlay: React.FC<RealityFractureOverlayProps> = ({
  frame,
  fractureProgress = 0,
  mergeProgress = 0,
  timecodeSeconds = 36,
  keepCenterClear = false,
}) => {
  const showFracture = fractureProgress > 0 && fractureProgress < 1;
  const showMerge = mergeProgress > 0 && mergeProgress < 1;
  if (!showFracture && !showMerge) return null;

  const flashAlpha = showMerge
    ? mergeProgress >= 0.82 && mergeProgress <= 0.96
      ? Math.sin(((mergeProgress - 0.82) / 0.14) * Math.PI) * 0.92
      : 0
    : 0;

  const displaySec = Math.max(
    0,
    Math.round(timecodeSeconds * (1 - Math.min(1, mergeProgress / 0.88)))
  );
  const secStr = String(displaySec).padStart(2, '0');

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        {/* 4-Way Reality Fracture Shatter (Act 1 -> Act 2) */}
        {showFracture && (
          <g>
            {[
              keepCenterClear
                ? 'M540 960L260 835L289 774L146 552L204 445L65 241L0 40'
                : 'M 540 960 L 420 820 L 460 740 L 290 540 L 320 460 L 130 220 L 0 40',
              'M 540 960 L 660 810 L 630 720 L 810 510 L 780 420 L 960 210 L 1080 60',
              'M 540 960 L 400 1110 L 440 1200 L 260 1420 L 300 1510 L 120 1750 L 0 1890',
              keepCenterClear
                ? 'M540 960L750 1055L712 1164L954 1384L893 1482L985 1682L1080 1880'
                : 'M 540 960 L 680 1120 L 640 1210 L 830 1440 L 790 1530 L 970 1760 L 1080 1880',
            ].map((d, i) => (
              <g key={i} opacity={Math.sin(fractureProgress * Math.PI)}>
                <path
                  d={d}
                  fill="none"
                  stroke={i % 2 === 0 ? '#ff1e42' : '#22d3ee'}
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.55}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {[
              [keepCenterClear ? 225 : 390, 760], [690, 740], [360, 1180], [720, 1190],
              [220, 480], [860, 460], [210, 1490], [870, 1510],
            ].map(([sx, sy], i) => {
              const drift = fractureProgress * 45;
              const dx = sx < 540 ? -drift : drift;
              const dy = sy < 960 ? -drift : drift;
              return (
                <polygon
                  key={i}
                  points={`${sx + dx},${sy + dy - 16} ${sx + dx + 14},${sy + dy + 10} ${sx + dx - 12},${sy + dy + 14}`}
                  fill={i % 2 === 0 ? '#ffffff' : '#7dd3fc'}
                  opacity={Math.sin(fractureProgress * Math.PI) * 0.85}
                />
              );
            })}
            <circle
              cx={540}
              cy={960}
              r={40 + fractureProgress * 280}
              fill="none"
              stroke="#fde047"
              strokeWidth={6}
              opacity={Math.max(0, 1 - fractureProgress)}
            />
          </g>
        )}

        {/* 4-to-1 Rewind-Loop Merge (Act 3 -> Frame 0) */}
        {showMerge && (
          <g>
            {/* Giant Golden-Violet Shadow-Clock Halo erupting from Panel 4 -> Center */}
            {mergeProgress < 0.88 && (() => {
              const tCenter = Math.min(1, mergeProgress / 0.45);
              const cx = 718 + (540 - 718) * tCenter;
              const cy = 1210 + (960 - 1210) * tCenter;
              const scale = 0.6 + mergeProgress * 2.1;
              const alpha = mergeProgress < 0.72 ? 0.92 : Math.max(0, (0.88 - mergeProgress) / 0.16);
              return (
                <g transform={`translate(${cx}, ${cy}) scale(${scale})`} opacity={alpha}>
                  <circle
                    cx={0}
                    cy={0}
                    r={180}
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth={10}
                    strokeDasharray="36 14 14 10"
                    transform={`rotate(${-frame * 5})`}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={138}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth={6}
                    transform={`rotate(${frame * 3})`}
                  />
                  {Array.from({ length: 12 }).map((_, i) => {
                    const ang = (i * Math.PI) / 6;
                    return (
                      <line
                        key={i}
                        x1={Math.cos(ang) * 145}
                        y1={Math.sin(ang) * 145}
                        x2={Math.cos(ang) * 174}
                        y2={Math.sin(ang) * 174}
                        stroke="#fde047"
                        strokeWidth={5}
                      />
                    );
                  })}
                  <line
                    x1={0}
                    y1={0}
                    x2={Math.cos(-frame * 0.25) * 115}
                    y2={Math.sin(-frame * 0.25) * 115}
                    stroke="#ffffff"
                    strokeWidth={7}
                    strokeLinecap="round"
                  />
                  <line
                    x1={0}
                    y1={0}
                    x2={Math.cos(-frame * 0.08) * 78}
                    y2={Math.sin(-frame * 0.08) * 78}
                    stroke="#fde047"
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                </g>
              );
            })()}

            {/* Chromatic Rewind Scanlines */}
            {mergeProgress < 0.9 &&
              Array.from({ length: 8 }).map((_, i) => {
                const sy = ((i * 239 + frame * 43) % 1920);
                return (
                  <rect
                    key={i}
                    x={0}
                    y={sy}
                    width={1080}
                    height={6 + (i % 3) * 4}
                    fill={i % 2 === 0 ? '#22d3ee' : '#f0abfc'}
                    opacity={0.28}
                  />
                );
              })}

            {/* Top-Center Rewind Chronometer Badge */}
            {mergeProgress < 0.86 && (
              <g transform="translate(540, 150)">
                <rect
                  x={-340}
                  y={-34}
                  width={680}
                  height={68}
                  rx={16}
                  fill="rgba(5, 8, 20, 0.92)"
                  stroke="#fde047"
                  strokeWidth={4}
                />
                <text
                  x={0}
                  y={10}
                  fill="#fde047"
                  fontSize={28}
                  fontWeight="900"
                  textAnchor="middle"
                  letterSpacing={1.5}
                >
                  {`◄◄ REWINDING TIMELINE  00:${secStr}`}
                </text>
              </g>
            )}
          </g>
        )}

        {/* White-Gold Flash Dissolve */}
        {flashAlpha > 0 && (
          <rect x={0} y={0} width={1080} height={1920} fill="#fef08a" opacity={flashAlpha} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
