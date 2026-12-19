import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { FighterPalette3D, FighterPose3D } from './rig3dTypes';

export interface Stickman3DRigProps {
  pose: FighterPose3D;
  palette: FighterPalette3D;
  frame: number;
  hasScarf?: boolean;
  showRigJoints?: boolean;
}

const JointSphere: React.FC<{ show?: boolean; r?: number }> = ({ show, r = 0.065 }) =>
  show ? (
    <mesh>
      <sphereGeometry args={[r, 12, 12]} />
      <meshBasicMaterial color="#ffd54f" />
    </mesh>
  ) : null;

export const Stickman3DRig: React.FC<Stickman3DRigProps> = ({
  pose,
  palette,
  frame,
  hasScarf = false,
  showRigJoints = false,
}) => {
  const { rim, eye, bladeCore, bladeGlow, scarf } = palette;
  const armorColor = '#1d2436';

  const scarfGeometry = useMemo(() => {
    if (!hasScarf) return null;
    const segments = 12;
    const positions: number[] = [];
    const normals: number[] = [];

    for (let i = 0; i < segments; i++) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;

      const x0 = Math.cos(frame * 0.28 - i * 0.45) * (0.02 + t0 * 0.16);
      const y0 = Math.sin(frame * 0.35 - i * 0.5) * (0.03 + t0 * 0.14) - t0 * 0.12;
      const z0 = -0.12 - t0 * 1.15 * pose.scarfWind;
      const w0 = 0.085 * (1 - t0 * 0.55);

      const x1 = Math.cos(frame * 0.28 - (i + 1) * 0.45) * (0.02 + t1 * 0.16);
      const y1 = Math.sin(frame * 0.35 - (i + 1) * 0.5) * (0.03 + t1 * 0.14) - t1 * 0.12;
      const z1 = -0.12 - t1 * 1.15 * pose.scarfWind;
      const w1 = 0.085 * (1 - t1 * 0.55);

      // Triangle 1: (x0-w0, y0, z0), (x0+w0, y0, z0), (x1+w1, y1, z1)
      positions.push(x0 - w0, y0, z0, x0 + w0, y0, z0, x1 + w1, y1, z1);
      // Triangle 2: (x0-w0, y0, z0), (x1+w1, y1, z1), (x1-w1, y1, z1)
      positions.push(x0 - w0, y0, z0, x1 + w1, y1, z1, x1 - w1, y1, z1);

      for (let k = 0; k < 6; k++) normals.push(0, 1, 0);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.computeVertexNormals();
    return geo;
  }, [hasScarf, frame, pose.scarfWind]);

  return (
    <group position={[pose.x, pose.y, pose.z]} rotation={[0, pose.yaw, 0]}>
      {/* Pelvis Root */}
      <group position={[0, 0.95, 0]} rotation={[pose.roll, 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} emissive={rim} emissiveIntensity={0.24} />
        </mesh>
        <JointSphere show={showRigJoints} r={0.08} />

        {/* Left Leg */}
        <group position={[-0.12, -0.05, 0]} rotation={[pose.lHipX, 0, 0]}>
          <mesh position={[0, -0.23, 0]}>
            <capsuleGeometry args={[0.085, 0.32, 8, 12]} />
            <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
          </mesh>
          <group position={[0, -0.46, 0]} rotation={[pose.lKneeX, 0, 0]}>
            <JointSphere show={showRigJoints} />
            <mesh position={[0, -0.23, 0]}>
              <capsuleGeometry args={[0.07, 0.34, 8, 12]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
            </mesh>
            {/* Boot */}
            <mesh position={[0, -0.46, 0.06]}>
              <boxGeometry args={[0.12, 0.1, 0.24]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} emissive={rim} emissiveIntensity={0.28} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group position={[0.12, -0.05, 0]} rotation={[pose.rHipX, 0, 0]}>
          <mesh position={[0, -0.23, 0]}>
            <capsuleGeometry args={[0.085, 0.32, 8, 12]} />
            <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
          </mesh>
          <group position={[0, -0.46, 0]} rotation={[pose.rKneeX, 0, 0]}>
            <JointSphere show={showRigJoints} />
            <mesh position={[0, -0.23, 0]}>
              <capsuleGeometry args={[0.07, 0.34, 8, 12]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.46, 0.06]}>
              <boxGeometry args={[0.12, 0.1, 0.24]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} emissive={rim} emissiveIntensity={0.28} />
            </mesh>
          </group>
        </group>

        {/* Torso */}
        <group rotation={[pose.torsoLean, pose.torsoTwist, 0]}>
          {/* Sculpted V-Chest */}
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.2, 0.13, 0.56, 16]} />
            <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} emissive={rim} emissiveIntensity={0.22} />
          </mesh>
          {/* Glowing Chest Rim Ring */}
          <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.21, 0.015, 8, 24]} />
            <meshBasicMaterial color={rim} />
          </mesh>

          {/* Smooth Continuous 12-Segment 3D Ribbon Scarf */}
          {hasScarf && scarfGeometry && (
            <group position={[0, 0.56, -0.05]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.16, 0.05, 10, 20]} />
                <meshStandardMaterial color={scarf ?? rim} emissive={rim} emissiveIntensity={0.4} />
              </mesh>
              <mesh geometry={scarfGeometry}>
                <meshStandardMaterial
                  color={scarf ?? rim}
                  emissive={rim}
                  emissiveIntensity={0.45}
                  roughness={0.35}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          )}

          {/* Head + Glowing Visor Eyes */}
          <group position={[0, 0.74, 0]} rotation={[pose.headPitch, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.17, 20, 20]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
            </mesh>
            {/* Visor Eyes */}
            <mesh position={[-0.06, 0.02, 0.145]} rotation={[0, -0.2, 0.18]}>
              <boxGeometry args={[0.075, 0.028, 0.02]} />
              <meshBasicMaterial color={eye} />
            </mesh>
            <mesh position={[0.06, 0.02, 0.145]} rotation={[0, 0.2, -0.18]}>
              <boxGeometry args={[0.075, 0.028, 0.02]} />
              <meshBasicMaterial color={eye} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group position={[-0.24, 0.52, 0]} rotation={[pose.lShoulderX, 0, pose.lShoulderZ]}>
            <JointSphere show={showRigJoints} />
            <mesh position={[0, -0.17, 0]}>
              <capsuleGeometry args={[0.065, 0.24, 8, 12]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
            </mesh>
            <group position={[0, -0.34, 0]} rotation={[pose.lElbowX, 0, 0]}>
              <JointSphere show={showRigJoints} />
              <mesh position={[0, -0.16, 0]}>
                <capsuleGeometry args={[0.055, 0.22, 8, 12]} />
                <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
              </mesh>
            </group>
          </group>

          {/* Right Arm + Energy Katana */}
          <group position={[0.24, 0.52, 0]} rotation={[pose.rShoulderX, 0, pose.rShoulderZ]}>
            <JointSphere show={showRigJoints} />
            <mesh position={[0, -0.17, 0]}>
              <capsuleGeometry args={[0.065, 0.24, 8, 12]} />
              <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
            </mesh>
            <group position={[0, -0.34, 0]} rotation={[pose.rElbowX, 0, 0]}>
              <JointSphere show={showRigJoints} />
              <mesh position={[0, -0.16, 0]}>
                <capsuleGeometry args={[0.055, 0.22, 8, 12]} />
                <meshStandardMaterial color={armorColor} metalness={0.65} roughness={0.25} />
              </mesh>
              {/* Hand -> Katana */}
              <group position={[0, -0.32, 0]} rotation={[pose.weaponPitch, pose.weaponYaw, 0]}>
                {/* Hilt & Guard */}
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.24, 8]} />
                  <meshStandardMaterial color="#1f2433" metalness={0.8} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.08, 0]}>
                  <cylinderGeometry args={[0.07, 0.07, 0.025, 12]} />
                  <meshStandardMaterial color={rim} emissive={rim} emissiveIntensity={0.7} />
                </mesh>
                {/* Glowing Blade */}
                <mesh position={[0, 0.66, 0]}>
                  <boxGeometry args={[0.022, 1.16, 0.045]} />
                  <meshBasicMaterial color={bladeCore} />
                </mesh>
                <mesh position={[0, 0.66, 0]}>
                  <boxGeometry args={[0.055, 1.2, 0.08]} />
                  <meshBasicMaterial color={bladeGlow} transparent opacity={0.45} />
                </mesh>
                <pointLight position={[0, 0.7, 0]} color={bladeGlow} intensity={1.8 * pose.aura} distance={4.5} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
