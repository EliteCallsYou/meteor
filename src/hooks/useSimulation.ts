import { useState, useCallback, useRef } from 'react';
import { Meteor, Rocket, Crater, Explosion, METEOR_DATABASE, calculateMass, calculateImpactEnergy, calculateCraterSize } from '@/models/Meteor';

export interface SimulationStats {
  rocketsLaunched: number;
  meteorsDestroyed: number;
  meteorsImpacted: number;
  totalDamage: number;
  score: number;
}

export function useSimulation() {
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  const [rockets, setRockets] = useState<Rocket[]>([]);
  const [craters, setCraters] = useState<Crater[]>([]);
  const [explosions, setExplosions] = useState<Explosion[]>([]);
  const [nasaModActive, setNasaModActive] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [stats, setStats] = useState<SimulationStats>({
    rocketsLaunched: 0,
    meteorsDestroyed: 0,
    meteorsImpacted: 0,
    totalDamage: 0,
    score: 0,
  });

  const nextMeteorId = useRef(0);
  const nextRocketId = useRef(0);
  const nextCraterId = useRef(0);
  const nextExplosionId = useRef(0);

  const launchMeteor = useCallback((meteorData: typeof METEOR_DATABASE[0]) => {
    const id = `meteor-${nextMeteorId.current++}`;
    const mass = calculateMass(meteorData.diameter, meteorData.density);
    const hp = Math.floor(meteorData.density * 10);
    
    // Spawn meteor far from Earth (distance: 50 units)
    const angle = Math.random() * Math.PI * 2;
    const inclination = (Math.random() - 0.5) * Math.PI * 0.5;
    const distance = 50;
    
    const startPos: [number, number, number] = [
      Math.cos(angle) * Math.cos(inclination) * distance,
      Math.sin(inclination) * distance,
      Math.sin(angle) * Math.cos(inclination) * distance,
    ];

    // Calculate velocity toward Earth (0, 0, 0)
    const direction: [number, number, number] = [
      -startPos[0],
      -startPos[1],
      -startPos[2],
    ];
    const magnitude = Math.sqrt(direction[0] ** 2 + direction[1] ** 2 + direction[2] ** 2);
    const normalizedVelocity: [number, number, number] = [
      (direction[0] / magnitude) * meteorData.speed * 0.1,
      (direction[1] / magnitude) * meteorData.speed * 0.1,
      (direction[2] / magnitude) * meteorData.speed * 0.1,
    ];

    const newMeteor: Meteor = {
      id,
      ...meteorData,
      hp,
      maxHp: hp,
      position: startPos,
      velocity: normalizedVelocity,
      isActive: true,
      spawnTime: Date.now(),
    };

    setMeteors((prev) => [...prev, newMeteor]);
  }, []);

  const launchRocket = useCallback((targetMeteorId: string, meteorPosition: [number, number, number]) => {
    const id = `rocket-${nextRocketId.current++}`;
    
    // Spawn rocket from Earth surface, pointing toward meteor
    const directionToMeteor = [
      meteorPosition[0],
      meteorPosition[1],
      meteorPosition[2],
    ];
    const distToMeteor = Math.sqrt(
      directionToMeteor[0] ** 2 + directionToMeteor[1] ** 2 + directionToMeteor[2] ** 2
    );
    
    // Place rocket on Earth surface facing meteor
    const earthRadius = 5.2;
    const startPos: [number, number, number] = [
      (directionToMeteor[0] / distToMeteor) * earthRadius,
      (directionToMeteor[1] / distToMeteor) * earthRadius,
      (directionToMeteor[2] / distToMeteor) * earthRadius,
    ];

    // Calculate high-speed velocity toward meteor (aggressive homing)
    const direction: [number, number, number] = [
      meteorPosition[0] - startPos[0],
      meteorPosition[1] - startPos[1],
      meteorPosition[2] - startPos[2],
    ];
    const magnitude = Math.sqrt(direction[0] ** 2 + direction[1] ** 2 + direction[2] ** 2);
    const speed = 0.8; // Much faster rockets
    const normalizedVelocity: [number, number, number] = [
      (direction[0] / magnitude) * speed,
      (direction[1] / magnitude) * speed,
      (direction[2] / magnitude) * speed,
    ];

    const newRocket: Rocket = {
      id,
      targetMeteorId,
      position: startPos,
      velocity: normalizedVelocity,
      isActive: true,
    };

    setRockets((prev) => [...prev, newRocket]);
    setStats((prev) => ({ ...prev, rocketsLaunched: prev.rocketsLaunched + 1 }));
  }, []);

  const createExplosion = useCallback((position: [number, number, number], scale: number) => {
    const id = `explosion-${nextExplosionId.current++}`;
    const explosion: Explosion = {
      id,
      position,
      scale,
      timestamp: Date.now(),
    };
    setExplosions((prev) => [...prev, explosion]);

    // Remove explosion after animation
    setTimeout(() => {
      setExplosions((prev) => prev.filter((e) => e.id !== id));
    }, 2000);
  }, []);

  const createCrater = useCallback((position: [number, number, number], meteorData: Meteor) => {
    const id = `crater-${nextCraterId.current++}`;
    const mass = calculateMass(meteorData.diameter, meteorData.density);
    const size = calculateCraterSize(mass, meteorData.speed);
    
    const crater: Crater = {
      id,
      position,
      size,
      timestamp: Date.now(),
    };
    setCraters((prev) => [...prev, crater]);

    const energy = calculateImpactEnergy(mass, meteorData.speed);
    setStats((prev) => ({
      ...prev,
      meteorsImpacted: prev.meteorsImpacted + 1,
      totalDamage: prev.totalDamage + energy,
    }));
  }, []);

  const updateSimulation = useCallback((deltaTime: number) => {
    const adjustedDelta = deltaTime * simulationSpeed;
    
    setMeteors((prevMeteors) => {
      const updatedMeteors = prevMeteors.map((meteor) => {
        if (!meteor.isActive) return meteor;

        // Update position with speed multiplier
        const newPosition: [number, number, number] = [
          meteor.position[0] + meteor.velocity[0] * adjustedDelta,
          meteor.position[1] + meteor.velocity[1] * adjustedDelta,
          meteor.position[2] + meteor.velocity[2] * adjustedDelta,
        ];

        // Check if meteor hit Earth (radius ~5 units)
        const distanceFromEarth = Math.sqrt(
          newPosition[0] ** 2 + newPosition[1] ** 2 + newPosition[2] ** 2
        );

        if (distanceFromEarth < 5.5) {
          // Impact!
          createCrater(newPosition, meteor);
          createExplosion(newPosition, meteor.diameter * 2);
          return { ...meteor, isActive: false, impactTime: Date.now() };
        }

        return { ...meteor, position: newPosition };
      });

      return updatedMeteors;
    });

    setRockets((prevRockets) => {
      const updatedRockets = prevRockets.map((rocket) => {
        if (!rocket.isActive) return rocket;

        // Find target meteor
        const targetMeteor = meteors.find((m) => m.id === rocket.targetMeteorId && m.isActive);
        if (!targetMeteor) {
          return { ...rocket, isActive: false };
        }

        // Recalculate direction to always hit target (aggressive homing)
        const direction: [number, number, number] = [
          targetMeteor.position[0] - rocket.position[0],
          targetMeteor.position[1] - rocket.position[1],
          targetMeteor.position[2] - rocket.position[2],
        ];
        const magnitude = Math.sqrt(direction[0] ** 2 + direction[1] ** 2 + direction[2] ** 2);

        // Check if rocket hit meteor (larger hit radius for guaranteed hits)
        if (magnitude < 2) {
          // Hit! Reduce meteor HP
          setMeteors((prev) =>
            prev.map((m) => {
              if (m.id === rocket.targetMeteorId) {
                const newHp = m.hp - 1;
                if (newHp <= 0) {
                  createExplosion(m.position, m.diameter * 1.5);
                  setStats((s) => ({
                    ...s,
                    meteorsDestroyed: s.meteorsDestroyed + 1,
                    score: s.score + Math.floor(m.diameter * 100),
                  }));
                  return { ...m, hp: 0, isActive: false };
                }
                return { ...m, hp: newHp };
              }
              return m;
            })
          );
          return { ...rocket, isActive: false };
        }

        // Update velocity to home in on target with high speed
        const speed = 0.8;
        const normalizedVelocity: [number, number, number] = [
          (direction[0] / magnitude) * speed,
          (direction[1] / magnitude) * speed,
          (direction[2] / magnitude) * speed,
        ];

        // Update rocket position with speed multiplier
        const newPosition: [number, number, number] = [
          rocket.position[0] + normalizedVelocity[0] * adjustedDelta,
          rocket.position[1] + normalizedVelocity[1] * adjustedDelta,
          rocket.position[2] + normalizedVelocity[2] * adjustedDelta,
        ];

        return { ...rocket, position: newPosition, velocity: normalizedVelocity };
      });

      return updatedRockets.filter((r) => r.isActive);
    });

    // NASA MOD: Auto-launch rockets at active meteors
    if (nasaModActive) {
      meteors.forEach((meteor) => {
        if (meteor.isActive && meteor.hp > 0) {
          const rocketsTargetingThis = rockets.filter(
            (r) => r.targetMeteorId === meteor.id && r.isActive
          ).length;
          
          // Launch more rockets if needed (up to HP)
          if (rocketsTargetingThis < meteor.hp) {
            launchRocket(meteor.id, meteor.position);
          }
        }
      });
    }
  }, [meteors, rockets, nasaModActive, simulationSpeed, launchRocket, createExplosion, createCrater]);

  const toggleNasaMod = useCallback(() => {
    setNasaModActive((prev) => !prev);
  }, []);

  const cycleSimulationSpeed = useCallback(() => {
    setSimulationSpeed((prev) => {
      if (prev === 1) return 2;
      if (prev === 2) return 4;
      return 1;
    });
  }, []);

  const restart = useCallback(() => {
    setMeteors([]);
    setRockets([]);
    setCraters([]);
    setExplosions([]);
    setNasaModActive(false);
    setSimulationSpeed(1);
    setStats({
      rocketsLaunched: 0,
      meteorsDestroyed: 0,
      meteorsImpacted: 0,
      totalDamage: 0,
      score: 0,
    });
    nextMeteorId.current = 0;
    nextRocketId.current = 0;
    nextCraterId.current = 0;
    nextExplosionId.current = 0;
  }, []);

  return {
    meteors,
    rockets,
    craters,
    explosions,
    nasaModActive,
    simulationSpeed,
    stats,
    launchMeteor,
    updateSimulation,
    toggleNasaMod,
    cycleSimulationSpeed,
    restart,
  };
}
