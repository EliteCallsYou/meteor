import { useRef } from 'react';
import { Cylinder, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { Rocket } from '@/models/Meteor';

interface RocketObjectProps {
  rocket: Rocket;
}

export function RocketObject({ rocket }: RocketObjectProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Calculate rotation to face direction of travel
  const direction = new THREE.Vector3(...rocket.velocity).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(up, direction);

  return (
    <group position={rocket.position} quaternion={quaternion}>
      <Trail
        width={1}
        length={6}
        color="#00d4ff"
        attenuation={(t) => t * t}
      >
        <Cylinder ref={meshRef} args={[0.1, 0.15, 0.8, 8]}>
          <meshStandardMaterial
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={1}
            metalness={0.8}
            roughness={0.2}
          />
        </Cylinder>
      </Trail>

      {/* Rocket glow */}
      <pointLight
        position={[0, -0.5, 0]}
        intensity={2}
        distance={3}
        color="#00d4ff"
      />
    </group>
  );
}
