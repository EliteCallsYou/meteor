import { Meteor } from '@/models/Meteor';
import { SimulationStats } from '@/hooks/useSimulation';
import { calculateMass, calculateImpactEnergy } from '@/models/Meteor';
import { Activity, Zap, Target, TrendingUp } from 'lucide-react';

interface StatsPanelProps {
  meteors: Meteor[];
  stats: SimulationStats;
}

export function StatsPanel({ meteors, stats }: StatsPanelProps) {
  const activeMeteor = meteors.find((m) => m.isActive);

  const getTimeToImpact = (meteor: Meteor): string => {
    if (!meteor.isActive) return 'N/A';
    
    const distance = Math.sqrt(
      meteor.position[0] ** 2 + meteor.position[1] ** 2 + meteor.position[2] ** 2
    );
    const speed = Math.sqrt(
      meteor.velocity[0] ** 2 + meteor.velocity[1] ** 2 + meteor.velocity[2] ** 2
    );
    const timeSeconds = (distance - 5) / speed;
    return timeSeconds > 0 ? `${timeSeconds.toFixed(1)}s` : 'IMPACT!';
  };

  return (
    <div className="glass-panel p-4 w-80">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold text-primary text-glow-cyan">Mission Stats</h2>
      </div>

      {activeMeteor ? (
        <div className="space-y-3 mb-6">
          <div className="glass-panel-danger p-3">
            <h3 className="font-bold text-accent mb-2 flex items-center gap-2">
              <Target className="w-4 h-4" />
              Active Threat: {activeMeteor.name}
            </h3>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">HP:</span>
                <span className="text-foreground font-mono">
                  {activeMeteor.hp}/{activeMeteor.maxHp}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Speed:</span>
                <span className="text-foreground font-mono">{activeMeteor.speed} km/s</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Energy:</span>
                <span className="text-foreground font-mono">
                  {calculateImpactEnergy(
                    calculateMass(activeMeteor.diameter, activeMeteor.density),
                    activeMeteor.speed
                  ).toFixed(2)} MT
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Impact in:</span>
                <span className="text-accent font-mono font-bold">
                  {getTimeToImpact(activeMeteor)}
                </span>
              </div>
            </div>

            {/* HP Bar */}
            <div className="mt-3 bg-muted/30 rounded-full h-2 overflow-hidden">
              <div
                className="bg-accent h-full transition-all duration-300 glow-danger"
                style={{
                  width: `${(activeMeteor.hp / activeMeteor.maxHp) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center text-muted-foreground py-6 mb-6">
          <Zap className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No active threats</p>
        </div>
      )}

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-secondary" />
          <h3 className="font-semibold text-secondary">Global Statistics</h3>
        </div>

        <div className="flex justify-between">
          <span className="text-muted-foreground">Rockets Launched:</span>
          <span className="text-primary font-mono">{stats.rocketsLaunched}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">Meteors Destroyed:</span>
          <span className="text-primary font-mono">{stats.meteorsDestroyed}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">Impacts:</span>
          <span className="text-accent font-mono">{stats.meteorsImpacted}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total Damage:</span>
          <span className="text-accent font-mono">{stats.totalDamage.toFixed(2)} MT</span>
        </div>
        
        <div className="flex justify-between pt-2 border-t border-border">
          <span className="text-muted-foreground font-semibold">Score:</span>
          <span className="text-secondary font-mono font-bold text-lg glow-purple">
            {stats.score.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
