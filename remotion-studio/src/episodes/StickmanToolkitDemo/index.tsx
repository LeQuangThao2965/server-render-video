import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import {
  cameraShake,
  easeInBack,
  easeOutBack,
  ParallaxBackground,
  plantFeet,
  PoseKeyframe,
  samplePose,
  StickFigure,
  StickPose,
  StickStyle,
} from '../../lib/stickman';
import { HEIGHT, WIDTH } from '../../lib/timing';

export const stickmanToolkitDemoSchema = z.object({});

const GROUND_Y = 1480;

const heroStyle: StickStyle = {
  color: '#e11d48',
  lineWidth: 14,
  headRadius: 28,
  handLength: 14,
  footLength: 16,
};

const rivalStyle: StickStyle = {
  color: '#14b8a6',
  lineWidth: 14,
  headRadius: 28,
  handLength: 14,
  footLength: 16,
  hollowHead: true,
};

const heroIdle: StickPose = plantFeet(
  {
    x: 340,
    y: 1345,
    torsoAngle: 8,
    chest: 2,
    shoulderL: 155,
    elbowL: -60,
    wristL: 10,
    shoulderR: 130,
    elbowR: -80,
    wristR: 15,
    hipL: 165,
    kneeL: 20,
    ankleL: 70,
    hipR: 200,
    kneeR: 15,
    ankleR: 75,
  },
  heroStyle,
  GROUND_Y
);

const heroCoil: StickPose = plantFeet(
  {
    ...heroIdle,
    x: 300,
    torsoAngle: -14,
    chest: -6,
    shoulderR: 225,
    elbowR: -95,
    hipL: 150,
    kneeL: 45,
    hipR: 215,
    kneeR: 35,
  },
  heroStyle,
  GROUND_Y
);

const heroPunch: StickPose = plantFeet(
  {
    ...heroIdle,
    x: 470,
    torsoAngle: 18,
    chest: 12,
    shoulderR: 92,
    elbowR: 0,
    wristR: 0,
    shoulderL: 210,
    elbowL: -50,
    hipL: 145,
    kneeL: 35,
    hipR: 225,
    kneeR: 10,
  },
  heroStyle,
  GROUND_Y
);

const heroKeys: PoseKeyframe[] = [
  { frame: 0, pose: heroIdle },
  { frame: 28, pose: heroCoil, ease: easeInBack },
  { frame: 45, pose: heroPunch, ease: easeOutBack },
  { frame: 50, pose: heroPunch },
  { frame: 89, pose: heroIdle },
];

const rivalIdle: StickPose = plantFeet(
  {
    x: 740,
    y: 1345,
    torsoAngle: 8,
    chest: 2,
    shoulderL: 130,
    elbowL: -80,
    wristL: 15,
    shoulderR: 155,
    elbowR: -60,
    wristR: 10,
    hipL: 200,
    kneeL: 15,
    ankleL: 75,
    hipR: 165,
    kneeR: 20,
    ankleR: 70,
  },
  rivalStyle,
  GROUND_Y
);

const rivalHit: StickPose = plantFeet(
  {
    ...rivalIdle,
    x: 810,
    torsoAngle: -24,
    chest: -10,
    shoulderL: 60,
    elbowL: -35,
    shoulderR: 195,
    elbowR: -50,
    hipL: 185,
    kneeL: 25,
    hipR: 150,
    kneeR: 15,
  },
  rivalStyle,
  GROUND_Y
);

const rivalKeys: PoseKeyframe[] = [
  { frame: 0, pose: rivalIdle },
  { frame: 43, pose: rivalIdle },
  { frame: 45, pose: rivalHit, ease: easeOutBack },
  { frame: 52, pose: rivalHit },
  { frame: 89, pose: rivalIdle },
];

export const StickmanToolkitDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const heroPose = samplePose(heroKeys, frame, { onTwos: frame < 40 || frame > 55 });
  const rivalPose = samplePose(rivalKeys, frame, { onTwos: frame < 43 || frame > 55 });
  const shake = cameraShake(frame, 45, 14, 8);
  const camX = frame >= 45 ? (frame - 45) * 0.8 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f172a' }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <g transform={`translate(${shake.x}, ${shake.y})`}>
          <ParallaxBackground
            cameraX={camX}
            width={WIDTH}
            height={HEIGHT}
            groundY={GROUND_Y}
            layers={[
              {
                factor: 0.25,
                render: () => (
                  <g fill="#1e293b" opacity={0.7}>
                    <rect x={80} y={880} width={180} height={600} />
                    <rect x={420} y={760} width={220} height={720} />
                    <rect x={780} y={920} width={200} height={560} />
                  </g>
                ),
              },
            ]}
          />
          <StickFigure
            pose={heroPose}
            style={heroStyle}
            smear={frame >= 42 && frame <= 46 ? { limb: 'armR', vx: 45, vy: 0, opacity: 0.45 } : undefined}
          />
          <StickFigure
            pose={rivalPose}
            style={rivalStyle}
            facing={-1}
          />
          {frame >= 45 && frame <= 47 && (
            <circle cx={630} cy={1265} r={36} fill="#fef08a" opacity={0.85} />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
