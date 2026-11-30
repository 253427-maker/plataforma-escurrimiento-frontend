import { ParcelMetadata } from './parcel';

export interface DemBounds {
  min_x: number;
  max_x: number;
  min_y: number;
  max_y: number;
}

export interface DemGridData {
  parcel_id: string;
  resolution: string; // "128x128"
  bounds: DemBounds;
  elevation_grid: number[][]; // 128x128
  slope_grid: number[][];     // 128x128 in degrees or %
  depression_mask: boolean[][];
  min_elevation: number;
  max_elevation: number;
  metadata: ParcelMetadata;
}

export interface ScsCnResult {
  cn: number;
  retention_s_mm: number;
  initial_abstraction_ia_mm: number;
  runoff_depth_q_mm: number;
  total_volume_runoff_m3: number;
  total_volume_infiltrated_m3: number;
}

export interface RationalResult {
  runoff_coefficient_c: number;
  intensity_mm_h: number;
  area_ha: number;
  peak_flow_qp_m3_s: number;
}

export interface RiskLevels {
  muy_alto: number; // ha
  alto: number;     // ha
  moderado: number; // ha
  bajo: number;     // ha
}

export interface SimulationResult {
  simulation_id: string;
  parcel_id: string;
  parcel_name: string;
  method: 'SCS-CN' | 'RACIONAL' | 'AMBOS';
  date: string;
  rainfall_p_mm: number;
  rainfall_intensity_mm_h: number;
  duration_hours: number;
  metadata: ParcelMetadata;
  scs_cn?: ScsCnResult;
  rational?: RationalResult;
  risk_zones?: {
    flood_susceptibility_ha: number;
    erosion_susceptibility_ha: number;
    levels: RiskLevels;
  };
}

export interface ScenarioComparisonItem {
  scenario_name: string;
  intensity_level: 'Baja' | 'Media' | 'Alta';
  precipitation_mm: number;
  intensity_mm_h: number;
  runoff_q_mm: number;
  runoff_volume_m3: number;
  infiltrated_volume_m3: number;
  peak_flow_m3_s: number;
  flood_area_ha: number;
}
