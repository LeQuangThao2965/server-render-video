import React from 'react';
import { forwardJoints, Point2D } from './rigMath';
import { StickPose, StickSmear, StickStyle } from './types';

export const StickFigure: React.FC<{
  pose: StickPose;
  style: StickStyle;
  smear?: StickSmear;
  facing?: 1 | -1;
}> = ({ pose, style, smear, facing = 1 }) => {
  const j = forwardJoints(pose, style);

  const renderPoly = (pts: Point2D[], key: string) => (
    <polyline
      key={key}
      points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
      fill="none"
      stroke={style.color}
      strokeWidth={style.lineWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );

  const smearMap = {
    armL: (style.handLength ?? 0) > 0 ? [j.wristL, j.handL] : [j.elbowL, j.wristL],
    armR: (style.handLength ?? 0) > 0 ? [j.wristR, j.handR] : [j.elbowR, j.wristR],
    legL: (style.footLength ?? 0) > 0 ? [j.ankleL, j.footL] : [j.kneeL, j.ankleL],
    legR: (style.footLength ?? 0) > 0 ? [j.ankleR, j.footR] : [j.kneeR, j.ankleR],
  };

  const legLPts = (style.footLength ?? 0) > 0 ? [j.hip, j.kneeL, j.ankleL, j.footL] : [j.hip, j.kneeL, j.ankleL];
  const legRPts = (style.footLength ?? 0) > 0 ? [j.hip, j.kneeR, j.ankleR, j.footR] : [j.hip, j.kneeR, j.ankleR];
  const armLPts = (style.handLength ?? 0) > 0 ? [j.shoulder, j.elbowL, j.wristL, j.handL] : [j.shoulder, j.elbowL, j.wristL];
  const armRPts = (style.handLength ?? 0) > 0 ? [j.shoulder, j.elbowR, j.wristR, j.handR] : [j.shoulder, j.elbowR, j.wristR];

  const mirrorTransform = facing === -1 ? `translate(${2 * pose.x}, 0) scale(-1, 1)` : undefined;

  return (
    <g transform={mirrorTransform}>
      {smear && (() => {
        const [a, b] = smearMap[smear.limb];
        return (
          <line
            x1={a.x - smear.vx}
            y1={a.y - smear.vy}
            x2={b.x}
            y2={b.y}
            stroke={style.color}
            strokeWidth={style.lineWidth * 1.35}
            strokeLinecap="round"
            opacity={smear.opacity ?? 0.35}
          />
        );
      })()}
      {renderPoly(legLPts, 'legL')}
      {renderPoly(legRPts, 'legR')}
      {renderPoly([j.hip, j.mid, j.shoulder], 'spine')}
      {renderPoly(armLPts, 'armL')}
      {renderPoly(armRPts, 'armR')}
      <circle
        cx={j.head.x}
        cy={j.head.y}
        r={style.headRadius}
        fill={style.hollowHead ? 'none' : style.color}
        stroke={style.hollowHead ? style.color : style.outlineColor ?? 'none'}
        strokeWidth={style.hollowHead ? style.lineWidth * 0.85 : style.outlineColor ? 3 : 0}
      />
    </g>
  );
};
