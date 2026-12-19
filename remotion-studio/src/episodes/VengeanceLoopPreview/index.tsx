import React from 'react';
import { useCurrentFrame } from 'remotion';
import { z } from 'zod';
import {
  CinematicAtmosphereOverlay,
  CinematicLightingBackdrop,
  GAUNTLET_STYLE_BASE,
  PANEL_GROUND_Y,
  QuadGauntletStage,
  SakugaStickman2D,
} from '../../lib/gauntlet';
import {
  ACT1_GROUND_Y,
  evalAct1Scene,
  evalPanelPose,
  PREVIEW_TOTAL_FRAMES,
} from './choreography';

export const vengeanceLoopPreviewSchema = z.object({});

export const VengeanceLoopPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const act1 = evalAct1Scene(frame, PREVIEW_TOTAL_FRAMES);

  const act1Element = (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <CinematicLightingBackdrop
        idPrefix="act1"
        width={1080}
        height={1920}
        groundY={ACT1_GROUND_Y}
        mood={act1.mood}
        frame={frame}
        lightAngle={act1.mood === 'cold-rain' ? 'top-left' : 'eclipse-center'}
      />

      <g transform={`translate(520, ${ACT1_GROUND_Y}) scale(1.6) translate(-520, -${ACT1_GROUND_Y})`}>
        {/* Daughter's Fallen Red Ribbon on Wet Asphalt */}
        <g transform={`translate(610, ${ACT1_GROUND_Y + 6})`}>
          <path
            d="M -28 0 Q 0 -14 28 2 Q 44 10 62 -4"
            fill="none"
            stroke="#ff1e42"
            strokeWidth={8}
            strokeLinecap="round"
          />
        </g>

        <SakugaStickman2D
          pose={act1.pose}
          style={{
            ...GAUNTLET_STYLE_BASE,
            lineWidth: 18,
            headRadius: 28,
            accentColor: act1.mood === 'cold-rain' ? '#38bdf8' : '#ff1e42',
            rimLight: {
              color: act1.mood === 'cold-rain' ? '#7dd3fc' : '#fde047',
              side: 1,
            },
            groundShadow: { y: ACT1_GROUND_Y + 4, radiusX: 64 },
            shadowWitness:
              act1.shadowIntensity > 0
                ? {
                    intensity: act1.shadowIntensity,
                    color: '#ff1e42',
                    eyeColor: '#ffffff',
                    clockHalo: true,
                    haloScale: 1.35,
                    armsReach: 1.25,
                  }
                : undefined,
            ribbonTrail: true,
          }}
          expression={act1.expression}
          frame={frame}
          facing={1}
        />
      </g>

      <CinematicAtmosphereOverlay
        idPrefix="act1-atm"
        width={1080}
        height={1920}
        mood={act1.mood}
        frame={frame}
        rain={true}
        rainDirection={act1.rainDirection}
        particles={act1.mood === 'eclipse-crimson' ? 'embers' : 'none'}
      />
    </svg>
  );

  return (
    <QuadGauntletStage
      layout="grid-2x2"
      powerTitle="POWER: SHADOW CLOCK"
      questionSubtitle="4 PATHS OF VENGEANCE"
      footerHook="WHICH PATH DO YOU CHOOSE? 👇"
      act1FullScreen={act1Element}
      splitStartFrame={55}
      splitDuration={25}
      mergeStartFrame={215}
      mergeDuration={84}
      totalDurationSeconds={36}
      panels={[
        {
          id: 'wrath',
          label: 'WRATH',
          accentColor: '#ff1e42',
          outcome: frame >= 185 ? 'fail' : 'active',
          stampText: 'BECAME THE MONSTER ☠',
          stampFrame: 185,
        },
        {
          id: 'judgment',
          label: 'JUDGMENT',
          accentColor: '#e2e8f0',
          outcome: frame >= 190 ? 'pass' : 'active',
          stampText: 'EXPOSED IN FEAR ⚖',
          stampFrame: 190,
        },
        {
          id: 'haunting',
          label: 'THE HAUNTING',
          accentColor: '#2dd4bf',
          outcome: frame >= 195 ? 'pass' : 'active',
          stampText: 'HAUNTED FOREVER 👁',
          stampFrame: 195,
        },
        {
          id: 'ascension',
          label: 'ASCENSION',
          accentColor: '#fbbf24',
          outcome: frame >= 200 ? 'twist' : 'active',
          stampText: 'BROKE THE TIMELINE ↺',
          stampFrame: 200,
        },
      ]}
    >
      {/* Panel 1: WRATH */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <CinematicLightingBackdrop
          idPrefix="p1"
          mood="eclipse-crimson"
          frame={frame}
          lightAngle="eclipse-center"
        />
        <SakugaStickman2D
          pose={evalPanelPose('wrath', frame)}
          style={{
            ...GAUNTLET_STYLE_BASE,
            accentColor: '#ff1e42',
            rimLight: { color: '#fb7185', side: -1 },
            groundShadow: { y: PANEL_GROUND_Y + 4 },
            shadowWitness: {
              intensity: 0.95,
              color: '#ff1e42',
              eyeColor: '#ffffff',
              clockHalo: true,
              armsReach: 1.35,
            },
          }}
          expression="mad"
          frame={frame}
          facing={1}
        />
        <CinematicAtmosphereOverlay
          idPrefix="p1-atm"
          mood="eclipse-crimson"
          frame={frame}
          particles="ash"
        />
      </svg>

      {/* Panel 2: JUDGMENT */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <CinematicLightingBackdrop
          idPrefix="p2"
          mood="interrogation-spotlight"
          frame={frame}
          lightAngle="overhead"
        />
        <SakugaStickman2D
          pose={evalPanelPose('judgment', frame)}
          style={{
            ...GAUNTLET_STYLE_BASE,
            accentColor: '#38bdf8',
            rimLight: { color: '#ffffff', side: 1 },
            groundShadow: { y: PANEL_GROUND_Y + 4 },
            ribbonTrail: true,
          }}
          expression="focused"
          frame={frame}
          facing={1}
        />
        <CinematicAtmosphereOverlay
          idPrefix="p2-atm"
          mood="interrogation-spotlight"
          frame={frame}
        />
      </svg>

      {/* Panel 3: THE HAUNTING */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <CinematicLightingBackdrop
          idPrefix="p3"
          mood="horror-teal"
          frame={frame}
          lightAngle="top-left"
          flicker={true}
        />
        {/* Ornate Haunted Mirror with Looming Shadow Silhouette & Crimson Ribbon */}
        <g transform="translate(365, 420)">
          <rect
            x={0}
            y={0}
            width={126}
            height={210}
            rx={10}
            fill="#041517"
            stroke="#2dd4bf"
            strokeWidth={5}
          />
          {/* Diagonal Glass Reflection Sheen */}
          <polygon points="10,16 42,16 14,90 10,70" fill="#ffffff" opacity={0.14} />
          <polygon points="56,16 74,16 18,145 10,125" fill="#ffffff" opacity={0.1} />
          {/* Looming Shadow Silhouette inside Mirror */}
          <path
            d="M 32 204 Q 36 122 63 88 Q 90 122 94 204 Z"
            fill="#02080a"
            stroke="#14b8a6"
            strokeWidth={2}
          />
          <circle cx={63} cy={66} r={18} fill="#02080a" stroke="#14b8a6" strokeWidth={2} />
          <ellipse cx={56} cy={65} rx={3.5} ry={2.2} fill="#ffffff" />
          <ellipse cx={70} cy={65} rx={3.5} ry={2.2} fill="#ffffff" />
          {/* Cracked Glass Fracture */}
          <polyline
            points="16,130 48,112 72,126 112,96"
            fill="none"
            stroke="#5eead4"
            strokeWidth={2}
            opacity={0.75}
          />
          {/* Daughter's Crimson Ribbon Draped on Upper-Left Corner */}
          <path
            d="M -6 14 Q 14 -6 34 8 Q 22 26 6 36"
            fill="none"
            stroke="#ff1e42"
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
        <SakugaStickman2D
          pose={evalPanelPose('haunting', frame)}
          style={{
            ...GAUNTLET_STYLE_BASE,
            accentColor: '#2dd4bf',
            rimLight: { color: '#5eead4', side: -1 },
            groundShadow: { y: PANEL_GROUND_Y + 4 },
          }}
          expression="sleepy"
          frame={frame}
          facing={1}
        />
        <CinematicAtmosphereOverlay
          idPrefix="p3-atm"
          mood="horror-teal"
          frame={frame}
        />
      </svg>

      {/* Panel 4: ASCENSION */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <CinematicLightingBackdrop
          idPrefix="p4"
          mood="ascension-gold"
          frame={frame}
          lightAngle="sunrise-back"
        />
        <SakugaStickman2D
          pose={evalPanelPose('ascension', frame)}
          style={{
            ...GAUNTLET_STYLE_BASE,
            accentColor: '#fbbf24',
            rimLight: { color: '#fde047', side: 1 },
            groundShadow: { y: PANEL_GROUND_Y + 4 },
            shadowWitness: {
              intensity: 0.9,
              color: '#c084fc',
              eyeColor: '#fde047',
              clockHalo: true,
              haloScale: 1.45,
              armsReach: 0.85,
            },
          }}
          expression="smug"
          frame={frame}
          facing={1}
        />
        <CinematicAtmosphereOverlay
          idPrefix="p4-atm"
          mood="ascension-gold"
          frame={frame}
          particles="gold-motes"
        />
      </svg>
    </QuadGauntletStage>
  );
};
