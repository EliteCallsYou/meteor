import { Button } from './ui/button';
import { Shield, RotateCcw, EyeOff, Eye, Gauge } from 'lucide-react';

interface ControlPanelProps {
  nasaModActive: boolean;
  simulationSpeed: number;
  uiVisible: boolean;
  onToggleNasaMod: () => void;
  onCycleSpeed: () => void;
  onToggleUI: () => void;
  onRestart: () => void;
}

export function ControlPanel({
  nasaModActive,
  simulationSpeed,
  uiVisible,
  onToggleNasaMod,
  onCycleSpeed,
  onToggleUI,
  onRestart,
}: ControlPanelProps) {
  return (
    <div className="glass-panel p-4 flex gap-3">
      <Button
        onClick={onToggleNasaMod}
        variant={nasaModActive ? 'default' : 'outline'}
        className={nasaModActive ? 'glow-cyan' : ''}
      >
        <Shield className="w-4 h-4 mr-2" />
        NASA MOD {nasaModActive ? 'ON' : 'OFF'}
      </Button>

      <Button 
        onClick={onCycleSpeed} 
        variant="outline"
        className={simulationSpeed > 1 ? 'border-secondary text-secondary' : ''}
      >
        <Gauge className="w-4 h-4 mr-2" />
        Speed {simulationSpeed}x
      </Button>

      <Button onClick={onToggleUI} variant="outline">
        {uiVisible ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
        {uiVisible ? 'Hide UI' : 'Show UI'}
      </Button>

      <Button onClick={onRestart} variant="outline">
        <RotateCcw className="w-4 h-4 mr-2" />
        Restart
      </Button>

      <Button onClick={onRestart} variant="outline">
        <a href="https://t.me/meteor_madness_bot">
        Telegram
        </a>
      </Button>
    </div>
  );
}
