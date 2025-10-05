import { Circle } from '@react-three/drei';
import { Crater } from '@/models/Meteor';

interface CraterEffectProps {
  crater: Crater;
}

export function CraterEffect({ crater }: CraterEffectProps) {
  // Project crater onto Earth surface (approximate)
  const distance = Math.sqrt(
    crater.position[0] ** 2 + crater.position[1] ** 2 + crater.position[2] ** 2
  );
  const normalizedPos = [
    (crater.position[0] / distance) * 5.05,
    (crater.position[1] / distance) * 5.05,
    (crater.position[2] / distance) * 5.05,
  ] as [number, number, number];

  return (
    <group position={normalizedPos}>
      <Circle args={[crater.size * 0.5, 32]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial
          color="#ff4500"
          transparent
          opacity={0.6}
          blending={2}
        />
      </Circle>
      
      {/* Glow ring */}
      <Circle args={[crater.size * 0.7, 32]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial
          color="#ff4500"
          transparent
          opacity={0.2}
          blending={2}
        />
      </Circle>
    </group>
  );
}
