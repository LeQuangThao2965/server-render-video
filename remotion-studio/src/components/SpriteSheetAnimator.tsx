import React from 'react';
import { Img, useCurrentFrame } from 'remotion';

export interface SpriteSheetAnimatorProps {
  src: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  totalFrames: number;
  fps?: number;
  loop?: boolean;
  scale?: number;
  flipX?: boolean;
  style?: React.CSSProperties;
}

export const SpriteSheetAnimator: React.FC<SpriteSheetAnimatorProps> = ({
  src,
  frameWidth,
  frameHeight,
  columns,
  totalFrames,
  fps = 12,
  loop = true,
  scale = 1,
  flipX = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const studioFps = 30;
  const rawIndex = Math.floor((frame * fps) / studioFps);
  const spriteIndex = loop
    ? rawIndex % Math.max(1, totalFrames)
    : Math.min(rawIndex, Math.max(0, totalFrames - 1));

  const col = spriteIndex % Math.max(1, columns);
  const row = Math.floor(spriteIndex / Math.max(1, columns));

  return (
    <div
      style={{
        width: frameWidth,
        height: frameHeight,
        overflow: 'hidden',
        position: 'relative',
        transform: `scale(${flipX ? -scale : scale}, ${scale})`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      <Img
        src={src}
        style={{
          position: 'absolute',
          left: -col * frameWidth,
          top: -row * frameHeight,
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};
