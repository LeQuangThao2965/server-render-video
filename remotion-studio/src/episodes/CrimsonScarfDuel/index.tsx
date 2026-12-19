import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { AudioTrackManager } from '../../components/AudioTrackManager';
import { KineticCaptions } from '../../components/KineticCaptions';
import { ShortsSafeZoneOverlay } from '../../components/ShortsSafeZoneOverlay';
import { CRIMSON_CAPTIONS } from './captionsData';
import { Scene25D } from './sakuga25d/Scene25D';
import type { CrimsonScarfDuelProps } from './schema';

export const CrimsonScarfDuel: React.FC<CrimsonScarfDuelProps> = ({
  showSafeZone,
  showRigJoints,
  vfxIntensity,
  musicVolume,
  sfxVolume,
  captionStyle,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#05010d' }}>
      <Scene25D showRigJoints={showRigJoints} vfxIntensity={vfxIntensity} />
      <KineticCaptions words={CRIMSON_CAPTIONS} styleVariant={captionStyle} />
      <ShortsSafeZoneOverlay visible={showSafeZone} />

      <AudioTrackManager
        musicSrc={staticFile('episodes/crimson-scarf-duel/music_phonk.mp3')}
        voiceoverSrc={staticFile('episodes/crimson-scarf-duel/voiceover.mp3')}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        voiceoverActiveRanges={[[3, 165]]}
        sfxCues={[
          { src: staticFile('episodes/crimson-scarf-duel/sfx_clash_1.mp3'), startFrame: 24, volume: 0.95 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_clash_2.mp3'), startFrame: 68, volume: 0.95 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_blade_draw.mp3'), startFrame: 95, volume: 1.0 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_whoosh.mp3'), startFrame: 130, volume: 0.9 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_clash_1.mp3'), startFrame: 158, volume: 0.95 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_clash_2.mp3'), startFrame: 278, volume: 1.0 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_charge_riser.mp3'), startFrame: 295, volume: 0.9 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_reality_split.mp3'), startFrame: 326, volume: 1.0 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_wormhole_hum.mp3'), startFrame: 332, volume: 0.85 },
          { src: staticFile('episodes/crimson-scarf-duel/sfx_shockwave.mp3'), startFrame: 355, volume: 1.0 },
        ]}
      />
    </AbsoluteFill>
  );
};
