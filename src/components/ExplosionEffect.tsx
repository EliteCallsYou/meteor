import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Explosion } from '@/models/Meteor';

interface ExplosionEffectProps {
  explosion: Explosion;
}

export function ExplosionEffect({ explosion }: ExplosionEffectProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const startTime = useRef(Date.now());

  const particleCount = 100;
  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = 0;
      positions[i3 + 1] = 0;
      positions[i3 + 2] = 0;

      // Random velocities
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = Math.random() * 0.5 + 0.2;

      velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      velocities[i3 + 2] = Math.cos(phi) * speed;
    }

    return { positions, velocities };
  }, []);

  useFrame(() => {
    if (particlesRef.current) {
      const elapsed = (Date.now() - startTime.current) / 1000;
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3] += particles.velocities[i3] * 0.1;
        positions[i3 + 1] += particles.velocities[i3 + 1] * 0.1;
        positions[i3 + 2] += particles.velocities[i3 + 2] * 0.1;
      }

      particlesRef.current.geometry.attributes.position.needsUpdate = true;

      // Fade out
      const material = particlesRef.current.material as THREE.PointsMaterial;
      material.opacity = Math.max(0, 1 - elapsed / 2);
    }
  });

  return (
    <points ref={particlesRef} position={explosion.position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={explosion.scale * 0.3}
        color="#ff4500"
        transparent
        opacity={1}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
