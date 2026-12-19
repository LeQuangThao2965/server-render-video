import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CaptionWord {
  text: string;
  startFrame: number;
  endFrame: number;
  highlight?: boolean;
}

export interface KineticCaptionsProps {
  words: CaptionWord[];
  styleVariant?: 'bold-pop' | 'neon' | 'minimal';
}

export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  words,
  styleVariant = 'bold-pop',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeWords = words.filter(
    (w) => frame >= w.startFrame && frame <= w.endFrame
  );

  if (activeWords.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 200, // Respect YouTube Shorts right action rail (180px)
        bottom: 510, // Above bottom unsafe zone (480px)
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {activeWords.map((word, idx) => {
        const progress = spring({
          frame: frame - word.startFrame,
          fps,
          config: { damping: 12, stiffness: 220, mass: 0.7 },
        });
        const scale = 0.6 + 0.4 * progress;
        const isHighlight = Boolean(word.highlight);

        const color =
          styleVariant === 'neon'
            ? isHighlight
              ? '#00f5ff'
              : '#ffffff'
            : styleVariant === 'minimal'
              ? '#f5f5f5'
              : isHighlight
                ? '#ffea00'
                : '#ffffff';

        return (
          <span
            key={`${word.text}-${idx}`}
            style={{
              display: 'inline-block',
              transform: `scale(${scale})`,
              fontFamily: 'Impact, "Arial Black", sans-serif',
              fontSize: styleVariant === 'minimal' ? 54 : 68,
              fontWeight: 900,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              color,
              textShadow:
                styleVariant === 'neon'
                  ? '0 0 18px rgba(0,245,255,0.85), 0 4px 0 #000'
                  : '0 6px 0 #000, 0 0 18px rgba(0,0,0,0.85)',
              WebkitTextStroke: styleVariant === 'minimal' ? '0px' : '2px #000',
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};
