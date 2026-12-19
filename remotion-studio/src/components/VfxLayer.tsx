import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { isOnDrop, nearestDrop } from '../lib/timing';

export interface VfxLayerProps {
  intensity?: number;
  drops?: number[];
  theme?: 'phonk' | 'lofi' | 'cyber';
  particleCount?: number;
}

export const VfxLayer: React.FC<VfxLayerProps> = ({
  intensity = 0.8,
  drops = [],
  theme = 'phonk',
  particleCount = 24,
}) => {
  const frame = useCurrentFrame();
  const onDrop = isOnDrop(frame, drops, 6);
  const nearest = nearestDrop(frame, drops);
  const flashOpacity =
    nearest && nearest.distance >= 0 && nearest.distance <= 5
      ? (1 - nearest.distance / 5) * 0.55 * intensity
      : 0;

  const speedlineCount = 18;
  const accentColor =
    theme === 'cyber'
      ? 'rgba(0, 245, 255, 0.35)'
      : theme === 'lofi'
        ? 'rgba(255, 210, 150, 0.25)'
        : 'rgba(255, 45, 85, 0.35)';

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Radial speedlines (stronger on drops) */}
      {(onDrop || theme === 'phonk') && (
        <AbsoluteFill
          style={{
            opacity: (onDrop ? 0.85 : 0.25) * intensity,
          }}
        >
          {Array.from({ length: speedlineCount }).map((_, i) => {
            const angle = (i / speedlineCount) * 360 + (frame % 4) * 2;
            const len = 320 + random(`sl-${i}-${Math.floor(frame / 2)}`) * 280;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: len,
                  height: 3,
                  background: `linear-gradient(90deg, transparent, ${accentColor})`,
                  transformOrigin: '0 50%',
                  transform: `rotate(${angle}deg) translateX(260px)`,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* RGB split overlay on drops */}
      {onDrop && intensity > 0.1 && (
        <AbsoluteFill
          style={{
            mixBlendMode: 'screen',
            boxShadow: `inset ${6 * intensity}px 0 0 rgba(255,0,80,0.45), inset -${6 * intensity}px 0 0 rgba(0,240,255,0.45)`,
          }}
        />
      )}

      {/* Deterministic floating particles */}
      <AbsoluteFill style={{ opacity: 0.7 * intensity }}>
        {Array.from({ length: particleCount }).map((_, i) => {
          const baseX = random(`px-${i}`) * 1080;
          const speed = 1.5 + random(`ps-${i}`) * 4;
          const y = ((random(`py-${i}`) * 1920 - frame * speed) % 1920 + 1920) % 1920;
          const size = 4 + random(`psz-${i}`) * 8;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: baseX,
                top: y,
                width: size,
                height: size,
                borderRadius: '50%',
                backgroundColor:
                  theme === 'cyber'
                    ? '#00f5ff'
                    : theme === 'lofi'
                      ? '#ffd7a8'
                      : '#ff2d55',
                opacity: 0.55,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Lo-Fi grain / scanlines */}
      {theme === 'lofi' && (
        <AbsoluteFill
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)',
            opacity: 0.6 * intensity,
          }}
        />
      )}

      {/* Impact flash */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashOpacity,
          }}
        />
      )}

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at center, transparent 52%, rgba(0,0,0,0.68) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
