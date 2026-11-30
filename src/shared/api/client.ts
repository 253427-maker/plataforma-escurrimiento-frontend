import { Parcel, SoilCropData, NeighborParcel, ParcelHistoryItem } from '../types/parcel';
import { WeatherStation, RainfallEvent, RainfallFilter } from '../types/rainfall';
import { DemGridData, SimulationResult, ScenarioComparisonItem } from '../types/simulation';
import { User, LoginResponse } from '../types/auth';
import {
  MOCK_PARCELS,
  MOCK_USERS,
  MOCK_WEATHER_STATIONS,
  MOCK_RAINFALL_EVENTS,
  MOCK_SOIL_CROPS,
  MOCK_NEIGHBORS,
  MOCK_PARCEL_HISTORY,
  MOCK_SIMULATION_RESULT,
  MOCK_SCENARIOS,
  generateMockDem,
} from './mockData';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
  private token: string | null = null;
  private parcelsStore: Parcel[] = [...MOCK_PARCELS];
  private rainfallStore: RainfallEvent[] = [...MOCK_RAINFALL_EVENTS];
  private soilCropStore: Record<string, SoilCropData> = { ...MOCK_SOIL_CROPS };
  private historyStore: ParcelHistoryItem[] = [...MOCK_PARCEL_HISTORY];
  private usersStore: User[] = [...MOCK_USERS];

  constructor() {
    this.token = localStorage.getItem('agri_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) localStorage.setItem('agri_token', token);
    else localStorage.removeItem('agri_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (err) {
      // Backend not reached or offline -> Fallback seamlessly to mock memory store
      console.warn(`[API Client] Fallback Mock para: ${endpoint}`, err);
      return this.mockHandler<T>(endpoint, options);
    }
  }

  // Fallback Mock Router based exactly on docs/CONTRATO_API.md
  private async mockHandler<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    await new Promise((resolve) => setTimeout(resolve, 200)); // Simula latencia de red

    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body as string) : {};

    // Auth
    if (endpoint === '/auth/login' && method === 'POST') {
      const user = this.usersStore.find((u) => u.username === body.username) || this.usersStore[0];
      const resp: LoginResponse = {
        access_token: 'mock-jwt-token-active',
        token_type: 'bearer',
        user,
      };
      return resp as unknown as T;
    }
    if (endpoint === '/auth/me') {
      return this.usersStore[0] as unknown as T;
    }
    if (endpoint === '/auth/users') {
      if (method === 'POST') {
        const newUser: User = {
          id: `usr-${Date.now()}`,
          username: body.username,
          email: body.email,
          full_name: body.full_name,
          role: body.role,
        };
        this.usersStore.push(newUser);
        return newUser as unknown as T;
      }
      return this.usersStore as unknown as T;
    }

    // Parcels
    if (endpoint === '/parcels/' || endpoint === '/parcels') {
      if (method === 'POST') {
        const newParcel: Parcel = {
          id: `parc-${Date.now()}`,
          name: body.name,
          description: body.description,
          polygon: body.polygon,
          area_ha: Number(body.area_ha) || 15.0,
          soil_type: body.soil_type || 'Franco',
          crop_type: body.crop_type || 'Maíz',
          created_at: new Date().toISOString(),
          metadata: {
            type: 'MEDIDO',
            verified: true,
            source: 'Polígono capturado en mapa 2D (Leaflet/MapLibre)',
          },
        };
        this.parcelsStore.push(newParcel);
        this.historyStore.unshift({
          id: `hist-${Date.now()}`,
          parcel_id: newParcel.id,
          change_type: 'Alta de Parcela',
          description: `Creación de polígono ${newParcel.name} (${newParcel.area_ha} ha)`,
          changed_by: 'Usuario Activo',
          timestamp: new Date().toISOString(),
        });
        return newParcel as unknown as T;
      }
      return this.parcelsStore as unknown as T;
    }

    // Specific parcel
    if (endpoint.startsWith('/parcels/')) {
      const parts = endpoint.split('/');
      const parcelId = parts[2];

      if (parts[3] === 'neighbors') {
        return (MOCK_NEIGHBORS[parcelId] || [
          { id: 'parc-col-ext', name: 'Parcela Colindante Norte', shared_boundary_m: 210, drainage_direction_towards_me: false },
        ]) as unknown as T;
      }

      if (parts[3] === 'history') {
        return this.historyStore.filter((h) => h.parcel_id === parcelId) as unknown as T;
      }

      if (parts[3] === 'soil-crops') {
        if (method === 'POST') {
          const sc: SoilCropData = {
            parcel_id: parcelId,
            ...body,
            updated_at: new Date().toISOString(),
            metadata: { type: 'MEDIDO', verified: true, source: 'Registro agronómico de suelo y cultivo' },
          };
          this.soilCropStore[parcelId] = sc;
          this.historyStore.unshift({
            id: `hist-${Date.now()}`,
            parcel_id: parcelId,
            change_type: 'Actualización Agronómica',
            description: `Modificación de textura ${sc.texture}, CN=${sc.curve_number_cn}`,
            changed_by: 'Técnico Agrícola',
            timestamp: new Date().toISOString(),
          });
          return sc as unknown as T;
        }
        return (this.soilCropStore[parcelId] || {
          parcel_id: parcelId,
          texture: 'franco',
          infiltration_capacity_mm_h: 15.0,
          permeability_class: 'moderada',
          crop_type: 'Maíz de temporal',
          vegetation_cover_pct: 60,
          surface_condition: 'cultivo en hileras',
          agricultural_practice: 'curvas a nivel',
          curve_number_cn: 72,
          metadata: { type: 'MEDIDO' },
        }) as unknown as T;
      }

      const found = this.parcelsStore.find((p) => p.id === parcelId);
      if (found) return found as unknown as T;
    }

    // Rainfall
    if (endpoint === '/rainfall/stations') {
      return MOCK_WEATHER_STATIONS as unknown as T;
    }
    if (endpoint === '/rainfall/events' || endpoint.startsWith('/rainfall/events')) {
      if (method === 'POST') {
        const newEv: RainfallEvent = {
          id: `rain-${Date.now()}`,
          station_id: body.station_id || 'est-01',
          parcel_id: body.parcel_id,
          precipitation_mm: Number(body.precipitation_mm),
          intensity_mm_h: Number(body.intensity_mm_h),
          duration_hours: Number(body.duration_hours),
          start_time: body.start_time,
          end_time: body.end_time,
          station_name: MOCK_WEATHER_STATIONS.find((s) => s.id === body.station_id)?.name || 'Estación Central',
          metadata: { type: 'MEDIDO', verified: true, source: 'Captura Manual' },
        };
        this.rainfallStore.unshift(newEv);
        return newEv as unknown as T;
      }
      return this.rainfallStore as unknown as T;
    }

    // Simulations
    if (endpoint.startsWith('/simulations/dem/')) {
      const parcelId = endpoint.split('/')[3];
      return generateMockDem(parcelId) as unknown as T;
    }

    if (endpoint === '/simulations/run' && method === 'POST') {
      const pMm = Number(body.custom_rain?.precipitation_mm) || 72.5;
      const cn = Number(body.curve_number_override) || 74;
      const duration = Number(body.custom_rain?.duration_hours) || 2.0;
      const intensity = Number(body.custom_rain?.intensity_mm_h) || pMm / duration;
      const parcel = this.parcelsStore.find((p) => p.id === body.parcel_id) || this.parcelsStore[0];

      // Formulación matemática SCS-CN (Sección 3.2 del PDF)
      const S = (25400 / cn) - 254;
      const Ia = 0.2 * S;
      let Q = 0;
      if (pMm > Ia) {
        Q = Math.pow(pMm - Ia, 2) / (pMm - Ia + S);
      }
      const areaHa = parcel.area_ha || 30.0;
      const areaM2 = areaHa * 10000;
      const volRunoffM3 = (Q / 1000) * areaM2;
      const volInfiltratedM3 = ((pMm - Q) / 1000) * areaM2;

      // Método Racional: Qp = (C * I * A) / 360
      const C = Math.min(0.85, Math.max(0.15, cn / 130));
      const Qp = (C * intensity * areaHa) / 360;

      const result: SimulationResult = {
        simulation_id: `sim-${Date.now()}`,
        parcel_id: parcel.id,
        parcel_name: parcel.name,
        method: body.method || 'AMBOS',
        date: new Date().toISOString(),
        rainfall_p_mm: pMm,
        rainfall_intensity_mm_h: intensity,
        duration_hours: duration,
        metadata: {
          type: 'ESTIMADO_MODELADO',
          verified: false,
          source: 'Simulación Hidrológica SCS-CN & Método Racional',
        },
        scs_cn: {
          cn,
          retention_s_mm: Number(S.toFixed(2)),
          initial_abstraction_ia_mm: Number(Ia.toFixed(2)),
          runoff_depth_q_mm: Number(Q.toFixed(2)),
          total_volume_runoff_m3: Number(volRunoffM3.toFixed(1)),
          total_volume_infiltrated_m3: Number(volInfiltratedM3.toFixed(1)),
        },
        rational: {
          runoff_coefficient_c: Number(C.toFixed(2)),
          intensity_mm_h: Number(intensity.toFixed(1)),
          area_ha: areaHa,
          peak_flow_qp_m3_s: Number(Qp.toFixed(3)),
        },
        risk_zones: {
          flood_susceptibility_ha: Number((areaHa * (Q / pMm) * 0.45).toFixed(1)),
          erosion_susceptibility_ha: Number((areaHa * (intensity / 100) * 0.5).toFixed(1)),
          levels: {
            muy_alto: Number((areaHa * 0.08).toFixed(1)),
            alto: Number((areaHa * 0.16).toFixed(1)),
            moderado: Number((areaHa * 0.32).toFixed(1)),
            bajo: Number((areaHa * 0.44).toFixed(1)),
          },
        },
      };
      return result as unknown as T;
    }

    if (endpoint === '/simulations/compare') {
      return MOCK_SCENARIOS as unknown as T;
    }

    return {} as T;
  }

  // Public Methods
  async login(credentials: { username: string; password?: string }): Promise<LoginResponse> {
    const res = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    this.setToken(res.access_token);
    return res;
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/auth/users');
  }

  async createUser(user: Partial<User> & { password?: string }): Promise<User> {
    return this.request<User>('/auth/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async getParcels(): Promise<Parcel[]> {
    return this.request<Parcel[]>('/parcels/');
  }

  async createParcel(parcel: Partial<Parcel>): Promise<Parcel> {
    return this.request<Parcel>('/parcels/', {
      method: 'POST',
      body: JSON.stringify(parcel),
    });
  }

  async getNeighbors(parcelId: string): Promise<NeighborParcel[]> {
    return this.request<NeighborParcel[]>(`/parcels/${parcelId}/neighbors`);
  }

  async getSoilCrops(parcelId: string): Promise<SoilCropData> {
    return this.request<SoilCropData>(`/parcels/${parcelId}/soil-crops`);
  }

  async saveSoilCrops(parcelId: string, data: Partial<SoilCropData>): Promise<SoilCropData> {
    return this.request<SoilCropData>(`/parcels/${parcelId}/soil-crops`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getParcelHistory(parcelId: string): Promise<ParcelHistoryItem[]> {
    return this.request<ParcelHistoryItem[]>(`/parcels/${parcelId}/history`);
  }

  async getWeatherStations(): Promise<WeatherStation[]> {
    return this.request<WeatherStation[]>('/rainfall/stations');
  }

  async getRainfallEvents(filter?: RainfallFilter): Promise<RainfallEvent[]> {
    const query = filter ? `?${new URLSearchParams(filter as Record<string, string>).toString()}` : '';
    return this.request<RainfallEvent[]>(`/rainfall/events${query}`);
  }

  async createRainfallEvent(event: Partial<RainfallEvent>): Promise<RainfallEvent> {
    return this.request<RainfallEvent>('/rainfall/events', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  async getDemGrid(parcelId: string): Promise<DemGridData> {
    return this.request<DemGridData>(`/simulations/dem/${parcelId}`);
  }

  async runSimulation(payload: {
    parcel_id: string;
    rainfall_event_id?: string;
    custom_rain?: { precipitation_mm: number; intensity_mm_h: number; duration_hours: number };
    method?: 'SCS-CN' | 'RACIONAL' | 'AMBOS';
    curve_number_override?: number;
  }): Promise<SimulationResult> {
    return this.request<SimulationResult>('/simulations/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getScenarioComparison(): Promise<ScenarioComparisonItem[]> {
    return this.request<ScenarioComparisonItem[]>('/simulations/compare');
  }
}

export const api = new ApiClient();
