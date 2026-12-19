import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { RealityFractureOverlay } from './RealityFractureOverlay';
import type { GauntletLayout, PanelConfig } from './types';

export interface QuadGauntletStageProps {
  layout?: GauntletLayout;
  powerTitle?: string;
  questionSubtitle?: string;
  footerHook?: string;
  panels: [PanelConfig, PanelConfig, PanelConfig, PanelConfig];
  children: [
    React.ReactNode,
    React.ReactNode,
    React.ReactNode,
    React.ReactNode,
  ];
  act1FullScreen?: React.ReactNode;
  splitStartFrame?: number;
  splitDuration?: number;
  mergeStartFrame?: number;
  mergeDuration?: number;
  totalDurationSeconds?: number;
  /** A full-bleed art layer can supply its own title, panel lettering and merge. */
  artwork?: {
    takeover?: boolean;
    surround: React.ReactNode;
    panelRect?: (index: number) => {left:number; top:number; width:number; height:number};
    rewind: (progress: number, seconds: number) => React.ReactNode;
  };
}

export const GAUNTLET_SAFE_ZONE = {
  panelsX: 28,
  panelsY: 305,
  gap: 16,
  gridW: 452,
  gridH: 592,
  rowW: 920,
  rowH: 288,
  footerY: 1530,
  footerH: 56,
} as const;

export const QuadGauntletStage: React.FC<QuadGauntletStageProps> = ({
  layout = 'grid-2x2',
  powerTitle,
  questionSubtitle,
  footerHook,
  panels,
  children,
  act1FullScreen,
  splitStartFrame,
  splitDuration = 25,
  mergeStartFrame,
  mergeDuration = 60,
  totalDurationSeconds = 36,
  artwork,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hasAct1 = Boolean(act1FullScreen && splitStartFrame !== undefined);
  const inPreSplit = hasAct1 && frame < (splitStartFrame ?? 0);
  const inSplit =
    hasAct1 &&
    frame >= (splitStartFrame ?? 0) &&
    frame < (splitStartFrame ?? 0) + splitDuration;
  const fractureProgress = inSplit
    ? (frame - (splitStartFrame ?? 0)) / Math.max(1, splitDuration)
    : 0;

  const hasMerge = Boolean(act1FullScreen && mergeStartFrame !== undefined);
  const inMerge = hasMerge && frame >= (mergeStartFrame ?? 0);
  const mergeProgress = inMerge
    ? Math.min(1, (frame - (mergeStartFrame ?? 0)) / Math.max(1, mergeDuration))
    : 0;

  if (inPreSplit) {
    return <AbsoluteFill>{act1FullScreen}</AbsoluteFill>;
  }

  if (inMerge && artwork && mergeProgress >= 0.77) {
    return <AbsoluteFill>{act1FullScreen}</AbsoluteFill>;
  }
  if (inMerge && artwork?.takeover) {
    return <AbsoluteFill>{artwork.rewind(mergeProgress, totalDurationSeconds)}</AbsoluteFill>;
  }
  if (inMerge && mergeProgress >= 0.78) {
    return (
      <AbsoluteFill>
        {act1FullScreen}
        <RealityFractureOverlay
          frame={frame}
          mergeProgress={mergeProgress}
          timecodeSeconds={totalDurationSeconds}
        />
      </AbsoluteFill>
    );
  }

  const getPanelRect = (idx: number) => {
    if (artwork?.panelRect) return artwork.panelRect(idx);
    if (layout === 'rows-4') {
      return {
        left: GAUNTLET_SAFE_ZONE.panelsX,
        top:
          GAUNTLET_SAFE_ZONE.panelsY +
          idx * (GAUNTLET_SAFE_ZONE.rowH + GAUNTLET_SAFE_ZONE.gap),
        width: GAUNTLET_SAFE_ZONE.rowW,
        height: GAUNTLET_SAFE_ZONE.rowH,
      };
    }
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    return {
      left:
        GAUNTLET_SAFE_ZONE.panelsX +
        col * (GAUNTLET_SAFE_ZONE.gridW + GAUNTLET_SAFE_ZONE.gap),
      top:
        GAUNTLET_SAFE_ZONE.panelsY +
        row * (GAUNTLET_SAFE_ZONE.gridH + GAUNTLET_SAFE_ZONE.gap),
      width: GAUNTLET_SAFE_ZONE.gridW,
      height: GAUNTLET_SAFE_ZONE.gridH,
    };
  };

  // Reveal opaque fragments from the four outside corners. Ghosted actors
  // would otherwise overlap the full-frame silhouette during the split.
  const cut = Math.max(0, Math.min(1, (fractureProgress - .43) / .43));
  const gridOpacity = artwork && inSplit ? 1 : artwork && inMerge
    ? 1 - Math.min(1, Math.max(0,(mergeProgress - 0.39) / 0.38))
    : inSplit
    ? Math.min(1, Math.max(0, (fractureProgress - 0.35) / 0.45))
    : inMerge
      ? Math.max(0, 1 - mergeProgress / 0.78)
      : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#060913',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#f8fafc',
      }}
    >
      {artwork && <AbsoluteFill style={{opacity: inSplit ? fractureProgress : 1}}>{artwork.surround}</AbsoluteFill>}
      {inMerge && artwork && mergeProgress > 0.42 &&
        <AbsoluteFill style={{opacity: Math.min(1,(mergeProgress - 0.42)/0.35)}}>{act1FullScreen}</AbsoluteFill>}
      {inSplit && fractureProgress < 0.8 && (
        <AbsoluteFill style={{ opacity: artwork ? Math.min(1,(0.8-fractureProgress)/0.15) : 1 - fractureProgress / 0.8 }}>
          {act1FullScreen}
        </AbsoluteFill>
      )}

      {/* Top Header */}
      {!artwork && (powerTitle || questionSubtitle) && <div
        style={{
          position: 'absolute',
          left: 28,
          top: 120,
          width: 920,
          textAlign: 'center',
          opacity: gridOpacity,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '8px 24px',
            borderRadius: 999,
            backgroundColor: 'rgba(6, 182, 212, 0.16)',
            border: '2px solid #06b6d4',
            color: '#67e8f9',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 2,
          }}
        >
          {powerTitle}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 42,
            fontWeight: 900,
            letterSpacing: 1,
            textShadow: '0 4px 18px rgba(0,0,0,0.8)',
          }}
        >
          {questionSubtitle}
        </div>
      </div>}

      {/* 4 Clipped Panels */}
      {panels.map((cfg, idx) => {
        const rect = getPanelRect(idx);
        const showStamp =
          cfg.outcome !== 'active' &&
          cfg.stampText &&
          frame >= (cfg.stampFrame ?? 0);
        const stampScale = showStamp
          ? spring({
              frame: frame - (cfg.stampFrame ?? 0),
              fps,
              config: { damping: 10, stiffness: 220 },
            })
          : 0;

        const stampColor =
          cfg.outcome === 'pass'
            ? '#22c55e'
            : cfg.outcome === 'fail'
              ? '#ef4444'
              : '#a855f7';

        const pullT = inMerge ? Math.max(0, (mergeProgress - 0.2) / 0.58) : 0;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const pullX = (540 - cx) * pullT * 0.85;
        const pullY = (960 - cy) * pullT * 0.85;
        const pullScale = 1 - pullT * 0.45;
        const pullRot = (idx % 2 === 0 ? -1 : 1) * pullT * 6;
        const fragment = (x: number, y: number) =>
          `${(idx % 2 ? 1-x : x)*100}% ${(idx > 1 ? 1-y : y)*100}%`;
        const fullRows=artwork?.panelRect && layout==='rows-4';
        const clip = artwork && inSplit && cut<1
          ? fullRows
            ? `polygon(${[fragment(0,0),fragment(1.24*cut,0),fragment(1.08*cut,.29),
                fragment(1.19*cut,.36),fragment(.99*cut,.64),fragment(1.09*cut,.61),
                fragment(1.28*cut,1),fragment(0,1)].join(',')})`
            : 'polygon(' + [
              fragment(0,0), fragment(2.3*cut,0), fragment(1.45*cut,.58*cut),
              fragment(1.49*cut,.82*cut), fragment(.72*cut,1.49*cut),
              fragment(.54*cut,1.39*cut), fragment(0,2.3*cut),
            ].join(',') + ')'
          : undefined;

        return (
          <div
            key={cfg.id}
            style={{
              position: 'absolute',
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              overflow: 'hidden',
              clipPath: clip,
              boxSizing: artwork ? 'border-box' : undefined,
              borderRadius: fullRows ? 0 : artwork ? 3 : 18,
              border: fullRows ? '3px solid #03050a' : `3px solid ${cfg.accentColor}`,
              boxShadow: fullRows ? undefined : `0 0 22px ${cfg.accentColor}44`,
              backgroundColor: '#0b1224',
              opacity: gridOpacity,
              transform: inMerge
                ? `translate(${pullX}px, ${pullY}px) scale(${pullScale}) rotate(${pullRot}deg)`
                : undefined,
            }}
          >
            {children[idx]}

            {/* Top-left Trait Badge */}
            {!artwork && <div
              style={{
                position: 'absolute',
                left: 14,
                top: 14,
                padding: '6px 14px',
                borderRadius: 10,
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                border: `2px solid ${cfg.accentColor}`,
                color: cfg.accentColor,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              {cfg.label}
            </div>}

            {/* Spring-bounce Outcome Stamp */}
            {showStamp && !artwork && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 74,
                  transform: `translate(-50%, 0) scale(${stampScale}) rotate(-3deg)`,
                  padding: '8px 18px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(5, 8, 20, 0.94)',
                  border: `4px solid ${stampColor}`,
                  color: stampColor,
                  fontSize: 28,
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                  boxShadow: `0 8px 24px ${stampColor}55`,
                }}
              >
                {cfg.stampText}
              </div>
            )}
          </div>
        );
      })}

      {/* Bottom Hook Cue */}
      {!artwork && footerHook && <div
        style={{
          position: 'absolute',
          left: 28,
          top: GAUNTLET_SAFE_ZONE.footerY,
          width: 920,
          height: GAUNTLET_SAFE_ZONE.footerH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 26,
          fontWeight: 800,
          color: '#cbd5e1',
          letterSpacing: 1,
          opacity: gridOpacity,
        }}
      >
        {footerHook}
      </div>}

      {inMerge && artwork && artwork.rewind(mergeProgress, totalDurationSeconds)}
      {(inSplit || (inMerge && !artwork)) && (
        <RealityFractureOverlay
          frame={frame}
          fractureProgress={fractureProgress}
          keepCenterClear={Boolean(artwork)}
          mergeProgress={mergeProgress}
          timecodeSeconds={totalDurationSeconds}
        />
      )}
    </AbsoluteFill>
  );
};
