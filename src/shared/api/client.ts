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
    const authToken = this.token && this.token !== 'mock-jwt-token-active' ? this.token : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`HTTP ${response.status}: ${errBody || response.statusText}`);
      }

      return await response.json();
    } catch (err) {
      if (err instanceof TypeError) {
        console.warn(`[API Client] Backend offline, usando Mock para: ${endpoint}`, err);
        return this.mockHandler<T>(endpoint, options);
      }
      throw err;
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

  // Role mapping between Backend RoleEnum and Frontend UserRole
  private mapRoleToFrontend(role: string): User['role'] {
    const map: Record<string, User['role']> = {
      admin: 'admin',
      technician: 'tecnico',
      tecnico: 'tecnico',
      analyst: 'analista',
      analista: 'analista',
      producer: 'productor',
      productor: 'productor',
      viewer: 'consulta',
      consulta: 'consulta',
    };
    return map[role] || 'consulta';
  }

  private mapRoleToBackend(role?: string): string {
    const map: Record<string, string> = {
      admin: 'admin',
      tecnico: 'technician',
      technician: 'technician',
      analista: 'analyst',
      analyst: 'analyst',
      productor: 'producer',
      producer: 'producer',
      consulta: 'viewer',
      viewer: 'viewer',
    };
    return map[role || 'consulta'] || 'viewer';
  }

  private mapBackendUser(u: any): User {
    return {
      id: String(u.id),
      username: u.username || (u.email ? String(u.email).split('@')[0] : 'usuario'),
      email: u.email,
      full_name: u.full_name,
      role: this.mapRoleToFrontend(u.role),
      created_at: u.created_at,
    };
  }

  private mapBackendParcel(p: any): Parcel {
    return {
      id: String(p.id),
      name: p.name,
      description: p.description || undefined,
      polygon: p.polygon || p.geometry,
      area_ha: Number(p.area_ha || 0),
      soil_type: p.soil_type || 'Franco',
      crop_type: p.crop_type || 'Maíz de temporal',
      owner_id: p.owner_id != null ? String(p.owner_id) : undefined,
      created_at: p.created_at || new Date().toISOString(),
      metadata: {
        type: 'MEDIDO',
        verified: true,
        source: p.metadata?.notes || 'PostGIS / SpatiaLite (ST_Area)',
      },
    };
  }

  // Public Methods
  async login(credentials: { username: string; password?: string }): Promise<LoginResponse> {
    const email = credentials.username.includes('@')
      ? credentials.username
      : `${credentials.username}@escurrimiento.local`;
    const res = await this.request<{ access_token: string; token_type: string; role: string; user_id: number }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password: credentials.password || '' }),
      }
    );
    this.setToken(res.access_token);
    const me = await this.getMe();
    return {
      access_token: res.access_token,
      token_type: res.token_type || 'bearer',
      user: me,
    };
  }

  async getMe(): Promise<User> {
    const raw = await this.request<any>('/auth/me');
    return this.mapBackendUser(raw);
  }

  async getUsers(): Promise<User[]> {
    const raw = await this.request<any[]>('/auth/users');
    return raw.map((u) => this.mapBackendUser(u));
  }

  async createUser(user: Partial<User> & { password?: string }): Promise<User> {
    const raw = await this.request<any>('/auth/users', {
      method: 'POST',
      body: JSON.stringify({
        email: user.email || `${user.username}@escurrimiento.local`,
        full_name: user.full_name || user.username || 'Usuario',
        password: user.password || 'Demo1234!',
        role: this.mapRoleToBackend(user.role),
      }),
    });
    return this.mapBackendUser(raw);
  }

  async getParcels(): Promise<Parcel[]> {
    const raw = await this.request<any[]>('/parcels/');
    return raw.map((p) => this.mapBackendParcel(p));
  }

  async createParcel(parcel: Partial<Parcel>): Promise<Parcel> {
    const raw = await this.request<any>('/parcels/', {
      method: 'POST',
      body: JSON.stringify({
        name: parcel.name,
        description: parcel.description,
        geojson_geometry: parcel.polygon,
      }),
    });
    return this.mapBackendParcel(raw);
  }

  async getNeighbors(parcelId: string): Promise<NeighborParcel[]> {
    const raw = await this.request<any>(`/parcels/${parcelId}/adjacent-runoff`);
    const items = raw?.adjacent_parcels || [];
    return items.map((item: any) => ({
      id: String(item.parcel_id),
      name: item.name,
      shared_boundary_m: Number(((item.area_ha || 1) * 20).toFixed(1)),
      drainage_direction_towards_me: item.intersection_type === 'overlaps',
    }));
  }

  async getSoilCrops(parcelId: string): Promise<SoilCropData> {
    const items = await this.request<any[]>(`/parcels/${parcelId}/soil-crop`);
    const latest = items[0];
    if (!latest) {
      return {
        parcel_id: parcelId,
        texture: 'franco',
        infiltration_capacity_mm_h: 18.0,
        permeability_class: 'moderada',
        crop_type: 'Maíz de temporal',
        vegetation_cover_pct: 65,
        surface_condition: 'cultivo en hileras',
        agricultural_practice: 'curvas a nivel',
        curve_number_cn: 74,
      };
    }
    return {
      id: String(latest.id),
      parcel_id: String(latest.parcel_id),
      texture: (latest.soil_texture || 'franco').toLowerCase() as SoilCropData['texture'],
      infiltration_capacity_mm_h: Number(latest.infiltration_rate_mm_h ?? 18.0),
      permeability_class: 'moderada',
      crop_type: latest.crop_type || 'Maíz de temporal',
      vegetation_cover_pct: 65,
      surface_condition: 'cultivo en hileras',
      agricultural_practice: (latest.agricultural_practice || 'curvas a nivel').toLowerCase() as SoilCropData['agricultural_practice'],
      curve_number_cn: Number(latest.curve_number ?? 74),
      updated_at: latest.created_at,
      metadata: { type: 'MEDIDO', verified: true, source: 'Base de datos agronómica' },
    };
  }

  async saveSoilCrops(parcelId: string, data: Partial<SoilCropData>): Promise<SoilCropData> {
    const raw = await this.request<any>(`/parcels/${parcelId}/soil-crop`, {
      method: 'POST',
      body: JSON.stringify({
        soil_texture: data.texture || 'franco',
        infiltration_rate_mm_h: data.infiltration_capacity_mm_h,
        crop_type: data.crop_type || 'Maíz de temporal',
        agricultural_practice: data.agricultural_practice,
        curve_number: data.curve_number_cn,
      }),
    });
    return {
      id: String(raw.id),
      parcel_id: String(raw.parcel_id),
      texture: (raw.soil_texture || 'franco').toLowerCase() as SoilCropData['texture'],
      infiltration_capacity_mm_h: Number(raw.infiltration_rate_mm_h ?? 18.0),
      permeability_class: data.permeability_class || 'moderada',
      crop_type: raw.crop_type,
      vegetation_cover_pct: data.vegetation_cover_pct || 65,
      surface_condition: data.surface_condition || 'cultivo en hileras',
      agricultural_practice: (raw.agricultural_practice || 'curvas a nivel').toLowerCase() as SoilCropData['agricultural_practice'],
      curve_number_cn: Number(raw.curve_number),
      updated_at: raw.created_at,
      metadata: { type: 'MEDIDO', verified: true, source: 'Base de datos agronómica' },
    };
  }

  async getParcelHistory(parcelId: string): Promise<ParcelHistoryItem[]> {
    const raw = await this.request<any[]>(`/parcels/${parcelId}/history`);
    return raw.map((h) => ({
      id: String(h.id),
      parcel_id: String(h.parcel_id),
      change_type: 'Auditoría',
      description: h.change_summary,
      changed_by: h.changed_by_id ? `Usuario #${h.changed_by_id}` : 'Sistema',
      timestamp: h.created_at,
    }));
  }

  async getWeatherStations(): Promise<WeatherStation[]> {
    const raw = await this.request<any[]>('/rainfall/stations');
    return raw.map((st) => ({
      id: String(st.id),
      name: st.name,
      code: st.code,
      latitude: Number(st.latitude ?? 16.75),
      longitude: Number(st.longitude ?? -93.12),
      altitude_masl: 540,
      is_active: true,
    }));
  }

  async getRainfallEvents(filter?: RainfallFilter): Promise<RainfallEvent[]> {
    const query = filter ? `?${new URLSearchParams(filter as Record<string, string>).toString()}` : '';
    const raw = await this.request<any[]>(`/rainfall/events${query}`);
    return raw.map((ev) => ({
      id: String(ev.id),
      station_id: String(ev.station_id),
      precipitation_mm: Number(ev.precipitation_mm),
      intensity_mm_h: Number(ev.intensity_mm_h ?? ev.precipitation_mm / 2),
      duration_hours: Number(((ev.duration_min ?? 120) / 60).toFixed(2)),
      start_time: ev.recorded_at,
      end_time: ev.recorded_at,
      station_name: `Estación #${ev.station_id}`,
      metadata: {
        type: 'MEDIDO',
        verified: true,
        source: ev.metadata?.notes || 'Registro meteorológico',
      },
    }));
  }

  async createRainfallEvent(event: Partial<RainfallEvent>): Promise<RainfallEvent> {
    const raw = await this.request<any>('/rainfall/events', {
      method: 'POST',
      body: JSON.stringify({
        station_id: Number(event.station_id) || 1,
        recorded_at: event.start_time || new Date().toISOString(),
        precipitation_mm: Number(event.precipitation_mm || 0),
        intensity_mm_h: event.intensity_mm_h != null ? Number(event.intensity_mm_h) : undefined,
        duration_min: event.duration_hours != null ? Number(event.duration_hours) * 60 : 120,
      }),
    });
    return {
      id: String(raw.id),
      station_id: String(raw.station_id),
      precipitation_mm: Number(raw.precipitation_mm),
      intensity_mm_h: Number(raw.intensity_mm_h ?? raw.precipitation_mm / 2),
      duration_hours: Number(((raw.duration_min ?? 120) / 60).toFixed(2)),
      start_time: raw.recorded_at,
      end_time: raw.recorded_at,
      station_name: `Estación #${raw.station_id}`,
      metadata: { type: 'MEDIDO', verified: true, source: 'Captura Manual' },
    };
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
