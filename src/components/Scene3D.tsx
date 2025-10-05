import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Earth } from './Earth';
import { MeteorObject } from './MeteorObject';
import { RocketObject } from './RocketObject';
import { ExplosionEffect } from './ExplosionEffect';
import { CraterEffect } from './CraterEffect';
import { Meteor, Rocket, Crater, Explosion } from '@/models/Meteor';

interface Scene3DProps {
  meteors: Meteor[];
  rockets: Rocket[];
  craters: Crater[];
  explosions: Explosion[];
}

export function Scene3D({ meteors, rockets, craters, explosions }: Scene3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 20, 40], fov: 60 }}
      className="w-full h-full"
    >
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#00d4ff" />

      {/* Space background */}
      <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Earth */}
      <Earth />

      {/* Meteors */}
      {meteors.map((meteor) => (
        meteor.isActive && <MeteorObject key={meteor.id} meteor={meteor} />
      ))}

      {/* Rockets */}
      {rockets.map((rocket) => (
        rocket.isActive && <RocketObject key={rocket.id} rocket={rocket} />
      ))}

      {/* Craters */}
      {craters.map((crater) => (
        <CraterEffect key={crater.id} crater={crater} />
      ))}

      {/* Explosions */}
      {explosions.map((explosion) => (
        <ExplosionEffect key={explosion.id} explosion={explosion} />
      ))}

      {/* Camera controls */}
      <OrbitControls
        enableZoom={true}
        enablePan={true}
        enableRotate={true}
        minDistance={15}
        maxDistance={100}
        zoomSpeed={0.8}
      />
    </Canvas>
  );
}
