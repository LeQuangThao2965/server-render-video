import React from 'react';
import { degToRad, volumePreservingScale } from './r6Math';
import { useR6FaceTexture } from './R6FaceTexture';
import { R15_CONSTANTS } from './r15Math';
import type { R15Palette, R15Pose } from './r15Types';
import type { Vec3 } from './types';

export interface RobloxR15CharacterProps {
  pose: R15Pose;
  palette: R15Palette;
  rightHandProp?: React.ReactNode;
  swingTrail?: boolean;
  castShadow?: boolean;
}

function toRadVec3(deg: Vec3): [number, number, number] {
  return [degToRad(deg[0]), degToRad(deg[1]), degToRad(deg[2])];
}

export const RobloxR15Character: React.FC<RobloxR15CharacterProps> = ({
  pose,
  palette,
  rightHandProp,
  castShadow = true,
}) => {
  const faceTex = useR6FaceTexture(pose.face ?? 'idle');
  const sq = volumePreservingScale(pose.squashY ?? 1);

  return (
    <group
      position={pose.rootPos}
      rotation={toRadVec3(pose.rootRot)}
      scale={sq}
    >
      {/* 1. LowerTorso */}
      <mesh castShadow={castShadow} receiveShadow>
        <boxGeometry args={R15_CONSTANTS.LOWER_TORSO_SIZE} />
        <meshStandardMaterial
          color={palette.lowerTorso}
          roughness={0.28}
          metalness={0.1}
        />
      </mesh>

      {/* Waist Pivot -> 2. UpperTorso */}
      <group
        position={R15_CONSTANTS.WAIST_PIVOT}
        rotation={toRadVec3(pose.waistRot)}
      >
        <mesh
          position={R15_CONSTANTS.UPPER_TORSO_OFFSET}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={R15_CONSTANTS.UPPER_TORSO_SIZE} />
          <meshStandardMaterial
            color={palette.upperTorso}
            roughness={0.24}
            metalness={0.1}
          />
        </mesh>

        {/* Neck Pivot -> 3. Head + Visor + +Z Face */}
        <group
          position={R15_CONSTANTS.NECK_PIVOT}
          rotation={toRadVec3(pose.headRot)}
        >
          <group position={R15_CONSTANTS.HEAD_OFFSET}>
            <mesh castShadow={castShadow} receiveShadow>
              <boxGeometry args={R15_CONSTANTS.HEAD_SIZE} />
              <meshStandardMaterial
                color={palette.head}
                roughness={0.24}
                metalness={0.06}
              />
            </mesh>
            {palette.visor && (
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[1.24, 0.18, 1.24]} />
                <meshStandardMaterial
                  color={palette.visor}
                  emissive={palette.visor}
                  emissiveIntensity={1.2}
                  roughness={0.18}
                />
              </mesh>
            )}
            {/* +Z Front Face Decal ONLY (strictly below headband) */}
            <mesh position={[0, -0.05, R15_CONSTANTS.HEAD_SIZE[2] / 2 + 0.015]}>
              <planeGeometry args={[1.02, 0.96]} />
              <meshBasicMaterial map={faceTex} transparent />
            </mesh>
          </group>
        </group>

        {/* Left Arm Chain */}
        <group
          position={R15_CONSTANTS.SHOULDER_L_PIVOT}
          rotation={toRadVec3(pose.upperArmLRot)}
        >
          <mesh
            position={R15_CONSTANTS.UPPER_ARM_OFFSET}
            castShadow={castShadow}
            receiveShadow
          >
            <boxGeometry args={R15_CONSTANTS.UPPER_ARM_SIZE} />
            <meshStandardMaterial color={palette.upperArmL} roughness={0.26} metalness={0.08} />
          </mesh>
          <group
            position={R15_CONSTANTS.ELBOW_PIVOT}
            rotation={toRadVec3(pose.lowerArmLRot)}
          >
            <mesh
              position={R15_CONSTANTS.LOWER_ARM_OFFSET}
              castShadow={castShadow}
              receiveShadow
            >
              <boxGeometry args={R15_CONSTANTS.LOWER_ARM_SIZE} />
              <meshStandardMaterial color={palette.lowerArmL} roughness={0.26} metalness={0.08} />
            </mesh>
            <group
              position={R15_CONSTANTS.WRIST_PIVOT}
              rotation={toRadVec3(pose.handLRot)}
            >
              <mesh
                position={R15_CONSTANTS.HAND_OFFSET}
                castShadow={castShadow}
                receiveShadow
              >
                <boxGeometry args={R15_CONSTANTS.HAND_SIZE} />
                <meshStandardMaterial color={palette.handL} roughness={0.3} metalness={0.05} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Right Arm Chain */}
        <group
          position={R15_CONSTANTS.SHOULDER_R_PIVOT}
          rotation={toRadVec3(pose.upperArmRRot)}
        >
          <mesh
            position={R15_CONSTANTS.UPPER_ARM_OFFSET}
            castShadow={castShadow}
            receiveShadow
          >
            <boxGeometry args={R15_CONSTANTS.UPPER_ARM_SIZE} />
            <meshStandardMaterial color={palette.upperArmR} roughness={0.26} metalness={0.08} />
          </mesh>
          <group
            position={R15_CONSTANTS.ELBOW_PIVOT}
            rotation={toRadVec3(pose.lowerArmRRot)}
          >
            <mesh
              position={R15_CONSTANTS.LOWER_ARM_OFFSET}
              castShadow={castShadow}
              receiveShadow
            >
              <boxGeometry args={R15_CONSTANTS.LOWER_ARM_SIZE} />
              <meshStandardMaterial color={palette.lowerArmR} roughness={0.26} metalness={0.08} />
            </mesh>
            <group
              position={R15_CONSTANTS.WRIST_PIVOT}
              rotation={toRadVec3(pose.handRRot)}
            >
              <mesh
                position={R15_CONSTANTS.HAND_OFFSET}
                castShadow={castShadow}
                receiveShadow
              >
                <boxGeometry args={R15_CONSTANTS.HAND_SIZE} />
                <meshStandardMaterial color={palette.handR} roughness={0.3} metalness={0.05} />
              </mesh>
              {rightHandProp && (
                <group position={[0, -0.18, 0]}>{rightHandProp}</group>
              )}
            </group>
          </group>
        </group>
      </group>

      {/* Left Leg Chain */}
      <group
        position={R15_CONSTANTS.HIP_L_PIVOT}
        rotation={toRadVec3(pose.upperLegLRot)}
      >
        <mesh
          position={R15_CONSTANTS.UPPER_LEG_OFFSET}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={R15_CONSTANTS.UPPER_LEG_SIZE} />
          <meshStandardMaterial color={palette.upperLegL} roughness={0.28} metalness={0.08} />
        </mesh>
        <group
          position={R15_CONSTANTS.KNEE_PIVOT}
          rotation={toRadVec3(pose.lowerLegLRot)}
        >
          <mesh
            position={R15_CONSTANTS.LOWER_LEG_OFFSET}
            castShadow={castShadow}
            receiveShadow
          >
            <boxGeometry args={R15_CONSTANTS.LOWER_LEG_SIZE} />
            <meshStandardMaterial color={palette.lowerLegL} roughness={0.28} metalness={0.08} />
          </mesh>
          <group
            position={R15_CONSTANTS.ANKLE_PIVOT}
            rotation={toRadVec3(pose.footLRot)}
          >
            <mesh
              position={R15_CONSTANTS.FOOT_OFFSET}
              castShadow={castShadow}
              receiveShadow
            >
              <boxGeometry args={R15_CONSTANTS.FOOT_SIZE} />
              <meshStandardMaterial color={palette.footL} roughness={0.35} metalness={0.1} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Right Leg Chain */}
      <group
        position={R15_CONSTANTS.HIP_R_PIVOT}
        rotation={toRadVec3(pose.upperLegRRot)}
      >
        <mesh
          position={R15_CONSTANTS.UPPER_LEG_OFFSET}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={R15_CONSTANTS.UPPER_LEG_SIZE} />
          <meshStandardMaterial color={palette.upperLegR} roughness={0.28} metalness={0.08} />
        </mesh>
        <group
          position={R15_CONSTANTS.KNEE_PIVOT}
          rotation={toRadVec3(pose.lowerLegRRot)}
        >
          <mesh
            position={R15_CONSTANTS.LOWER_LEG_OFFSET}
            castShadow={castShadow}
            receiveShadow
          >
            <boxGeometry args={R15_CONSTANTS.LOWER_LEG_SIZE} />
            <meshStandardMaterial color={palette.lowerLegR} roughness={0.28} metalness={0.08} />
          </mesh>
          <group
            position={R15_CONSTANTS.ANKLE_PIVOT}
            rotation={toRadVec3(pose.footRRot)}
          >
            <mesh
              position={R15_CONSTANTS.FOOT_OFFSET}
              castShadow={castShadow}
              receiveShadow
            >
              <boxGeometry args={R15_CONSTANTS.FOOT_SIZE} />
              <meshStandardMaterial color={palette.footR} roughness={0.35} metalness={0.1} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
