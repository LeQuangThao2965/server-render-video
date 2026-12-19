import React from 'react';
import { forwardJoints } from '../stickman/rigMath';
import type { StickPose } from '../stickman/types';
import type { SakugaExpression, SakugaStickStyle } from './types';

export interface SakugaStickman2DProps {
  pose: StickPose;
  style: SakugaStickStyle;
  expression?: SakugaExpression;
  frame?: number;
  facing?: 1 | -1;
}

export const SakugaStickman2D: React.FC<SakugaStickman2DProps> = ({
  pose,
  style,
  expression = 'focused',
  frame = 0,
  facing = 1,
}) => {
  const j = forwardJoints(pose, style);
  const lw = style.lineWidth;
  const outlineW = lw + 7;
  const r = style.headRadius;
  const outlineColor = '#050814';
  const accent = style.accentColor;

  const seg = (
    a: { x: number; y: number },
    b: { x: number; y: number },
    color: string,
    width: number,
    dx = 0
  ) => (
    <line
      x1={a.x + dx}
      y1={a.y}
      x2={b.x + dx}
      y2={b.y}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );

  const wave1 = Math.sin(frame * 0.25) * 6;
  const wave2 = Math.cos(frame * 0.25 + 1.1) * 9;
  const scarfDir = -facing;
  const scarfPath = `M ${j.shoulder.x} ${j.shoulder.y - 2} Q ${
    j.shoulder.x + scarfDir * 22
  } ${j.shoulder.y - 6 + wave1} ${j.shoulder.x + scarfDir * 44} ${
    j.shoulder.y + 4 + wave2
  } T ${j.shoulder.x + scarfDir * 68} ${j.shoulder.y + 10 - wave1}`;

  const sw = style.shadowWitness;
  const haloScale = sw?.haloScale ?? 1;
  const armsReach = sw?.armsReach ?? 1;

  return (
    <g>
      {/* Grounded Elliptical Contact Shadow */}
      {style.groundShadow && (
        <ellipse
          cx={j.hip.x}
          cy={style.groundShadow.y}
          rx={style.groundShadow.radiusX ?? 42}
          ry={9}
          fill={style.groundShadow.color ?? '#02040a'}
          opacity={0.7}
        />
      )}

      {/* Eerie Shadow Witness & Cracked Clock-Halo */}
      {sw && sw.intensity > 0 && (
        <g opacity={Math.min(1, sw.intensity)}>
          {sw.clockHalo && (
            <g
              transform={`translate(${j.shoulder.x}, ${j.head.y - 10}) scale(${haloScale})`}
            >
              <circle
                cx={0}
                cy={0}
                r={54}
                fill="none"
                stroke={sw.color ?? '#ff1e42'}
                strokeWidth={3.5}
                strokeDasharray="18 7 8 5"
                transform={`rotate(${frame * 0.8})`}
              />
              <circle
                cx={0}
                cy={0}
                r={40}
                fill="none"
                stroke="#fde047"
                strokeWidth={2}
                opacity={0.75}
              />
              {Array.from({ length: 12 }).map((_, i) => {
                const ang = (i * Math.PI) / 6;
                return (
                  <line
                    key={i}
                    x1={Math.cos(ang) * 44}
                    y1={Math.sin(ang) * 44}
                    x2={Math.cos(ang) * 52}
                    y2={Math.sin(ang) * 52}
                    stroke="#fde047"
                    strokeWidth={2}
                  />
                );
              })}
              <line
                x1={0}
                y1={0}
                x2={Math.cos(frame * 0.08) * 34}
                y2={Math.sin(frame * 0.08) * 34}
                stroke="#ffffff"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={0}
                x2={Math.cos(-frame * 0.03) * 24}
                y2={Math.sin(-frame * 0.03) * 24}
                stroke={sw.color ?? '#ff1e42'}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Looming Devil Shadow Body + Elongated Clawed Arms */}
          <g transform={`translate(${j.hip.x - facing * 12}, ${j.head.y - 34})`}>
            <path
              d={`M -34 140 Q -28 30 0 -22 Q 28 30 34 140 Z`}
              fill="#07040f"
              stroke={sw.color ?? '#ff1e42'}
              strokeWidth={3}
            />
            {/* Elongated Left & Right Shadow Arms */}
            <path
              d={`M -16 18 Q ${-58 * armsReach} ${-18 * armsReach} ${-86 * armsReach} ${14 + Math.sin(frame * 0.2) * 6}`}
              fill="none"
              stroke="#07040f"
              strokeWidth={11}
              strokeLinecap="round"
            />
            <path
              d={`M -16 18 Q ${-58 * armsReach} ${-18 * armsReach} ${-86 * armsReach} ${14 + Math.sin(frame * 0.2) * 6}`}
              fill="none"
              stroke={sw.color ?? '#ff1e42'}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <path
              d={`M 16 18 Q ${58 * armsReach} ${-18 * armsReach} ${86 * armsReach} ${14 - Math.sin(frame * 0.2) * 6}`}
              fill="none"
              stroke="#07040f"
              strokeWidth={11}
              strokeLinecap="round"
            />
            <path
              d={`M 16 18 Q ${58 * armsReach} ${-18 * armsReach} ${86 * armsReach} ${14 - Math.sin(frame * 0.2) * 6}`}
              fill="none"
              stroke={sw.color ?? '#ff1e42'}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            {/* Unblinking Hollow Glowing Eyes */}
            <ellipse cx={-9} cy={6} rx={4.5} ry={3} fill={sw.eyeColor ?? '#ffffff'} />
            <ellipse cx={9} cy={6} rx={4.5} ry={3} fill={sw.eyeColor ?? '#ffffff'} />
          </g>
        </g>
      )}

      {/* Optional jagged neon-violet & white madness aura */}
      {style.madnessAura && (
        <g opacity={0.9}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i * Math.PI) / 3 + frame * 0.14;
            const x1 = j.mid.x + Math.cos(ang) * 40;
            const y1 = j.mid.y + Math.sin(ang) * 54;
            const xm = j.mid.x + Math.cos(ang + 0.12) * 56;
            const ym = j.mid.y + Math.sin(ang + 0.12) * 74;
            const x2 = j.mid.x + Math.cos(ang - 0.08) * 74;
            const y2 = j.mid.y + Math.sin(ang - 0.08) * 94;
            return (
              <g key={i}>
                <polyline
                  points={`${x1},${y1} ${xm},${ym} ${x2},${y2}`}
                  fill="none"
                  stroke="#f0abfc"
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={`${x1},${y1} ${xm},${ym} ${x2},${y2}`}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>
      )}

      {/* Directional Rim-Light Layer */}
      {style.rimLight && (
        <g>
          {(() => {
            const rimDx = (style.rimLight.side ?? 1) * 2.8;
            const rc = style.rimLight.color;
            const rw = style.rimLight.width ?? lw + 5;
            return (
              <>
                {seg(j.hip, j.mid, rc, rw, rimDx)}
                {seg(j.mid, j.shoulder, rc, rw, rimDx)}
                {seg(j.shoulder, j.elbowL, rc, rw, rimDx)}
                {seg(j.elbowL, j.wristL, rc, rw, rimDx)}
                {seg(j.shoulder, j.elbowR, rc, rw, rimDx)}
                {seg(j.elbowR, j.wristR, rc, rw, rimDx)}
                {seg(j.hip, j.kneeL, rc, rw, rimDx)}
                {seg(j.kneeL, j.ankleL, rc, rw, rimDx)}
                {seg(j.hip, j.kneeR, rc, rw, rimDx)}
                {seg(j.kneeR, j.ankleR, rc, rw, rimDx)}
                <circle cx={j.head.x + rimDx} cy={j.head.y} r={r + 2.5} fill={rc} />
              </>
            );
          })()}
        </g>
      )}

      {/* Dark Comic Outer Outline Layer */}
      <g>
        {seg(j.hip, j.mid, outlineColor, outlineW)}
        {seg(j.mid, j.shoulder, outlineColor, outlineW)}
        {seg(j.shoulder, j.elbowL, outlineColor, outlineW)}
        {seg(j.elbowL, j.wristL, outlineColor, outlineW)}
        {seg(j.shoulder, j.elbowR, outlineColor, outlineW)}
        {seg(j.elbowR, j.wristR, outlineColor, outlineW)}
        {seg(j.hip, j.kneeL, outlineColor, outlineW)}
        {seg(j.kneeL, j.ankleL, outlineColor, outlineW)}
        {seg(j.hip, j.kneeR, outlineColor, outlineW)}
        {seg(j.kneeR, j.ankleR, outlineColor, outlineW)}
        <circle cx={j.head.x} cy={j.head.y} r={r + 3.5} fill={outlineColor} />
      </g>

      {/* Vivid Solid Character Body Layer */}
      <g>
        {seg(j.hip, j.mid, accent, lw)}
        {seg(j.mid, j.shoulder, accent, lw)}
        {seg(j.shoulder, j.elbowL, accent, lw)}
        {seg(j.elbowL, j.wristL, accent, lw)}
        {seg(j.shoulder, j.elbowR, accent, lw)}
        {seg(j.elbowR, j.wristR, accent, lw)}
        {seg(j.hip, j.kneeL, accent, lw)}
        {seg(j.kneeL, j.ankleL, accent, lw)}
        {seg(j.hip, j.kneeR, accent, lw)}
        {seg(j.kneeR, j.ankleR, accent, lw)}
        <circle cx={j.head.x} cy={j.head.y} r={r} fill={accent} />
        <ellipse
          cx={j.head.x - facing * 5}
          cy={j.head.y - 6}
          rx={r * 0.35}
          ry={r * 0.2}
          fill="#ffffff"
          opacity={0.28}
        />
      </g>

      {/* Optional 3-segment scarf with dark outline */}
      {style.scarf && (
        <g>
          <path
            d={scarfPath}
            fill="none"
            stroke={outlineColor}
            strokeWidth={11}
            strokeLinecap="round"
          />
          <path
            d={scarfPath}
            fill="none"
            stroke="#ffe4e6"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Optional Daughter's Crimson Ribbon Trail */}
      {style.ribbonTrail && (
        <g>
          <path
            d={`M ${j.wristR.x} ${j.wristR.y} Q ${j.wristR.x - facing * 18} ${
              j.wristR.y + 16 + wave1
            } ${j.wristR.x - facing * 38} ${j.wristR.y + 8 + wave2}`}
            fill="none"
            stroke="#050814"
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d={`M ${j.wristR.x} ${j.wristR.y} Q ${j.wristR.x - facing * 18} ${
              j.wristR.y + 16 + wave1
            } ${j.wristR.x - facing * 38} ${j.wristR.y + 8 + wave2}`}
            fill="none"
            stroke="#ff1e42"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* High-Contrast Expressive Eyes */}
      <g transform={`translate(${j.head.x + facing * 4}, ${j.head.y - 2})`}>
        {expression === 'sleepy' ? (
          <>
            <path
              d="M -9 -1 Q -5 5 -1 -1"
              fill="none"
              stroke={outlineColor}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <path
              d="M 2 -1 Q 6 5 10 -1"
              fill="none"
              stroke={outlineColor}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </>
        ) : expression === 'shocked' ? (
          <>
            <circle cx={-5} cy={-1} r={5} fill="#ffffff" stroke={outlineColor} strokeWidth={1.8} />
            <circle cx={6} cy={-1} r={5} fill="#ffffff" stroke={outlineColor} strokeWidth={1.8} />
            <circle cx={-5} cy={-1} r={1.6} fill={outlineColor} />
            <circle cx={6} cy={-1} r={1.6} fill={outlineColor} />
          </>
        ) : expression === 'mad' ? (
          <>
            <polygon
              points="-10,-6 -1,-1 -9,3"
              fill="#ffffff"
              stroke={outlineColor}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <polygon
              points="11,-6 2,-1 10,3"
              fill="#f0abfc"
              stroke={outlineColor}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <path
              d="M -6 7 L -2 5 L 2 8 L 7 5"
              fill="none"
              stroke="#ffffff"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : expression === 'greedy' ? (
          <>
            <circle cx={-5} cy={-1} r={4.5} fill="#fef08a" stroke={outlineColor} strokeWidth={1.8} />
            <circle cx={6} cy={-1} r={4.5} fill="#fef08a" stroke={outlineColor} strokeWidth={1.8} />
            <circle cx={-4} cy={-2} r={1.5} fill="#ffffff" />
            <circle cx={7} cy={-2} r={1.5} fill="#ffffff" />
          </>
        ) : expression === 'smug' ? (
          <>
            <polygon
              points="-9,-3 -1,-1 -8,2"
              fill="#ffffff"
              stroke={outlineColor}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <polygon
              points="9,-3 1,-1 8,2"
              fill="#ffffff"
              stroke={outlineColor}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <path
              d="M -3 6 Q 2 8 6 5"
              fill="none"
              stroke={outlineColor}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <polygon
              points="-9,-4 -1,-1 -8,3"
              fill="#ffffff"
              stroke={outlineColor}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <polygon
              points="9,-4 1,-1 8,3"
              fill="#ffffff"
              stroke={outlineColor}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </>
        )}
      </g>
    </g>
  );
};
