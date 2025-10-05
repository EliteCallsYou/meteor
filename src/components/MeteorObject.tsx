import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { Meteor } from '@/models/Meteor';

interface MeteorObjectProps {
  meteor: Meteor;
}

export function MeteorObject({ meteor }: MeteorObjectProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.01;
    }
  });

  const getColorByHazard = () => {
    switch (meteor.hazardLevel) {
      case 'Low':
        return '#888888';
      case 'Medium':
        return '#ff9500';
      case 'High':
        return '#ff4500';
      case 'Extreme':
        return '#ff0000';
      default:
        return '#888888';
    }
  };

  const scale = Math.max(0.2, Math.log(meteor.diameter + 1) * 0.3);

  return (
    <group position={meteor.position}>
      <Trail
        width={2}
        length={8}
        color={getColorByHazard()}
        attenuation={(t) => t * t}
      >
        <Sphere ref={meshRef} args={[scale, 16, 16]}>
          <meshStandardMaterial
            color={getColorByHazard()}
            emissive={getColorByHazard()}
            emissiveIntensity={0.5}
            roughness={0.8}
          />
        </Sphere>
      </Trail>

      {/* Glow effect */}
      <pointLight
        position={[0, 0, 0]}
        intensity={meteor.diameter * 0.5}
        distance={scale * 5}
        color={getColorByHazard()}
      />
    </group>
  );
}
