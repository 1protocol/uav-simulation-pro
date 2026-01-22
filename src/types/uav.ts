export interface UAVPerformance {
  maxAltitude: number;
  endurance: number;
  maxSpeed: number;
}

export interface UAVModel {
  id: string;
  name: string;
  modelPath: string;
  performance: UAVPerformance;
}
