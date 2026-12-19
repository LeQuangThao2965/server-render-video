import React from 'react';
import { Audio, Sequence } from 'remotion';

export interface SfxCue {
  src: string;
  startFrame: number;
  volume?: number;
}

export interface AudioTrackManagerProps {
  musicSrc?: string;
  voiceoverSrc?: string;
  sfxCues?: SfxCue[];
  musicVolume?: number;
  sfxVolume?: number;
  voiceoverActiveRanges?: Array<[number, number]>;
}

/**
 * Manages music (with voiceover ducking), voiceover, and SFX cues.
 * Gracefully skips tracks whose src is empty/undefined so missing audio files
 * never crash Studio preview or headless renders.
 */
export const AudioTrackManager: React.FC<AudioTrackManagerProps> = ({
  musicSrc,
  voiceoverSrc,
  sfxCues = [],
  musicVolume = 0.65,
  sfxVolume = 0.85,
  voiceoverActiveRanges = [],
}) => {
  const isVoiceoverActive = (frame: number): boolean =>
    voiceoverActiveRanges.some(([start, end]) => frame >= start && frame <= end);

  return (
    <>
      {musicSrc ? (
        <Audio
          src={musicSrc}
          volume={(f) => (isVoiceoverActive(f) ? musicVolume * 0.35 : musicVolume)}
        />
      ) : null}

      {voiceoverSrc ? <Audio src={voiceoverSrc} volume={1} /> : null}

      {sfxCues.map((cue, idx) =>
        cue.src ? (
          <Sequence key={`${cue.src}-${idx}`} from={cue.startFrame}>
            <Audio src={cue.src} volume={(cue.volume ?? 1) * sfxVolume} />
          </Sequence>
        ) : null
      )}
    </>
  );
};
