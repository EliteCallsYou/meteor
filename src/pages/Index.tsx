import { useEffect, useState, useRef } from 'react';
import { Eye } from 'lucide-react';
import { Scene3D } from '@/components/Scene3D';
import { MeteorPanel } from '@/components/MeteorPanel';
import { StatsPanel } from '@/components/StatsPanel';
import { ControlPanel } from '@/components/ControlPanel';
import { useSimulation } from '@/hooks/useSimulation';

const Index = () => {
  const {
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
  } = useSimulation();

  const [uiVisible, setUiVisible] = useState(true);
  const lastTimeRef = useRef(Date.now());

  // Animation loop
  useEffect(() => {
    const animate = () => {
      const now = Date.now();
      const deltaTime = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      updateSimulation(deltaTime);
      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [updateSimulation]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* Title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 glass-panel px-6 py-3">
        <h1 className="text-3xl font-bold text-primary text-glow-cyan">
          METEOR MADNESS
        </h1>
        <p className="text-xs text-muted-foreground text-center mt-1">
          Interactive 3D Impact Simulation
        </p>
      </div>

      {/* 3D Scene */}
      <Scene3D
        meteors={meteors}
        rockets={rockets}
        craters={craters}
        explosions={explosions}
      />

      {/* UI Panels */}
      {uiVisible && (
        <>
          {/* Meteor Selection - Left */}
          <div className="absolute top-24 left-4 z-10">
            <MeteorPanel onLaunchMeteor={launchMeteor} />
          </div>

          {/* Stats - Right */}
          <div className="absolute top-24 right-4 z-10">
            <StatsPanel meteors={meteors} stats={stats} />
          </div>

          {/* Controls - Bottom Center */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
            <ControlPanel
              nasaModActive={nasaModActive}
              simulationSpeed={simulationSpeed}
              uiVisible={uiVisible}
              onToggleNasaMod={toggleNasaMod}
              onCycleSpeed={cycleSimulationSpeed}
              onToggleUI={() => setUiVisible(!uiVisible)}
              onRestart={restart}
            />
          </div>
        </>
      )}

      {/* UI Toggle when hidden */}
      {!uiVisible && (
        <button
          onClick={() => setUiVisible(true)}
          className="absolute top-4 right-4 z-10 glass-panel p-3 hover:glow-cyan transition-all"
        >
          <Eye className="w-5 h-5 text-primary" />
        </button>
      )}
    </div>
  );
};

export default Index;
