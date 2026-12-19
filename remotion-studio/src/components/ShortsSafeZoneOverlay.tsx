import React from 'react';
import { AbsoluteFill } from 'remotion';

export interface ShortsSafeZoneOverlayProps {
  visible?: boolean;
}

/**
 * YouTube Shorts 1080x1920 Safe Zone guide:
 * - Top 288px: status bar / channel header
 * - Bottom 480px: title, audio, subscribe, description
 * - Right 180px (middle-bottom): like/dislike/comment/share/remix buttons
 */
export const ShortsSafeZoneOverlay: React.FC<ShortsSafeZoneOverlayProps> = ({
  visible = false,
}) => {
  if (!visible) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 999 }}>
      {/* Top unsafe zone */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 288,
          backgroundColor: 'rgba(255, 0, 80, 0.18)',
          borderBottom: '2px dashed rgba(255, 80, 120, 0.85)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 10,
          color: '#ff99b3',
          fontSize: 22,
          fontWeight: 700,
          fontFamily: 'sans-serif',
        }}
      >
        TOP UNSAFE ZONE (288px)
      </div>

      {/* Bottom unsafe zone */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 480,
          backgroundColor: 'rgba(255, 0, 80, 0.18)',
          borderTop: '2px dashed rgba(255, 80, 120, 0.85)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: 12,
          color: '#ff99b3',
          fontSize: 22,
          fontWeight: 700,
          fontFamily: 'sans-serif',
        }}
      >
        BOTTOM UNSAFE ZONE (480px - Captions/UI)
      </div>

      {/* Right action rail */}
      <div
        style={{
          position: 'absolute',
          top: 720,
          bottom: 480,
          right: 0,
          width: 180,
          backgroundColor: 'rgba(255, 165, 0, 0.18)',
          borderLeft: '2px dashed rgba(255, 180, 50, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          writingMode: 'vertical-rl',
          color: '#ffd280',
          fontSize: 20,
          fontWeight: 700,
          fontFamily: 'sans-serif',
        }}
      >
        ACTION BUTTONS (180px)
      </div>
    </AbsoluteFill>
  );
};
