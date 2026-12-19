import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export interface ImpactFrameOverlayProps {
  impactFrames: number[];
}

/**
 * Authentic 2-3 frame black-and-white sakuga impact flash on heavy collisions.
 */
export const ImpactFrameOverlay: React.FC<ImpactFrameOverlayProps> = ({ impactFrames }) => {
  const frame = useCurrentFrame();
  const active = impactFrames.includes(frame);
  if (!active) return null;

  const invert = frame % 2 === 0;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: invert ? '#ffffff' : '#000000',
        mixBlendMode: 'difference',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    />
  );
};
