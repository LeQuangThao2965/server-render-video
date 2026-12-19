import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';

export interface ArenaBackgroundProps {
  heroX: number;
  rivalX: number;
  floorY?: number;
  shockwaveProgress?: number;
  clashFrames?: number[];
}

export const ArenaBackground: React.FC<ArenaBackgroundProps> = ({
  heroX,
  rivalX,
  floorY = 1525,
  shockwaveProgress = 0,
  clashFrames = [78, 100, 180, 268, 330],
}) => {
  const frame = useCurrentFrame();

  // Check if a clash spark burst is active
  const activeClash = clashFrames.find((cf) => frame >= cf && frame <= cf + 10);
  const clashAge = activeClash !== undefined ? frame - activeClash : -1;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #07080f 0%, #160c18 48%, #0a0c14 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Crimson Moon */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 220,
          width: 460,
          height: 460,
          transform: 'translateX(-50%)',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 35%, #ff6b81 0%, #c9184a 52%, #590d22 100%)',
          boxShadow: '0 0 120px rgba(255, 45, 85, 0.48)',
          opacity: 0.92,
        }}
      />

      {/* Parallax Cyber-Ink Skyline */}
      <svg
        width={1080}
        height={600}
        viewBox="0 0 1080 600"
        style={{ position: 'absolute', left: 0, top: floorY - 460, opacity: 0.88 }}
      >
        <path
          d="M 0 600 L 0 320 L 90 320 L 90 220 L 180 220 L 180 360 L 260 360 L 260 180 L 360 180 L 360 300 L 470 300 L 470 240 L 580 240 L 580 350 L 690 350 L 690 160 L 810 160 L 810 290 L 930 290 L 930 210 L 1080 210 L 1080 600 Z"
          fill="#0b0d16"
        />
      </svg>

      {/* Deterministic Angled Rain Streaks */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.36 }}>
        {Array.from({ length: 46 }).map((_, i) => {
          const x = random(`rain-x-${i}`) * 1080;
          const speed = 30 + random(`rain-s-${i}`) * 24;
          const y = (random(`rain-y-${i}`) * 1920 + frame * speed) % 1920;
          return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 48} stroke="#a8dadc" strokeWidth={1.6} />;
        })}
      </svg>

      {/* Rooftop Deck */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: floorY,
          bottom: 0,
          background: 'linear-gradient(180deg, #121521 0%, #07080d 100%)',
          borderTop: '3px solid rgba(255, 45, 85, 0.5)',
        }}
      />

      {/* Expanding Rain Puddle Ripples */}
      {[0, 1, 2].map((rIdx) => {
        const p = ((frame + rIdx * 16) % 48) / 48;
        const rx = 220 + rIdx * 310;
        const ry = floorY + 45 + (rIdx % 2) * 35;
        return (
          <div
            key={rIdx}
            style={{
              position: 'absolute',
              left: rx,
              top: ry,
              width: 24 + p * 95,
              height: 8 + p * 22,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              border: `1.5px solid rgba(168, 218, 220, ${(1 - p) * 0.45})`,
            }}
          />
        );
      })}

      {/* Grounded Contact Shadows */}
      <div
        style={{
          position: 'absolute',
          left: heroX - 85,
          top: floorY + 8,
          width: 170,
          height: 22,
          borderRadius: '50%',
          background: 'rgba(0,0,0,0.75)',
          boxShadow: '0 0 24px rgba(255,45,85,0.35)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: rivalX - 85,
          top: floorY + 8,
          width: 170,
          height: 22,
          borderRadius: '50%',
          background: 'rgba(0,0,0,0.75)',
          boxShadow: '0 0 24px rgba(0,229,255,0.35)',
        }}
      />

      {/* Clash Spark Bursts */}
      {clashAge >= 0 && (
        <svg
          width={1080}
          height={1920}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2 + random(`sp-a-${i}`) * 0.4;
            const dist = 20 + clashAge * (24 + random(`sp-d-${i}`) * 18);
            const cx = (heroX + rivalX) / 2 + Math.cos(ang) * dist;
            const cy = floorY - 190 + Math.sin(ang) * dist;
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={cx + Math.cos(ang) * 28}
                y2={cy + Math.sin(ang) * 28}
                stroke={i % 2 === 0 ? '#ffd54f' : '#ffffff'}
                strokeWidth={3}
                opacity={1 - clashAge / 10}
              />
            );
          })}
        </svg>
      )}

      {/* Beat-Drop Shockwave Ring */}
      {shockwaveProgress > 0 && shockwaveProgress < 1 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: floorY - 170,
            width: 120 + shockwaveProgress * 920,
            height: 120 + shockwaveProgress * 920,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `${Math.max(2, 14 * (1 - shockwaveProgress))}px solid rgba(255, 255, 255, ${1 - shockwaveProgress})`,
            boxShadow: '0 0 40px rgba(255, 45, 85, 0.7)',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
