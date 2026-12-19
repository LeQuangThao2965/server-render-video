import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { GAUNTLET_SAFE_ZONE, QuadGauntletStage } from '../../lib/gauntlet/QuadGauntletStage';
import type { PanelConfig } from '../../lib/gauntlet/types';
import { ButtonStage3D } from './ButtonStage3D';
import type { ButtonFourPathsProps } from './schema';

const CAPTION_SCRIPT =
  "There's a red button in the middle of nowhere. Press it once for a million bucks, but four versions of Rick make four very different choices. Green Rick never touches it — he charges tourists fifty bucks just to look. Gold Rick smashes it fifty times until a vault of cash crushes him flat. Blue Rick drops a rock on it, takes a nap, and wins by accident. And Purple Rick brings a buzzsaw to steal the power inside — tearing reality wide open. One button. Four choices. Which Rick are you?";

function buildTwoWordChunks(text: string, totalFrames: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: { text: string; start: number; end: number }[] = [];
  for (let i = 0; i < words.length; i += 2) {
    chunks.push({
      text: words.slice(i, i + 2).join(' '),
      start: 0,
      end: 0,
    });
  }
  const per = totalFrames / Math.max(1, chunks.length);
  return chunks.map((c, idx) => ({
    text: c.text,
    start: Math.round(idx * per),
    end: Math.round((idx + 1) * per),
  }));
}

const PANELS: [PanelConfig, PanelConfig, PanelConfig, PanelConfig] = [
  {
    id: 'safe',
    label: 'SAFE',
    accentColor: '#22c55e',
    outcome: 'pass',
    stampText: 'RICH & ALIVE',
    stampFrame: 695,
  },
  {
    id: 'greedy',
    label: 'GREED',
    accentColor: '#f59e0b',
    outcome: 'fail',
    stampText: 'CRUSHED!',
    stampFrame: 705,
  },
  {
    id: 'lazy',
    label: 'LAZY',
    accentColor: '#38bdf8',
    outcome: 'pass',
    stampText: 'ACCIDENTAL WIN',
    stampFrame: 715,
  },
  {
    id: 'chaos',
    label: 'CHAOS',
    accentColor: '#a855f7',
    outcome: 'twist',
    stampText: 'BROKE REALITY',
    stampFrame: 725,
  },
];

export const ButtonFourPaths: React.FC<ButtonFourPathsProps> = ({
  layout = 'grid-2x2',
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const chunks = useMemo(() => buildTwoWordChunks(CAPTION_SCRIPT, 775), []);
  const activeCaption = chunks.find((c) => frame >= c.start && frame < c.end);

  const panelW = layout === 'rows-4' ? GAUNTLET_SAFE_ZONE.rowW : GAUNTLET_SAFE_ZONE.gridW;
  const panelH = layout === 'rows-4' ? GAUNTLET_SAFE_ZONE.rowH : GAUNTLET_SAFE_ZONE.gridH;

  const act1 = frame < 130 ? (
    <AbsoluteFill style={{ backgroundColor: '#2563eb' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 52, near: 0.1, far: 80 }}
      >
        <ButtonStage3D mode="hook" />
      </ThreeCanvas>
    </AbsoluteFill>
  ) : null;

  const renderPanel = (mode: 'safe' | 'greedy' | 'lazy' | 'chaos') => (
    <ThreeCanvas
      width={panelW}
      height={panelH}
      shadows
      camera={{ fov: 50, near: 0.1, far: 80 }}
    >
      <ButtonStage3D mode={mode} />
    </ThreeCanvas>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#060913' }}>
      <QuadGauntletStage
        layout={layout}
        powerTitle="ONE RED BUTTON"
        questionSubtitle="4 CHOICES • 4 ENDINGS"
        footerHook="WHICH RICK ARE YOU?"
        panels={PANELS}
        act1FullScreen={act1}
        splitStartFrame={105}
        splitDuration={22}
        totalDurationSeconds={28}
      >
        {frame >= 105 ? renderPanel('safe') : null}
        {frame >= 105 ? renderPanel('greedy') : null}
        {frame >= 105 ? renderPanel('lazy') : null}
        {frame >= 105 ? renderPanel('chaos') : null}
      </QuadGauntletStage>

      {/* Authentic Rick's Clips 1-2 Word Bold White Black-Outlined Caption */}
      {showCaptions && activeCaption && (
        <div
          style={{
            position: 'absolute',
            left: 28,
            width: 920,
            top: frame < 105 ? '56%' : 1605,
            textAlign: 'center',
            pointerEvents: 'none',
            zIndex: 50,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: frame < 105 ? 64 : 44,
              fontWeight: 900,
              color: '#ffffff',
              WebkitTextStroke: frame < 105 ? '4px #050814' : '3px #050814',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 18px rgba(0,0,0,0.9)',
              letterSpacing: 0.5,
            }}
          >
            {activeCaption.text}
          </span>
        </div>
      )}

      {/* Voiceover + Synced CC0 SFX */}
      <Audio src={staticFile('episodes/button-four-paths/voiceover.mp3')} volume={1} />
      <Sequence from={12} durationInFrames={45}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_whoosh.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={105} durationInFrames={60}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_reality_split.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={628} durationInFrames={60}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_impact_boom.mp3')} volume={0.55} />
      </Sequence>
      <Sequence from={695} durationInFrames={60}>
        <Audio src={staticFile('episodes/crimson-scarf-duel/sfx_shockwave.mp3')} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
