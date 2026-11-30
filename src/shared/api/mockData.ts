import { Parcel, SoilCropData, NeighborParcel, ParcelHistoryItem } from '../types/parcel';
import { WeatherStation, RainfallEvent } from '../types/rainfall';
import { DemGridData, SimulationResult, ScenarioComparisonItem } from '../types/simulation';
import { User } from '../types/auth';

export const MOCK_USERS: User[] = [
  { id: 'usr-1', username: 'admin', email: 'admin@agriwater.gob.mx', full_name: 'Ing. Roberto Méndez', role: 'admin' },
  { id: 'usr-2', username: 'tecnico', email: 'tecnico@agriwater.gob.mx', full_name: 'Ing. Agrónomo Carlos Solís', role: 'tecnico' },
  { id: 'usr-3', username: 'analista', email: 'analista@agriwater.gob.mx', full_name: 'Dra. Elena Villatoro (Hidrología)', role: 'analista' },
  { id: 'usr-4', username: 'productor', email: 'productor@agriwater.gob.mx', full_name: 'Don Mateo Gómez (Rancho El Zapote)', role: 'productor' },
  { id: 'usr-5', username: 'consulta', email: 'consulta@agriwater.gob.mx', full_name: 'Lic. Claudia Ruiz (Auditoría)', role: 'consulta' },
];

export const MOCK_PARCELS: Parcel[] = [
  {
    id: 'parc-001',
    name: 'Parcela Santa Anita - Lote A',
    description: 'Terreno de temporal con pendiente sur y susceptibilidad a escurrimientos torrenciales.',
    polygon: {
      type: 'Polygon',
      coordinates: [
        [
          [-93.1250, 16.7550],
          [-93.1180, 16.7565],
          [-93.1165, 16.7505],
          [-93.1240, 16.7490],
          [-93.1250, 16.7550],
        ],
      ],
    },
    area_ha: 34.5,
    perimeter_m: 2380.0,
    elevation_min: 520.0,
    elevation_max: 595.0,
    slope_avg_pct: 12.4,
    soil_type: 'Franco-arcilloso',
    crop_type: 'Maíz de temporal',
    owner_id: 'usr-4',
    created_at: '2026-10-10T08:30:00Z',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Levantamiento Topográfico GNSS RTK',
    },
  },
  {
    id: 'parc-002',
    name: 'Rancho La Esmeralda - Cañaveral 3',
    description: 'Superficie plana cercana a cauce natural con riesgo de anegamiento.',
    polygon: {
      type: 'Polygon',
      coordinates: [
        [
          [-93.1350, 16.7620],
          [-93.1280, 16.7630],
          [-93.1270, 16.7580],
          [-93.1340, 16.7570],
          [-93.1350, 16.7620],
        ],
      ],
    },
    area_ha: 42.8,
    perimeter_m: 2640.0,
    elevation_min: 512.0,
    elevation_max: 535.0,
    slope_avg_pct: 4.2,
    soil_type: 'Arcilloso',
    crop_type: 'Caña de azúcar',
    owner_id: 'usr-4',
    created_at: '2026-10-15T11:00:00Z',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Importación GeoJSON / Catastro Agrícola',
    },
  },
  {
    id: 'parc-003',
    name: 'Finca Los Pinos - Cafetal Alto',
    description: 'Zona de ladera pronunciada con terrazas agrícolas.',
    polygon: {
      type: 'Polygon',
      coordinates: [
        [
          [-93.1420, 16.7450],
          [-93.1360, 16.7460],
          [-93.1350, 16.7400],
          [-93.1410, 16.7390],
          [-93.1420, 16.7450],
        ],
      ],
    },
    area_ha: 28.2,
    perimeter_m: 2120.0,
    elevation_min: 680.0,
    elevation_max: 820.0,
    slope_avg_pct: 24.8,
    soil_type: 'Franco-arenoso',
    crop_type: 'Café bajo sombra',
    owner_id: 'usr-4',
    created_at: '2026-11-01T09:15:00Z',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Vuelo Dron Fotogramétrico',
    },
  },
];

export const MOCK_SOIL_CROPS: Record<string, SoilCropData> = {
  'parc-001': {
    parcel_id: 'parc-001',
    texture: 'franco',
    infiltration_capacity_mm_h: 18.5,
    permeability_class: 'moderada',
    crop_type: 'Maíz de temporal',
    vegetation_cover_pct: 65,
    surface_condition: 'cultivo en hileras',
    agricultural_practice: 'curvas a nivel',
    curve_number_cn: 74,
    updated_at: '2026-11-20T14:00:00Z',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Muestreo de Campo Barrenado a 30cm',
    },
  },
};

export const MOCK_NEIGHBORS: Record<string, NeighborParcel[]> = {
  'parc-001': [
    { id: 'parc-002', name: 'Rancho La Esmeralda - Cañaveral 3', shared_boundary_m: 420.5, drainage_direction_towards_me: false },
    { id: 'parc-col-9', name: 'Ejido Zaragoza - Lote 12', shared_boundary_m: 310.0, drainage_direction_towards_me: true },
  ],
};

export const MOCK_PARCEL_HISTORY: ParcelHistoryItem[] = [
  { id: 'hist-1', parcel_id: 'parc-001', change_type: 'Alta de Terreno', description: 'Registro y delimitación de polígono inicial', changed_by: 'Ing. Carlos Solís', timestamp: '2026-10-10T08:30:00Z' },
  { id: 'hist-2', parcel_id: 'parc-001', change_type: 'Actualización Agronómica', description: 'Ingreso de textura franco y prácticas de curvas a nivel (CN=74)', changed_by: 'Ing. Carlos Solís', timestamp: '2026-11-20T14:00:00Z' },
];

export const MOCK_WEATHER_STATIONS: WeatherStation[] = [
  { id: 'est-01', name: 'Estación Central Valle Central', code: 'SMN-CHI-04', latitude: 16.7525, longitude: -93.1215, altitude_masl: 540, is_active: true },
  { id: 'est-02', name: 'Estación La Selva Alta', code: 'SMN-CHI-12', latitude: 16.7410, longitude: -93.1380, altitude_masl: 750, is_active: true },
  { id: 'est-03', name: 'Estación Automática Suchiapa', code: 'EMAS-SUCH-01', latitude: 16.7610, longitude: -93.1300, altitude_masl: 518, is_active: true },
];

export const MOCK_RAINFALL_EVENTS: RainfallEvent[] = [
  {
    id: 'rain-01',
    station_id: 'est-01',
    parcel_id: 'parc-001',
    precipitation_mm: 72.5,
    intensity_mm_h: 36.25,
    duration_hours: 2.0,
    start_time: '2026-10-18T15:00:00Z',
    end_time: '2026-10-18T17:00:00Z',
    station_name: 'Estación Central Valle Central',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Pluviómetro Campbell Scientific',
    },
  },
  {
    id: 'rain-02',
    station_id: 'est-01',
    parcel_id: 'parc-001',
    precipitation_mm: 110.0,
    intensity_mm_h: 55.0,
    duration_hours: 2.0,
    start_time: '2026-11-04T13:30:00Z',
    end_time: '2026-11-04T15:30:00Z',
    station_name: 'Estación Central Valle Central',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Evento Torrencial Frente Frío #8',
    },
  },
  {
    id: 'rain-03',
    station_id: 'est-02',
    parcel_id: 'parc-003',
    precipitation_mm: 35.0,
    intensity_mm_h: 17.5,
    duration_hours: 2.0,
    start_time: '2026-11-12T18:00:00Z',
    end_time: '2026-11-12T20:00:00Z',
    station_name: 'Estación La Selva Alta',
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Pluviograma Digital',
    },
  },
];

// Generate 128x128 DEM grid
export const generateMockDem = (parcelId: string): DemGridData => {
  const size = 128;
  const elevationGrid: number[][] = [];
  const slopeGrid: number[][] = [];
  const depressionMask: boolean[][] = [];

  const baseElevation = parcelId === 'parc-003' ? 700 : 530;
  const heightVariation = parcelId === 'parc-003' ? 120 : 65;

  for (let y = 0; y < size; y++) {
    const rowElev: number[] = [];
    const rowSlope: number[] = [];
    const rowDep: boolean[] = [];

    for (let x = 0; x < size; x++) {
      const nx = x / size - 0.5;
      const ny = y / size - 0.5;

      // Realistic topography: slope + valley channel + hill
      const hill = Math.exp(-(nx * nx * 8 + ny * ny * 8)) * 30;
      const valley = -Math.cos(nx * Math.PI * 2) * 15;
      const mainSlope = ny * heightVariation;
      const noise = (Math.sin(x * 0.4) * Math.cos(y * 0.4)) * 2.5;

      const elev = Number((baseElevation + mainSlope + hill + valley + noise).toFixed(2));
      const slope = Number((Math.abs(Math.sin(nx * 3) * 18) + (ny + 0.5) * 8).toFixed(1));
      const isDepression = elev < baseElevation - 10 && slope < 3;

      rowElev.push(elev);
      rowSlope.push(slope);
      rowDep.push(isDepression);
    }
    elevationGrid.push(rowElev);
    slopeGrid.push(rowSlope);
    depressionMask.push(rowDep);
  }

  return {
    parcel_id: parcelId,
    resolution: '128x128',
    bounds: {
      min_x: -93.1250,
      max_x: -93.1165,
      min_y: 16.7490,
      max_y: 16.7565,
    },
    elevation_grid: elevationGrid,
    slope_grid: slopeGrid,
    depression_mask: depressionMask,
    min_elevation: baseElevation - 15,
    max_elevation: baseElevation + heightVariation + 25,
    metadata: {
      type: 'MEDIDO',
      verified: true,
      source: 'Malla DEM 128x128 remuestreada (WhiteboxTools / GeoTIFF)',
    },
  };
};

export const MOCK_SIMULATION_RESULT: SimulationResult = {
  simulation_id: 'sim-20261129-01',
  parcel_id: 'parc-001',
  parcel_name: 'Parcela Santa Anita - Lote A',
  method: 'AMBOS',
  date: '2026-11-29T18:00:00Z',
  rainfall_p_mm: 72.5,
  rainfall_intensity_mm_h: 36.25,
  duration_hours: 2.0,
  metadata: {
    type: 'ESTIMADO_MODELADO',
    verified: false,
    source: 'Modelo Matemático SCS-CN + Método Racional (PySheds)',
  },
  scs_cn: {
    cn: 74,
    retention_s_mm: 89.24,
    initial_abstraction_ia_mm: 17.85,
    runoff_depth_q_mm: 28.46,
    total_volume_runoff_m3: 9818.7,
    total_volume_infiltrated_m3: 15193.8,
  },
  rational: {
    runoff_coefficient_c: 0.39,
    intensity_mm_h: 36.25,
    area_ha: 34.5,
    peak_flow_qp_m3_s: 1.354,
  },
  risk_zones: {
    flood_susceptibility_ha: 6.8,
    erosion_susceptibility_ha: 5.4,
    levels: {
      muy_alto: 2.1,
      alto: 4.7,
      moderado: 9.2,
      bajo: 18.5,
    },
  },
};

export const MOCK_SCENARIOS: ScenarioComparisonItem[] = [
  {
    scenario_name: 'Escenario 1: Lluvia Leve / Baja Intensidad',
    intensity_level: 'Baja',
    precipitation_mm: 25.0,
    intensity_mm_h: 12.5,
    runoff_q_mm: 2.45,
    runoff_volume_m3: 845.2,
    infiltrated_volume_m3: 7779.8,
    peak_flow_m3_s: 0.467,
    flood_area_ha: 0.8,
  },
  {
    scenario_name: 'Escenario 2: Tormenta Media / Periodo Retorno 5 años',
    intensity_level: 'Media',
    precipitation_mm: 72.5,
    intensity_mm_h: 36.25,
    runoff_q_mm: 28.46,
    runoff_volume_m3: 9818.7,
    infiltrated_volume_m3: 15193.8,
    peak_flow_m3_s: 1.354,
    flood_area_ha: 6.8,
  },
  {
    scenario_name: 'Escenario 3: Tormenta Extraordinaria / Alta Intensidad',
    intensity_level: 'Alta',
    precipitation_mm: 120.0,
    intensity_mm_h: 60.0,
    runoff_q_mm: 64.12,
    runoff_volume_m3: 22121.4,
    infiltrated_volume_m3: 19278.6,
    peak_flow_m3_s: 2.241,
    flood_area_ha: 14.3,
  },
];
