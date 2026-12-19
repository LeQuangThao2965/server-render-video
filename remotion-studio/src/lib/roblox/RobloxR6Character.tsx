import React from 'react';
import {
  clampSmear,
  degToRad,
  R6_CONSTANTS,
  volumePreservingScale,
} from './r6Math';
import { useR6FaceTexture } from './R6FaceTexture';
import type { R6Palette, R6Pose, Vec3 } from './types';

export interface RobloxR6CharacterProps {
  pose: R6Pose;
  palette: R6Palette;
  rightHandProp?: React.ReactNode;
  castShadow?: boolean;
}

function toRadVec3(deg: Vec3): [number, number, number] {
  return [degToRad(deg[0]), degToRad(deg[1]), degToRad(deg[2])];
}

export const RobloxR6Character: React.FC<RobloxR6CharacterProps> = ({
  pose,
  palette,
  rightHandProp,
  castShadow = true,
}) => {
  const faceTex = useR6FaceTexture(pose.face ?? 'idle');
  const sq = volumePreservingScale(pose.squashY ?? 1);

  const armLSmear = clampSmear(pose.armLSmear);
  const armRSmear = clampSmear(pose.armRSmear);
  const legLSmear = clampSmear(pose.legLSmear);
  const legRSmear = clampSmear(pose.legRSmear);

  return (
    <group
      position={pose.rootPos}
      rotation={toRadVec3(pose.rootRot)}
      scale={sq}
    >
      {/* Torso pivot */}
      <group rotation={toRadVec3(pose.torsoRot)}>
        <mesh castShadow={castShadow} receiveShadow>
          <boxGeometry args={R6_CONSTANTS.TORSO_SIZE} />
          <meshStandardMaterial
            color={palette.torso}
            roughness={0.28}
            metalness={0.05}
          />
        </mesh>

        {/* Neck Pivot -> Head */}
        <group
          position={R6_CONSTANTS.NECK_PIVOT}
          rotation={toRadVec3(pose.headRot)}
        >
          <group position={R6_CONSTANTS.HEAD_OFFSET}>
            <mesh castShadow={castShadow} receiveShadow>
              <boxGeometry args={R6_CONSTANTS.HEAD_SIZE} />
              <meshStandardMaterial
                color={palette.head}
                roughness={0.25}
                metalness={0.05}
              />
            </mesh>
            {/* +Z Front Face Decal ONLY */}
            <mesh position={[0, 0, R6_CONSTANTS.HEAD_SIZE[2] / 2 + 0.008]}>
              <planeGeometry args={[1.05, 1.05]} />
              <meshBasicMaterial map={faceTex} transparent />
            </mesh>
          </group>
        </group>

        {/* Left Shoulder Pivot -> Left Arm */}
        <group
          position={R6_CONSTANTS.SHOULDER_L_PIVOT}
          rotation={toRadVec3(pose.armLRot)}
        >
          <group position={R6_CONSTANTS.ARM_OFFSET}>
            <mesh castShadow={castShadow} receiveShadow>
              <boxGeometry args={R6_CONSTANTS.LIMB_SIZE} />
              <meshStandardMaterial
                color={palette.armL}
                roughness={0.28}
                metalness={0.05}
              />
            </mesh>
            {armLSmear > 0.02 && (
              <mesh position={[0, -armLSmear * 0.4, -armLSmear * 0.6]}>
                <boxGeometry
                  args={[
                    R6_CONSTANTS.LIMB_SIZE[0],
                    R6_CONSTANTS.LIMB_SIZE[1] + armLSmear,
                    R6_CONSTANTS.LIMB_SIZE[2],
                  ]}
                />
                <meshBasicMaterial
                  color={palette.accent ?? palette.armL}
                  transparent
                  opacity={0.35}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* Right Shoulder Pivot -> Right Arm */}
        <group
          position={R6_CONSTANTS.SHOULDER_R_PIVOT}
          rotation={toRadVec3(pose.armRRot)}
        >
          <group position={R6_CONSTANTS.ARM_OFFSET}>
            <mesh castShadow={castShadow} receiveShadow>
              <boxGeometry args={R6_CONSTANTS.LIMB_SIZE} />
              <meshStandardMaterial
                color={palette.armR}
                roughness={0.28}
                metalness={0.05}
              />
            </mesh>
            {armRSmear > 0.02 && (
              <mesh position={[0, -armRSmear * 0.4, -armRSmear * 0.6]}>
                <boxGeometry
                  args={[
                    R6_CONSTANTS.LIMB_SIZE[0],
                    R6_CONSTANTS.LIMB_SIZE[1] + armRSmear,
                    R6_CONSTANTS.LIMB_SIZE[2],
                  ]}
                />
                <meshBasicMaterial
                  color={palette.accent ?? palette.armR}
                  transparent
                  opacity={0.35}
                />
              </mesh>
            )}
            {rightHandProp && (
              <group position={[0, -1.0, 0.25]}>{rightHandProp}</group>
            )}
          </group>
        </group>

        {/* Left Hip Pivot -> Left Leg */}
        <group
          position={R6_CONSTANTS.HIP_L_PIVOT}
          rotation={toRadVec3(pose.legLRot)}
        >
          <group position={R6_CONSTANTS.LEG_OFFSET}>
            <mesh castShadow={castShadow} receiveShadow>
              <boxGeometry args={R6_CONSTANTS.LIMB_SIZE} />
              <meshStandardMaterial
                color={palette.legL}
                roughness={0.32}
                metalness={0.05}
              />
            </mesh>
            {legLSmear > 0.02 && (
              <mesh position={[0, 0, -legLSmear * 0.6]}>
                <boxGeometry
                  args={[
                    R6_CONSTANTS.LIMB_SIZE[0],
                    R6_CONSTANTS.LIMB_SIZE[1] + legLSmear,
                    R6_CONSTANTS.LIMB_SIZE[2],
                  ]}
                />
                <meshBasicMaterial
                  color={palette.accent ?? palette.legL}
                  transparent
                  opacity={0.3}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* Right Hip Pivot -> Right Leg */}
        <group
          position={R6_CONSTANTS.HIP_R_PIVOT}
          rotation={toRadVec3(pose.legRRot)}
        >
          <group position={R6_CONSTANTS.LEG_OFFSET}>
            <mesh castShadow={castShadow} receiveShadow>
              <boxGeometry args={R6_CONSTANTS.LIMB_SIZE} />
              <meshStandardMaterial
                color={palette.legR}
                roughness={0.32}
                metalness={0.05}
              />
            </mesh>
            {legRSmear > 0.02 && (
              <mesh position={[0, 0, -legRSmear * 0.6]}>
                <boxGeometry
                  args={[
                    R6_CONSTANTS.LIMB_SIZE[0],
                    R6_CONSTANTS.LIMB_SIZE[1] + legRSmear,
                    R6_CONSTANTS.LIMB_SIZE[2],
                  ]}
                />
                <meshBasicMaterial
                  color={palette.accent ?? palette.legR}
                  transparent
                  opacity={0.3}
                />
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
