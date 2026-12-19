import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import { RelicWorld3D } from './RelicWorld3D';
import type { RelicEscape3DProps } from './schema';

/**
 * RelicEscape3D — Action-First Zero-Dialogue 3D Hybrid Pilot
 * 1080×1920 @ 30fps | 480 frames (16.0s) | 9 dynamic shots | 0 VO | 0 subtitles
 */
export const RelicEscape3D: React.FC<RelicEscape3DProps> = ({
  musicVolume = 0.32,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#1c1124' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 54, near: 0.1, far: 100 }}
      >
        <RelicWorld3D />
      </ThreeCanvas>

      {/* Ducked Phonk Percussion Bed */}
      <Audio
        src={staticFile('episodes/crimson-scarf-duel/music_phonk.mp3')}
        volume={musicVolume}
      />

      {/* Precision Frame-Synced CC0 SFX (Zero VO, Pure Sound Design) */}
      <Sequence from={60} durationInFrames={35}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_blade_draw.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={98} durationInFrames={45}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_reality_split.mp3')} volume={0.65} />
      </Sequence>
      <Sequence from={125} durationInFrames={40}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_whoosh.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={198} durationInFrames={40}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_whoosh.mp3')} volume={0.55} />
      </Sequence>
      <Sequence from={285} durationInFrames={35}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_clash_1.mp3')} volume={0.6} />
      </Sequence>
      <Sequence from={315} durationInFrames={55}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_impact_boom.mp3')} volume={0.8} />
      </Sequence>
      <Sequence from={318} durationInFrames={50}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_shockwave.mp3')} volume={0.6} />
      </Sequence>
      <Sequence from={440} durationInFrames={40}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_whoosh.mp3')} volume={0.7} />
      </Sequence>
    </AbsoluteFill>
  );
};
