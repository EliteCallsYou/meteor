import { METEOR_DATABASE } from '@/models/Meteor';
import { Button } from './ui/button';
import { Rocket } from 'lucide-react';

interface MeteorPanelProps {
  onLaunchMeteor: (meteorData: typeof METEOR_DATABASE[0]) => void;
}

export function MeteorPanel({ onLaunchMeteor }: MeteorPanelProps) {
  const getHazardColor = (level: string) => {
    switch (level) {
      case 'Low':
        return 'text-muted-foreground';
      case 'Medium':
        return 'text-secondary';
      case 'High':
        return 'text-accent';
      case 'Extreme':
        return 'text-destructive';
      default:
        return 'text-foreground';
    }
  };

  return (
    <div className="glass-panel p-4 w-80 max-h-[80vh] overflow-y-auto">
      <div className="flex items-center gap-2 mb-4">
        <Rocket className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold text-primary text-glow-cyan">Meteor Selection</h2>
      </div>
      
      <div className="space-y-2">
        {METEOR_DATABASE.map((meteor, index) => (
          <button
            key={index}
            onClick={() => onLaunchMeteor(meteor)}
            className="w-full glass-panel p-3 hover:border-primary/50 transition-all hover:glow-cyan text-left group"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                {meteor.name}
              </h3>
              <span className={`text-xs font-bold ${getHazardColor(meteor.hazardLevel)}`}>
                {meteor.hazardLevel}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div>Ø {meteor.diameter.toFixed(2)} km</div>
              <div>{meteor.speed.toFixed(1)} km/s</div>
              <div>ρ {meteor.density.toFixed(2)} g/cm³</div>
              <div>HP: {Math.floor(meteor.density * 10)}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
