import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';

export function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group>
      {/* Earth sphere */}
      <Sphere ref={meshRef} args={[5, 64, 64]} position={[0, 0, 0]}>
        <meshStandardMaterial
          color="#1e40af"
          emissive="#0066cc"
          emissiveIntensity={0.2}
          roughness={0.7}
          metalness={0.3}
        />
      </Sphere>

      {/* Atmosphere glow */}
      <Sphere args={[5.3, 64, 64]} position={[0, 0, 0]}>
        <meshBasicMaterial
          color="#00d4ff"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Inner glow */}
      <Sphere args={[5.15, 64, 64]} position={[0, 0, 0]}>
        <meshBasicMaterial
          color="#00d4ff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </Sphere>
    </group>
  );
}
