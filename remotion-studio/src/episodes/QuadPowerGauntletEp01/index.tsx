import React from 'react';
import { useCurrentFrame } from 'remotion';
import { z } from 'zod';
import {
  GAUNTLET_STYLE_BASE,
  PANEL_GROUND_Y,
  QuadGauntletStage,
  SakugaStickman2D,
} from '../../lib/gauntlet';
import {
  evalGreedPanel,
  evalHeroPanel,
  evalLazyPanel,
  evalMadnessPanel,
  evalMeteorState,
  HERO_SHIELD_TOP_Y,
  LAZY_ARCH_TOP_Y,
  type MeteorState,
} from './choreography';

export const quadPowerGauntletEp01Schema = z.object({});

const FieryMeteor: React.FC<{
  meteor: MeteorState;
  frame: number;
}> = ({ meteor, frame }) => {
  if (!meteor.visible) return null;
  const flicker = Math.sin(frame * 1.3) * 6;
  const goingUp = meteor.direction === 'up';

  return (
    <g transform={`translate(${meteor.x}, ${meteor.y})`}>
      {/* Blazing Flame Tail */}
      {goingUp ? (
        <g>
          <polygon
            points={`-42,10 0,${165 + flicker} 42,10`}
            fill="#a855f7"
            opacity={0.78}
          />
          <polygon
            points={`-28,6 0,${125 + flicker} 28,6`}
            fill="#f97316"
            opacity={0.92}
          />
          <polygon
            points={`-14,4 0,${85 + flicker * 0.5} 14,4`}
            fill="#fef08a"
          />
        </g>
      ) : (
        <g>
          <polygon
            points={`-42,-8 0,${-155 - flicker} 42,-8`}
            fill="#ef4444"
            opacity={0.75}
          />
          <polygon
            points={`-28,-6 0,${-115 - flicker} 28,-6`}
            fill="#f97316"
            opacity={0.92}
          />
          <polygon
            points={`-15,-4 0,${-75 - flicker * 0.5} 15,-4`}
            fill="#fde047"
          />
        </g>
      )}

      {/* Outer Heat Glow */}
      <circle cx={0} cy={0} r={54} fill="#f97316" opacity={0.28} />

      {/* 10-Vertex Jagged Volcanic Asteroid Rock */}
      <polygon
        points="0,-46 28,-38 45,-12 41,22 18,44 -14,45 -40,26 -46,-6 -29,-35 -8,-44"
        fill="#451a03"
        stroke="#ea580c"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Glowing Lava Fissures */}
      <polyline
        points="-22,-18 -4,-4 18,-12 30,8"
        fill="none"
        stroke="#f97316"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <polyline
        points="-14,18 6,10 22,26"
        fill="none"
        stroke="#fef08a"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* Incandescent Leading Edge */}
      <ellipse
        cx={0}
        cy={goingUp ? -28 : 28}
        rx={22}
        ry={8}
        fill="#fef08a"
        opacity={0.85}
      />
    </g>
  );
};

const RuinedRooftopBackdrop: React.FC<{
  panelId: string;
  frame: number;
  meteor: MeteorState;
  timeStopped: boolean;
}> = ({ panelId, frame, meteor, timeStopped }) => (
  <>
    <defs>
      <linearGradient id={`skyGrad-${panelId}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#111c36" />
        <stop offset="100%" stopColor="#263854" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={600} height={760} fill={`url(#skyGrad-${panelId})`} />

    {/* Distant Skyline */}
    <rect x={25} y={320} width={90} height={330} fill="#0f1a30" />
    <rect x={145} y={260} width={110} height={390} fill="#0f1a30" />
    <rect x={315} y={295} width={100} height={355} fill="#0f1a30" />
    <rect x={445} y={240} width={125} height={410} fill="#0f1a30" />

    {/* Midground Buildings with Warm Amber Windows */}
    <rect x={65} y={395} width={85} height={255} fill="#1c2d48" />
    <rect x={84} y={420} width={15} height={20} fill="#fbbf24" opacity={0.8} />
    <rect x={114} y={420} width={15} height={20} fill="#fbbf24" opacity={0.6} />
    <rect x={425} y={375} width={98} height={275} fill="#1c2d48" />
    <rect x={446} y={405} width={16} height={22} fill="#fbbf24" opacity={0.8} />
    <rect x={476} y={405} width={16} height={22} fill="#fbbf24" opacity={0.55} />

    {/* Descending / Frozen / Launched Meteor */}
    <FieryMeteor meteor={meteor} frame={frame} />

    {/* Rooftop Concrete Deck & Curb Highlight */}
    <rect x={0} y={PANEL_GROUND_Y} width={600} height={110} fill="#1e293b" />
    <rect x={0} y={PANEL_GROUND_Y} width={600} height={10} fill="#64748b" />

    {/* Time-Stop Cyan Tint & Clock Ring (f30..229) */}
    {timeStopped && (
      <g>
        <rect x={0} y={0} width={600} height={760} fill="#06b6d4" opacity={0.12} />
        <circle
          cx={300}
          cy={280}
          r={110}
          fill="none"
          stroke="#22d3ee"
          strokeWidth={4}
          strokeDasharray="16 10"
          opacity={0.48}
          transform={`rotate(${frame * 1.5} 300 280)`}
        />
      </g>
    )}
  </>
);

export const QuadPowerGauntletEp01: React.FC = () => {
  const frame = useCurrentFrame();
  const timeStopped = frame >= 30 && frame <= 229;

  const heroMeteor = evalMeteorState('hero', frame);
  const greedMeteor = evalMeteorState('greed', frame);
  const lazyMeteor = evalMeteorState('lazy', frame);
  const madnessMeteor = evalMeteorState('madness', frame);

  const hero = evalHeroPanel(frame);
  const greed = evalGreedPanel(frame);
  const lazy = evalLazyPanel(frame);
  const madness = evalMadnessPanel(frame);

  // Hero shield recoil on impact (f248..264)
  const heroRecoilY =
    frame >= 248 && frame < 264
      ? Math.sin(((frame - 248) / 16) * Math.PI) * 6
      : 0;

  // Madness micro-shake on uppercut impact (f230..244)
  const madShakeX =
    frame >= 230 && frame <= 244 ? Math.sin(frame * 2.7) * 7 : 0;
  const madShakeY =
    frame >= 230 && frame <= 244 ? Math.cos(frame * 3.1) * 6 : 0;

  return (
    <QuadGauntletStage
      layout="grid-2x2"
      powerTitle="POWER: TIME STOP"
      questionSubtitle="WHO SURVIVES THE METEOR?"
      footerHook="WHICH ONE ARE YOU? 👇"
      panels={[
        {
          id: 'hero',
          label: 'HERO',
          accentColor: '#ff2e4c',
          outcome: frame >= 270 ? 'pass' : 'active',
          stampText: 'SURVIVED ✓',
          stampFrame: 270,
        },
        {
          id: 'greed',
          label: 'GREED',
          accentColor: '#ffb703',
          outcome: frame >= 248 ? 'fail' : 'active',
          stampText: 'ELIMINATED ✗',
          stampFrame: 248,
        },
        {
          id: 'lazy',
          label: 'LAZY',
          accentColor: '#38bdf8',
          outcome: frame >= 280 ? 'pass' : 'active',
          stampText: 'SURVIVED?! ✓',
          stampFrame: 280,
        },
        {
          id: 'madness',
          label: 'MADNESS',
          accentColor: '#c084fc',
          outcome: frame >= 290 ? 'twist' : 'active',
          stampText: 'BROKE REALITY ⚡',
          stampFrame: 290,
        },
      ]}
    >
      {/* Panel 1: HERO */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <RuinedRooftopBackdrop
          panelId="hero"
          frame={frame}
          meteor={heroMeteor}
          timeStopped={timeStopped}
        />

        {/* Hero Overhead Steel Blast Shield (f120+) */}
        {frame >= 120 && (
          <g transform={`translate(0, ${heroRecoilY})`}>
            <rect
              x={195}
              y={HERO_SHIELD_TOP_Y}
              width={210}
              height={24}
              rx={7}
              fill="#94a3b8"
              stroke="#050814"
              strokeWidth={4}
            />
            <rect
              x={199}
              y={HERO_SHIELD_TOP_Y + 3}
              width={202}
              height={6}
              rx={3}
              fill="#e2e8f0"
            />
            <line
              x1={195}
              y1={HERO_SHIELD_TOP_Y}
              x2={405}
              y2={HERO_SHIELD_TOP_Y}
              stroke="#ff2e4c"
              strokeWidth={3}
            />
          </g>
        )}

        {/* Deflection Energy Arc & Flying Rubble above Shield (f248+) */}
        {heroMeteor.shattered && (
          <g>
            <path
              d={`M 185 ${HERO_SHIELD_TOP_Y} Q 300 ${HERO_SHIELD_TOP_Y - 52} 415 ${HERO_SHIELD_TOP_Y}`}
              fill="none"
              stroke="#fef08a"
              strokeWidth={5}
              opacity={Math.max(0, 1 - heroMeteor.impactProgress * 1.1)}
            />
            {[-3, -2, -1, 1, 2, 3].map((dir, i) => {
              const dt = frame - 248;
              const px = 300 + dir * (22 + dt * 9);
              const py = HERO_SHIELD_TOP_Y - 12 - dt * (7 - Math.abs(dir)) + dt * dt * 0.25;
              if (py > HERO_SHIELD_TOP_Y - 4) return null;
              return (
                <polygon
                  key={i}
                  points={`${px},${py - 8} ${px + 8},${py} ${px},${py + 6} ${px - 7},${py}`}
                  fill={i % 2 === 0 ? '#f97316' : '#fef08a'}
                  stroke="#451a03"
                  strokeWidth={2}
                />
              );
            })}
          </g>
        )}

        <SakugaStickman2D
          pose={hero.pose}
          style={{ ...GAUNTLET_STYLE_BASE, accentColor: '#ff2e4c', scarf: true }}
          expression={hero.expression}
          frame={frame}
          facing={hero.facing}
        />
      </svg>

      {/* Panel 2: GREED */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <RuinedRooftopBackdrop
          panelId="greed"
          frame={frame}
          meteor={greedMeteor}
          timeStopped={timeStopped}
        />

        {/* Gold Bullion Pile (before f248) or Scattering Gold Bars (f248..310) */}
        {frame < 248 ? (
          <g transform="translate(385, 626)">
            <rect x={-34} y={2} width={68} height={22} rx={4} fill="#f59e0b" stroke="#050814" strokeWidth={2.5} />
            <rect x={-22} y={-18} width={44} height={20} rx={4} fill="#fbbf24" stroke="#050814" strokeWidth={2.5} />
            <rect x={-12} y={-34} width={24} height={16} rx={3} fill="#fde047" stroke="#050814" strokeWidth={2} />
          </g>
        ) : frame < 310 ? (
          <g>
            {[-1, 1, 2].map((dir, i) => {
              const dt = frame - 248;
              const gx = 360 + dir * dt * 6.5;
              const gy = 620 - dt * 6 + dt * dt * 0.22;
              return (
                <rect
                  key={i}
                  x={gx}
                  y={gy}
                  width={34}
                  height={16}
                  rx={3}
                  fill="#fbbf24"
                  stroke="#050814"
                  strokeWidth={2}
                  transform={`rotate(${dt * dir * 14} ${gx + 17} ${gy + 8})`}
                />
              );
            })}
          </g>
        ) : null}

        {/* Big Flashing Red ! Alert */}
        {frame >= 202 && frame < 248 && (
          <text
            x={285}
            y={420}
            fill="#ff2e4c"
            stroke="#050814"
            strokeWidth={2}
            fontSize={52}
            fontWeight="900"
            textAnchor="middle"
          >
            !
          </text>
        )}

        {/* Massive Comic Starburst Blast (f248..266) */}
        {frame >= 248 && frame <= 266 && (
          <g transform="translate(300, 605)">
            <circle
              cx={0}
              cy={0}
              r={40 + (frame - 248) * 10}
              fill="none"
              stroke="#fef08a"
              strokeWidth={6}
              opacity={Math.max(0, 1 - (frame - 248) / 18)}
            />
            <polygon
              points="0,-110 26,-36 105,-55 46,6 98,75 18,40 -12,108 -34,36 -108,52 -46,-8 -92,-76 -22,-42"
              fill="#f97316"
              stroke="#fef08a"
              strokeWidth={5}
            />
            <circle cx={0} cy={0} r={42} fill="#ffffff" />
          </g>
        )}

        {/* Smoking Impact Crater (f262+) */}
        {frame >= 262 && (
          <g transform="translate(315, 650)">
            <ellipse cx={0} cy={4} rx={78} ry={18} fill="#050814" />
            <polygon
              points="-34,2 -18,-26 8,-22 32,-6 20,10 -22,10"
              fill="#451a03"
              stroke="#ea580c"
              strokeWidth={3}
            />
            <circle
              cx={-15}
              cy={-35 - ((frame - 262) % 35)}
              r={14}
              fill="#94a3b8"
              opacity={0.45}
            />
            <circle
              cx={18}
              cy={-50 - ((frame - 250) % 40)}
              r={18}
              fill="#cbd5e1"
              opacity={0.35}
            />
          </g>
        )}

        <SakugaStickman2D
          pose={greed.pose}
          style={{ ...GAUNTLET_STYLE_BASE, accentColor: '#ffb703' }}
          expression={greed.expression}
          frame={frame}
          facing={greed.facing}
        />
      </svg>

      {/* Panel 3: LAZY */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <RuinedRooftopBackdrop
          panelId="lazy"
          frame={frame}
          meteor={lazyMeteor}
          timeStopped={timeStopped}
        />

        {/* Solid Reinforced Concrete Bunker Arch (roof top = LAZY_ARCH_TOP_Y = 440) */}
        <g>
          <rect
            x={190}
            y={LAZY_ARCH_TOP_Y}
            width={240}
            height={210}
            rx={14}
            fill="#334155"
            stroke="#94a3b8"
            strokeWidth={4}
          />
          {/* Dark Recessed Interior Cavity (ceiling y = 482) */}
          <path
            d="M 222 650 L 222 505 Q 310 462 398 505 L 398 650 Z"
            fill="#0b1324"
            stroke="#475569"
            strokeWidth={3}
          />
          {/* Roof Hazard Trim */}
          <line
            x1={194}
            y1={LAZY_ARCH_TOP_Y + 8}
            x2={426}
            y2={LAZY_ARCH_TOP_Y + 8}
            stroke="#38bdf8"
            strokeWidth={4}
          />
        </g>

        {/* Roof Impact Cracks & Bouncing Rubble above y=440 (f248+) */}
        {lazyMeteor.shattered && (
          <g>
            <polyline
              points={`272,${LAZY_ARCH_TOP_Y} 290,${LAZY_ARCH_TOP_Y + 18} 305,${LAZY_ARCH_TOP_Y + 8} 325,${LAZY_ARCH_TOP_Y + 22}`}
              fill="none"
              stroke="#f97316"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            {[-2, -1, 1, 2].map((dir, i) => {
              const dt = frame - 248;
              const rx = 300 + dir * (20 + dt * 8);
              const ry = LAZY_ARCH_TOP_Y - 10 - dt * 6 + dt * dt * 0.25;
              if (ry > LAZY_ARCH_TOP_Y - 2) return null;
              return (
                <polygon
                  key={i}
                  points={`${rx},${ry - 7} ${rx + 7},${ry} ${rx},${ry + 6} ${rx - 6},${ry}`}
                  fill="#f97316"
                  stroke="#451a03"
                  strokeWidth={2}
                />
              );
            })}
          </g>
        )}

        {/* Peaceful Floating Zzz */}
        {frame >= 125 && (
          <text
            x={345}
            y={520 - (frame % 24)}
            fill="#38bdf8"
            fontSize={28}
            fontWeight="900"
          >
            Zzz
          </text>
        )}

        <SakugaStickman2D
          pose={lazy.pose}
          style={{ ...GAUNTLET_STYLE_BASE, accentColor: '#38bdf8' }}
          expression={lazy.expression}
          frame={frame}
          facing={lazy.facing}
        />
      </svg>

      {/* Panel 4: MADNESS */}
      <svg viewBox="0 0 600 760" width="100%" height="100%">
        <g transform={`translate(${madShakeX}, ${madShakeY})`}>
          <RuinedRooftopBackdrop
            panelId="madness"
            frame={frame}
            meteor={madnessMeteor}
            timeStopped={timeStopped}
          />

          {/* Sonic Jump Ring on Rooftop (f75..105) */}
          {frame >= 75 && frame <= 105 && (
            <ellipse
              cx={220}
              cy={PANEL_GROUND_Y}
              rx={25 + (frame - 75) * 3}
              ry={8 + (frame - 75) * 0.8}
              fill="none"
              stroke="#c084fc"
              strokeWidth={4}
              opacity={Math.max(0, 1 - (frame - 75) / 30)}
            />
          )}

          {/* Vertical Launch Smoke Trail (f230..315) */}
          {frame >= 230 && frame <= 315 && (
            <g opacity={Math.max(0, 1 - (frame - 230) / 85)}>
              <line
                x1={300}
                y1={210}
                x2={300}
                y2={0}
                stroke="#c084fc"
                strokeWidth={22}
                opacity={0.45}
              />
              <line
                x1={300}
                y1={210}
                x2={300}
                y2={0}
                stroke="#fef08a"
                strokeWidth={8}
                opacity={0.8}
              />
            </g>
          )}

          {/* Sakuga Uppercut Impact Shockwave & Radial Streaks (f229..246) */}
          {frame >= 229 && frame <= 246 && (
            <g transform="translate(300, 210)">
              <circle
                cx={0}
                cy={0}
                r={25 + (frame - 229) * 14}
                fill="none"
                stroke="#ffffff"
                strokeWidth={6}
                opacity={Math.max(0, 1 - (frame - 229) / 17)}
              />
              <circle
                cx={0}
                cy={0}
                r={15 + (frame - 229) * 10}
                fill="none"
                stroke="#c084fc"
                strokeWidth={8}
                opacity={Math.max(0, 1 - (frame - 229) / 17)}
              />
              {Array.from({ length: 12 }).map((_, i) => {
                const ang = (i * Math.PI * 2) / 12;
                const r1 = 30;
                const r2 = 95 + (frame - 229) * 6;
                return (
                  <line
                    key={i}
                    x1={Math.cos(ang) * r1}
                    y1={Math.sin(ang) * r1}
                    x2={Math.cos(ang) * r2}
                    y2={Math.sin(ang) * r2}
                    stroke={i % 2 === 0 ? '#ffffff' : '#f0abfc'}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}

          <SakugaStickman2D
            pose={madness.pose}
            style={{
              ...GAUNTLET_STYLE_BASE,
              accentColor: '#c084fc',
              madnessAura: true,
            }}
            expression={madness.expression}
            frame={frame}
            facing={madness.facing}
          />
        </g>
      </svg>
    </QuadGauntletStage>
  );
};
