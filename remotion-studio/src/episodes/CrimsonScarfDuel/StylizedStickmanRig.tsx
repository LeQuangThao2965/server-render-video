import React from 'react';
import { solveTwoBoneIK } from './rigMath';
import type { FighterPalette, FighterPose } from './rigTypes';

export interface StylizedStickmanRigProps {
  pose: FighterPose;
  palette: FighterPalette;
  frame: number;
  velocityX?: number;
  showRigJoints?: boolean;
  hasScarf?: boolean;
  opacity?: number;
}

const JointDot: React.FC<{ show?: boolean; r?: number; color?: string }> = ({
  show,
  r = 5,
  color = '#ffd54f',
}) =>
  show ? (
    <g>
      <circle cx={0} cy={0} r={r + 2} fill="none" stroke={color} strokeWidth={1.5} opacity={0.9} />
      <circle cx={0} cy={0} r={r * 0.55} fill={color} />
    </g>
  ) : null;

const BoneLine: React.FC<{ show?: boolean; x2: number; y2: number; color?: string }> = ({
  show,
  x2,
  y2,
  color = '#ffd54f',
}) =>
  show ? (
    <line x1={0} y1={0} x2={x2} y2={y2} stroke={color} strokeWidth={2} strokeDasharray="4 3" opacity={0.85} />
  ) : null;

/**
 * Curved, organic sakuga stickman warrior rig with 2-bone analytical IK legs
 * and a continuous Bezier ribbon scarf.
 */
export const StylizedStickmanRig: React.FC<StylizedStickmanRigProps> = ({
  pose,
  palette,
  frame,
  velocityX = 0,
  showRigJoints = false,
  hasScarf = false,
  opacity = 1,
}) => {
  const { bodyFill, bodyHighlight, rimColor, eyeColor, bladeCore, bladeGlow } = palette;
  const scarfMain = palette.scarfColor ?? rimColor;
  const scarfDark = palette.scarfShadow ?? bodyHighlight;

  const torsoH = 92;
  const upperArmL = 54;
  const forearmL = 52;
  const thighL = 70;
  const shinL = 72;

  // Solve 2-bone analytical IK for both legs (knees bend forward in facing space)
  const lLegIK = solveTwoBoneIK(-8, 6, pose.lFootX, pose.lFootY, thighL, shinL, 1);
  const rLegIK = solveTwoBoneIK(8, 6, pose.rFootX, pose.rFootY, thighL, shinL, 1);

  // Continuous Bezier ribbon scarf
  const windPush = -pose.facing * (22 + Math.abs(velocityX) * 0.85) * pose.scarfWind;
  const s1x = windPush * 0.45;
  const s1y = -torsoH - 6 + Math.sin(frame * 0.36) * 8;
  const s2x = windPush * 0.95;
  const s2y = -torsoH + 2 + Math.sin(frame * 0.36 - 1.1) * 14;
  const s3x = windPush * 1.45;
  const s3y = -torsoH + 10 + Math.sin(frame * 0.36 - 2.2) * 18;

  const renderLegIK = (ik: ReturnType<typeof solveTwoBoneIK>, hipX: number, isBack: boolean) => (
    <g transform={`translate(${hipX}, 6) rotate(${-ik.hipDeg})`} opacity={isBack ? 0.82 : 1}>
      {/* Curved Athletic Thigh */}
      <path
        d={`M -13 0 C -15 24, -12 48, -9 ${thighL} L 9 ${thighL} C 13 46, 15 22, 12 0 Z`}
        fill={bodyFill}
        stroke={rimColor}
        strokeWidth={isBack ? 1.2 : 1.8}
      />
      <path d={`M -5 10 Q 0 36 -3 ${thighL - 12} L 4 ${thighL - 12} Q 7 36 4 10 Z`} fill={bodyHighlight} opacity={0.5} />
      <BoneLine show={showRigJoints} x2={0} y2={thighL} />
      <JointDot show={showRigJoints} />

      {/* Knee -> Curved Shin */}
      <g transform={`translate(0, ${thighL}) rotate(${-ik.kneeDeg})`}>
        <path
          d={`M -9 0 C -11 22, -8 48, -6 ${shinL} L 6 ${shinL} C 9 46, 11 22, 9 0 Z`}
          fill={bodyFill}
          stroke={rimColor}
          strokeWidth={isBack ? 1.2 : 1.8}
        />
        <BoneLine show={showRigJoints} x2={0} y2={shinL} />
        <JointDot show={showRigJoints} />

        {/* Ankle -> Sculpted Boot */}
        <g transform={`translate(0, ${shinL}) rotate(${-ik.ankleDeg})`}>
          <path
            d="M -7 -2 Q 4 -4 11 2 L 26 12 Q 24 18 14 17 L -9 16 Z"
            fill={bodyFill}
            stroke={rimColor}
            strokeWidth={1.6}
          />
          <JointDot show={showRigJoints} r={4} />
        </g>
      </g>
    </g>
  );

  const renderArm = (
    shoulderDeg: number,
    elbowDeg: number,
    isBack: boolean,
    withWeapon: boolean
  ) => (
    <g
      transform={`translate(${isBack ? -20 : 20}, ${-torsoH + 10}) rotate(${shoulderDeg})`}
      opacity={isBack ? 0.84 : 1}
    >
      {/* Curved Shoulder & Upper Arm */}
      <path
        d={`M -11 -4 C -12 16, -9 36, -7 ${upperArmL} L 7 ${upperArmL} C 10 34, 12 14, 10 -4 Z`}
        fill={bodyFill}
        stroke={rimColor}
        strokeWidth={isBack ? 1.2 : 1.8}
      />
      <BoneLine show={showRigJoints} x2={0} y2={upperArmL} />
      <JointDot show={showRigJoints} />

      {/* Elbow -> Tapered Forearm Gauntlet */}
      <g transform={`translate(0, ${upperArmL}) rotate(${elbowDeg})`}>
        <path
          d={`M -8 0 C -9 18, -7 36, -5 ${forearmL} L 5 ${forearmL} C 7 36, 9 18, 8 0 Z`}
          fill={bodyFill}
          stroke={rimColor}
          strokeWidth={isBack ? 1.2 : 1.8}
        />
        <BoneLine show={showRigJoints} x2={0} y2={forearmL} />
        <JointDot show={showRigJoints} />

        {/* Hand + Energy Katana + Volumetric Crescent Slash */}
        <g transform={`translate(0, ${forearmL})`}>
          <circle cx={0} cy={0} r={5.5} fill={bodyFill} stroke={rimColor} strokeWidth={1.5} />
          {withWeapon && pose.weaponDraw > 0.05 && (
            <g transform={`rotate(${pose.weaponAngle})`} opacity={pose.weaponDraw}>
              <rect x={-3} y={-14} width={6} height={22} rx={2} fill="#181e2c" stroke={rimColor} strokeWidth={1.2} />
              <rect x={-10} y={-16} width={20} height={4} rx={2} fill={rimColor} />
              <path
                d="M -2.5 -16 L 3 -16 L 5 -188 L 0 -206 L -2.5 -185 Z"
                fill={bladeCore}
                stroke={bladeGlow}
                strokeWidth={3.5}
              />
            </g>
          )}
          <JointDot show={showRigJoints} r={3.5} />
        </g>
      </g>
    </g>
  );

  return (
    <g
      transform={`translate(${pose.rootX}, ${pose.rootY}) rotate(${pose.bodyRollDeg}) scale(${pose.facing * pose.scale * pose.squashX}, ${pose.scale * pose.squashY})`}
      opacity={opacity}
    >
      {/* Aura Glow */}
      {pose.auraIntensity > 0.05 && (
        <ellipse cx={0} cy={-40} rx={96} ry={158} fill={rimColor} opacity={pose.auraIntensity * 0.16} />
      )}

      {/* Pelvis Root */}
      <g transform={`rotate(${pose.pelvisTilt})`}>
        {renderLegIK(lLegIK, -8, true)}
        {renderLegIK(rLegIK, 8, false)}

        <path d="M -18 -8 Q 0 -12 18 -8 L 14 14 Q 0 18 -14 14 Z" fill={bodyFill} stroke={rimColor} strokeWidth={1.8} />
        <JointDot show={showRigJoints} r={6} color="#00f5ff" />

        {/* Torso */}
        <g transform={`rotate(${pose.torsoLean})`}>
          {renderArm(pose.lShoulder, pose.lElbow, true, false)}

          {/* Curved V-Chest Torso */}
          <path
            d={`M -14 0 C -18 -30, -24 -62, -25 ${-torsoH + 10} Q 0 ${-torsoH - 4} 25 ${-torsoH + 10} C 24 -62, 18 -30, 14 0 Z`}
            fill={bodyFill}
            stroke={rimColor}
            strokeWidth={2}
          />
          <path
            d={`M -9 -18 Q 0 -46 -13 ${-torsoH + 22} Q 0 ${-torsoH + 16} 13 ${-torsoH + 22} Q 6 -46 9 -18 Z`}
            fill={bodyHighlight}
            opacity={0.55}
          />
          <BoneLine show={showRigJoints} x2={0} y2={-torsoH} />

          {/* Continuous Curved Ribbon Scarf */}
          {hasScarf && (
            <g>
              <path
                d={`M 0 ${-torsoH - 8} C ${s1x} ${s1y - 11}, ${s2x} ${s2y - 8}, ${s3x} ${s3y - 3} L ${s3x - pose.facing * 12} ${s3y + 7} C ${s2x} ${s2y + 8}, ${s1x} ${s1y + 11}, 0 ${-torsoH + 6} Z`}
                fill={scarfMain}
                stroke={scarfDark}
                strokeWidth={2}
              />
              <ellipse cx={0} cy={-torsoH - 2} rx={22} ry={10} fill={scarfMain} stroke={scarfDark} strokeWidth={2} />
            </g>
          )}

          {/* Head + Glowing Visor Eyes + Eye Streak */}
          <g transform={`translate(0, ${-torsoH - 24}) rotate(${pose.headTilt})`}>
            <ellipse cx={0} cy={0} rx={23} ry={27} fill={bodyFill} stroke={rimColor} strokeWidth={2} />
            <g opacity={pose.eyeGlow}>
              <path
                d={`M 4 ${-4 + pose.eyeSquint * 3} L 20 ${-9 + pose.eyeSquint * 2} L 15 ${3 - pose.eyeSquint * 2} Z`}
                fill={eyeColor}
              />
              <path
                d={`M -8 ${-3 + pose.eyeSquint * 3} L -1 ${-6 + pose.eyeSquint * 2} L -3 ${2 - pose.eyeSquint * 2} Z`}
                fill={eyeColor}
                opacity={0.8}
              />
              {/* Eye energy streak */}
              {pose.auraIntensity > 0.55 && (
                <path
                  d={`M 4 -4 Q -24 ${-10 + Math.sin(frame * 0.5) * 6} -58 ${-16 + Math.cos(frame * 0.4) * 8} Q -24 -2 4 0 Z`}
                  fill={eyeColor}
                  opacity={0.65}
                />
              )}
            </g>
            <JointDot show={showRigJoints} r={4} />
          </g>

          {renderArm(pose.rShoulder, pose.rElbow, false, true)}
        </g>
      </g>
    </g>
  );
};
