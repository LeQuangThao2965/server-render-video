import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { beatPulse } from '../../lib/timing';

export interface RealitySplitVfxProps {
  children: React.ReactNode;
  splitStartFrame?: number;
  splitEndFrame?: number;
  chargeStartFrame?: number;
  intensity?: number;
}

/**
 * Splits the entire rendered stage into TWO literal diagonal halves along a jagged
 * reality fracture, revealing a swirling cosmic Wormhole / Singularity dimension behind,
 * complete with SVG feTurbulence spacetime warp, dimensional lightning, and glass shards.
 */
export const RealitySplitVfx: React.FC<RealitySplitVfxProps> = ({
  children,
  splitStartFrame = 180,
  splitEndFrame = 400,
  chargeStartFrame = 128,
  intensity = 1,
}) => {
  const frame = useCurrentFrame();

  // Gravitational charge buildup (128..179)
  const isCharging = frame >= chargeStartFrame && frame < splitStartFrame;
  const chargeProgress = isCharging
    ? (frame - chargeStartFrame) / Math.max(1, splitStartFrame - chargeStartFrame)
    : 0;

  // Active Reality Split (180..400)
  const isSplit = frame >= splitStartFrame && frame <= splitEndFrame;
  let splitAmount = 0;
  if (isSplit) {
    if (frame < splitStartFrame + 14) {
      splitAmount = interpolate(frame, [splitStartFrame, splitStartFrame + 14], [0.15, 1]);
    } else if (frame > splitEndFrame - 24) {
      splitAmount = interpolate(frame, [splitEndFrame - 24, splitEndFrame], [1, 0]);
    } else {
      splitAmount = 1;
    }
  }

  const pulse = beatPulse(frame, 136);
  const shear = splitAmount * (68 + pulse * 18) * intensity;

  // Jagged diagonal fracture line from top-right (960, 0) to bottom-left (120, 1920)
  const fissurePts = [
    [960, 0],
    [820, 320],
    [740, 580],
    [590, 920],
    [480, 1220],
    [290, 1580],
    [120, 1920],
  ];
  const fissurePath = fissurePts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ');

  if (!isSplit) {
    return (
      <AbsoluteFill>
        {children}
        {isCharging && (
          <AbsoluteFill style={{ pointerEvents: 'none' }}>
            {/* Gravitational Charge Rings */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '56%',
                width: 480 * (1.2 - chargeProgress * 0.7),
                height: 480 * (1.2 - chargeProgress * 0.7),
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: `4px solid rgba(255, 45, 85, ${0.4 + chargeProgress * 0.6})`,
                boxShadow: '0 0 60px rgba(255, 45, 85, 0.75)',
              }}
            />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#04010a', overflow: 'hidden' }}>
      {/* 1. SWIRLING COSMIC WORMHOLE DIMENSION (revealed inside the tear) */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <radialGradient id="wormholeCore" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="22%" stopColor="#1b0036" />
              <stop offset="52%" stopColor="#ff1e56" stopOpacity="0.85" />
              <stop offset="78%" stopColor="#00f5ff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#04010a" stopOpacity="0" />
            </radialGradient>
            <filter id="spacetimeWarp" x="-15%" y="-15%" width="130%" height="130%">
              <feTurbulence
                type="turbulence"
                baseFrequency="0.012 0.025"
                numOctaves={2}
                seed={Math.floor(frame / 2)}
                result="turb"
              />
              <feDisplacementMap in="SourceGraphic" in2="turb" scale={26 * intensity} />
            </filter>
          </defs>

          {/* Deep Void + Event Horizon */}
          <rect width={1080} height={1920} fill="#05010d" />
          <g transform={`translate(540, 960) rotate(${frame * 4.5})`} filter="url(#spacetimeWarp)">
            <circle cx={0} cy={0} r={760} fill="url(#wormholeCore)" />
            {/* Counter-rotating Accretion Spirals */}
            {[0, 1, 2, 3].map((ring) => (
              <ellipse
                key={ring}
                cx={0}
                cy={0}
                rx={160 + ring * 130}
                ry={95 + ring * 78}
                fill="none"
                stroke={ring % 2 === 0 ? '#ff2d55' : '#00f5ff'}
                strokeWidth={5 - ring * 0.8}
                strokeDasharray="90 45"
                opacity={0.75}
                transform={`rotate(${ring * 42 + frame * (ring % 2 === 0 ? 6 : -5)})`}
              />
            ))}
          </g>

          {/* Event Horizon Black Hole Core */}
          <circle cx={540} cy={960} r={72 + pulse * 14} fill="#000000" stroke="#ffffff" strokeWidth={3} />

          {/* Dimensional Lightning Bolts across the tear */}
          {Array.from({ length: 6 }).map((_, i) => {
            const y0 = 280 + i * 240;
            const xMid = 540 + (random(`bolt-x-${i}-${Math.floor(frame / 2)}`) - 0.5) * 260;
            return (
              <path
                key={i}
                d={`M ${540 - 110} ${y0} L ${xMid} ${y0 + 35} L ${540 + 110} ${y0 + 70}`}
                fill="none"
                stroke={i % 2 === 0 ? '#ffffff' : '#00f5ff'}
                strokeWidth={3}
                opacity={0.85}
              />
            );
          })}

          {/* Shattered Reality Glass Shards */}
          {Array.from({ length: 14 }).map((_, i) => {
            const sx = 280 + random(`sh-x-${i}`) * 520 + (random(`sh-vx-${i}`) - 0.5) * (frame - splitStartFrame) * 3;
            const sy = 200 + random(`sh-y-${i}`) * 1500;
            const rot = random(`sh-r-${i}`) * 360 + frame * 5;
            return (
              <polygon
                key={i}
                points="-18,-8 14,-14 22,12 -10,16"
                fill="rgba(255,255,255,0.22)"
                stroke="#ff2d55"
                strokeWidth={1.5}
                transform={`translate(${sx}, ${sy}) rotate(${rot})`}
              />
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* 2. UPPER-LEFT SHEARED STAGE HALF */}
      <AbsoluteFill
        style={{
          clipPath: 'polygon(0% 0%, 89% 0%, 11% 100%, 0% 100%)',
          transform: `translate3d(${-shear}px, ${-shear * 0.55}px, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* 3. LOWER-RIGHT SHEARED STAGE HALF */}
      <AbsoluteFill
        style={{
          clipPath: 'polygon(89% 0%, 100% 0%, 100% 100%, 11% 100%)',
          transform: `translate3d(${shear}px, ${shear * 0.55}px, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* 4. LUMINOUS WHITE-HOT FISSURE EDGES */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform={`translate(${-shear}, ${-shear * 0.55})`}>
          <path d={fissurePath} fill="none" stroke="#ff2d55" strokeWidth={12} opacity={0.7} />
          <path d={fissurePath} fill="none" stroke="#ffffff" strokeWidth={4} />
        </g>
        <g transform={`translate(${shear}, ${shear * 0.55})`}>
          <path d={fissurePath} fill="none" stroke="#00f5ff" strokeWidth={12} opacity={0.7} />
          <path d={fissurePath} fill="none" stroke="#ffffff" strokeWidth={4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
