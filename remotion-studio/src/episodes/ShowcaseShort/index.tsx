import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { AudioTrackManager } from '../../components/AudioTrackManager';
import { CaptionWord, KineticCaptions } from '../../components/KineticCaptions';
import { SceneCamera } from '../../components/SceneCamera';
import { ShortsSafeZoneOverlay } from '../../components/ShortsSafeZoneOverlay';
import { VfxLayer } from '../../components/VfxLayer';
import { beatPulse, isOnDrop, sec } from '../../lib/timing';
import { ShowcaseShortProps } from './schema';

const THEME_PALETTES = {
  phonk: {
    bg: 'linear-gradient(180deg, #0d0214 0%, #2a0628 50%, #09010d 100%)',
    accent: '#ff2d55',
    secondary: '#ffea00',
    label: 'PHONK EDITION',
  },
  lofi: {
    bg: 'linear-gradient(180deg, #1b1826 0%, #3a2d42 50%, #16141f 100%)',
    accent: '#ffd7a8',
    secondary: '#a8dadc',
    label: 'LO-FI CHILL',
  },
  cyber: {
    bg: 'linear-gradient(180deg, #020b16 0%, #06283d 50%, #01060d 100%)',
    accent: '#00f5ff',
    secondary: '#ff00e5',
    label: 'CYBERPUNK 2099',
  },
} as const;

const DEMO_CAPTIONS: CaptionWord[] = [
  { text: 'BUILD', startFrame: sec(0.3), endFrame: sec(1.6), highlight: true },
  { text: 'VIRAL', startFrame: sec(0.7), endFrame: sec(1.6) },
  { text: 'SHORTS', startFrame: sec(1.1), endFrame: sec(2.2), highlight: true },
  { text: 'AT', startFrame: sec(2.3), endFrame: sec(3.4) },
  { text: '30 FPS', startFrame: sec(2.6), endFrame: sec(3.8), highlight: true },
  { text: 'BEAT-SYNCED', startFrame: sec(4.2), endFrame: sec(6.0), highlight: true },
  { text: 'CAMERA', startFrame: sec(4.8), endFrame: sec(6.0) },
  { text: 'DROP', startFrame: sec(7.3), endFrame: sec(9.2), highlight: true },
  { text: 'IMPACT', startFrame: sec(7.7), endFrame: sec(9.2) },
  { text: 'READY', startFrame: sec(9.8), endFrame: sec(11.8), highlight: true },
];

export const ShowcaseShort: React.FC<ShowcaseShortProps> = ({
  theme,
  showSafeZone,
  vfxIntensity,
  captionStyle,
  musicVolume,
  sfxVolume,
  beatDrops,
}) => {
  const frame = useCurrentFrame();
  const palette = THEME_PALETTES[theme];
  const pulse = beatPulse(frame, 130);
  const onDrop = isOnDrop(frame, beatDrops, 8);
  const ringScale = 1 + pulse * 0.14 + (onDrop ? 0.12 : 0);
  const titleOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: palette.bg }}>
      <AudioTrackManager
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        voiceoverActiveRanges={[[sec(0.3), sec(11.5)]]}
      />

      <SceneCamera
        bpm={130}
        drops={beatDrops}
        beatPunchStrength={0.035}
        trauma={onDrop ? 0.55 : 0.05}
        hitstopFrames={3}
      >
        {/* Centerpiece animated badge */}
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: titleOpacity,
          }}
        >
          <div
            style={{
              width: 440,
              height: 440,
              borderRadius: '50%',
              border: `8px solid ${palette.accent}`,
              boxShadow: `0 0 ${40 + pulse * 40}px ${palette.accent}`,
              transform: `scale(${ringScale})`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(0,0,0,0.45)',
            }}
          >
            <div
              style={{
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontSize: 56,
                color: '#ffffff',
                letterSpacing: 3,
              }}
            >
              SHORTS FORGE
            </div>
            <div
              style={{
                fontFamily: 'sans-serif',
                fontSize: 26,
                fontWeight: 800,
                color: palette.secondary,
                marginTop: 12,
                letterSpacing: 4,
              }}
            >
              {palette.label}
            </div>
          </div>
        </AbsoluteFill>

        <VfxLayer
          intensity={vfxIntensity}
          drops={beatDrops}
          theme={theme}
          particleCount={24}
        />
      </SceneCamera>

      <KineticCaptions words={DEMO_CAPTIONS} styleVariant={captionStyle} />
      <ShortsSafeZoneOverlay visible={showSafeZone} />
    </AbsoluteFill>
  );
};
