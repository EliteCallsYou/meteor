export interface Meteor {
  id: string;
  name: string;
  diameter: number; // km
  speed: number; // km/s
  density: number; // g/cm³
  hazardLevel: 'Low' | 'Medium' | 'High' | 'Extreme';
  hp: number;
  maxHp: number;
  position: [number, number, number];
  velocity: [number, number, number];
  isActive: boolean;
  spawnTime: number;
  impactTime?: number;
}

export interface Rocket {
  id: string;
  targetMeteorId: string;
  position: [number, number, number];
  velocity: [number, number, number];
  isActive: boolean;
}

export interface Crater {
  id: string;
  position: [number, number, number];
  size: number;
  timestamp: number;
}

export interface Explosion {
  id: string;
  position: [number, number, number];
  scale: number;
  timestamp: number;
}

export const METEOR_DATABASE: Omit<Meteor, 'id' | 'position' | 'velocity' | 'isActive' | 'spawnTime' | 'hp' | 'maxHp'>[] = [
  { name: 'Apophis', diameter: 0.37, speed: 7.4, density: 3.2, hazardLevel: 'Medium' },
  { name: 'Bennu', diameter: 0.49, speed: 8.1, density: 1.26, hazardLevel: 'Medium' },
  { name: 'Didymos', diameter: 0.78, speed: 9.3, density: 2.17, hazardLevel: 'High' },
  { name: 'Ryugu', diameter: 0.88, speed: 6.8, density: 1.19, hazardLevel: 'Medium' },
  { name: 'Eros', diameter: 16.8, speed: 12.5, density: 2.67, hazardLevel: 'Extreme' },
  { name: 'Itokawa', diameter: 0.33, speed: 5.2, density: 1.9, hazardLevel: 'Low' },
  { name: 'Vesta', diameter: 525, speed: 19.3, density: 3.46, hazardLevel: 'Extreme' },
  { name: 'Psyche', diameter: 226, speed: 15.7, density: 4.2, hazardLevel: 'Extreme' },
  { name: 'Ceres', diameter: 939, speed: 17.9, density: 2.16, hazardLevel: 'Extreme' },
  { name: 'Pallas', diameter: 512, speed: 14.2, density: 2.8, hazardLevel: 'Extreme' },
];

export function calculateImpactEnergy(mass: number, velocity: number): number {
  // E = 0.5 * m * v²
  // Convert to megatons TNT (1 megaton = 4.184e15 J)
  const energyJoules = 0.5 * mass * Math.pow(velocity * 1000, 2);
  return energyJoules / 4.184e15;
}

export function calculateMass(diameter: number, density: number): number {
  // Volume of sphere: (4/3) * π * r³
  // Mass = volume * density
  const radius = (diameter / 2) * 1000; // convert km to m
  const volume = (4 / 3) * Math.PI * Math.pow(radius, 3);
  return volume * density * 1000; // density in kg/m³
}

export function calculateCraterSize(mass: number, velocity: number): number {
  // Simplified crater scaling: D = K * (E^0.25)
  // where K is a constant and E is impact energy
  const energy = calculateImpactEnergy(mass, velocity);
  return Math.pow(energy, 0.25) * 2;
}
