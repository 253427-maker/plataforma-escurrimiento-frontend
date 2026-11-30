export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: number[][][]; // [ [ [lng, lat], [lng, lat], ... ] ]
}

export interface ParcelMetadata {
  type: 'MEDIDO' | 'ESTIMADO_MODELADO';
  verified?: boolean;
  source?: string;
}

export interface Parcel {
  id: string;
  name: string;
  description?: string;
  polygon: GeoJSONPolygon;
  area_ha: number;
  perimeter_m?: number;
  elevation_min?: number;
  elevation_max?: number;
  slope_avg_pct?: number;
  soil_type?: string;
  crop_type?: string;
  owner_id?: string;
  created_at: string;
  metadata: ParcelMetadata;
}

export type SoilTexture = 'arenoso' | 'arcilloso' | 'limoso' | 'franco';
export type PermeabilityClass = 'alta' | 'moderada' | 'lenta' | 'muy lenta';
export type SurfaceCondition = 'suelo desnudo' | 'vegetacion densa' | 'camino' | 'cultivo en hileras';
export type AgriculturalPractice = 'curvas a nivel' | 'terrazas' | 'labranza convencional' | 'sin labranza';

export interface SoilCropData {
  id?: string;
  parcel_id: string;
  texture: SoilTexture;
  infiltration_capacity_mm_h: number;
  permeability_class: PermeabilityClass;
  crop_type: string;
  vegetation_cover_pct: number;
  surface_condition: SurfaceCondition;
  agricultural_practice: AgriculturalPractice;
  curve_number_cn: number;
  updated_at?: string;
  metadata?: ParcelMetadata;
}

export interface ParcelHistoryItem {
  id: string;
  parcel_id: string;
  change_type: string;
  description: string;
  changed_by: string;
  timestamp: string;
}

export interface NeighborParcel {
  id: string;
  name: string;
  shared_boundary_m: number;
  drainage_direction_towards_me: boolean;
}
