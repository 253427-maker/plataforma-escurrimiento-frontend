import { create } from 'zustand';
import { User, UserRole } from '../types/auth';
import { Parcel } from '../types/parcel';

export interface VisibleLayers {
  satellite: boolean;
  topography: boolean;
  flowRoutes: boolean;
  flowAccumulation: boolean;
  floodRisk: boolean;
  erosionRisk: boolean;
}

interface AppStoreState {
  // Auth & RBAC
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  switchRoleDebug: (role: UserRole) => void;

  // Active Parcel (RF-01.9)
  activeParcel: Parcel | null;
  setActiveParcel: (parcel: Parcel | null) => void;

  // Active Scenario (RF-09)
  activeScenario: 'Baja' | 'Media' | 'Alta';
  setActiveScenario: (scenario: 'Baja' | 'Media' | 'Alta') => void;

  // Visible Layers for 2D/3D (RF-07)
  visibleLayers: VisibleLayers;
  toggleLayer: (layer: keyof VisibleLayers) => void;
  setLayer: (layer: keyof VisibleLayers, visible: boolean) => void;

  // 3D DEM Settings (RF-02)
  verticalExaggeration: number;
  setVerticalExaggeration: (val: number) => void;
  elevationColorScale: 'terrain' | 'rainbow' | 'spectral';
  setElevationColorScale: (scale: 'terrain' | 'rainbow' | 'spectral') => void;
}

const savedToken = localStorage.getItem('agri_token');
const hasValidToken = Boolean(savedToken && savedToken !== 'mock-jwt-token-active');
const savedUser = hasValidToken ? JSON.parse(localStorage.getItem('agri_user') || 'null') : null;

export const useAppStore = create<AppStoreState>((set) => ({
  user: savedUser,
  token: hasValidToken ? savedToken : null,
  isAuthenticated: Boolean(hasValidToken && savedUser),

  login: (token: string, user: User) => {
    localStorage.setItem('agri_token', token);
    localStorage.setItem('agri_user', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('agri_token');
    localStorage.removeItem('agri_user');
    set({ token: null, user: null, isAuthenticated: false });
  },

  switchRoleDebug: (role: UserRole) => {
    set((state) => {
      if (!state.user) return state;
      const updated = { ...state.user, role };
      localStorage.setItem('agri_user', JSON.stringify(updated));
      return { user: updated };
    });
  },

  activeParcel: null,
  setActiveParcel: (parcel) => set({ activeParcel: parcel }),

  activeScenario: 'Media',
  setActiveScenario: (scenario) => set({ activeScenario: scenario }),

  visibleLayers: {
    satellite: true,
    topography: true,
    flowRoutes: true,
    flowAccumulation: true,
    floodRisk: true,
    erosionRisk: true,
  },

  toggleLayer: (layer) =>
    set((state) => ({
      visibleLayers: {
        ...state.visibleLayers,
        [layer]: !state.visibleLayers[layer],
      },
    })),

  setLayer: (layer, visible) =>
    set((state) => ({
      visibleLayers: {
        ...state.visibleLayers,
        [layer]: visible,
      },
    })),

  verticalExaggeration: 2.0,
  setVerticalExaggeration: (val) => set({ verticalExaggeration: val }),

  elevationColorScale: 'terrain',
  setElevationColorScale: (scale) => set({ elevationColorScale: scale }),
}));
