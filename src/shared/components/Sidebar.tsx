import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { UserRole } from '../types/auth';
import {
  Map,
  Layers,
  CloudRain,
  Box,
  Droplets,
  BarChart3,
  FileSpreadsheet,
  Users,
  Info,
} from 'lucide-react';

interface MenuItem {
  name: string;
  path: string;
  icon: React.ElementType;
  roles: UserRole[];
  rf: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    name: 'Gestión de Parcelas',
    path: '/parcels',
    icon: Map,
    roles: ['admin', 'tecnico', 'productor', 'consulta'],
    rf: 'RF-01',
  },
  {
    name: 'Suelos y Cultivos',
    path: '/soils',
    icon: Layers,
    roles: ['admin', 'tecnico'],
    rf: 'RF-03',
  },
  {
    name: 'Precipitaciones Pluviales',
    path: '/rainfall',
    icon: CloudRain,
    roles: ['admin', 'tecnico'],
    rf: 'RF-04',
  },
  {
    name: 'Visor Topográfico 3D',
    path: '/terrain3d',
    icon: Box,
    roles: ['admin', 'analista', 'productor'],
    rf: 'RF-02',
  },
  {
    name: 'Simulación Hidrológica',
    path: '/hydrology',
    icon: Droplets,
    roles: ['admin', 'analista', 'productor'],
    rf: 'RF-05, RF-06, RF-07, RF-08',
  },
  {
    name: 'Análisis Comparativo',
    path: '/comparison',
    icon: BarChart3,
    roles: ['admin', 'analista', 'productor', 'consulta'],
    rf: 'RF-09',
  },
  {
    name: 'Reportes Técnicos',
    path: '/reports',
    icon: FileSpreadsheet,
    roles: ['admin', 'consulta', 'analista', 'productor'],
    rf: 'RF-10',
  },
  {
    name: 'Usuarios y Seguridad',
    path: '/users',
    icon: Users,
    roles: ['admin'],
    rf: 'RF-11',
  },
];

export const Sidebar: React.FC = () => {
  const { user } = useAppStore();
  const currentRole = user?.role || 'consulta';

  const accessibleItems = MENU_ITEMS.filter((item) => item.roles.includes(currentRole));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Módulos del Sistema
        </div>

        <nav className="space-y-1">
          {accessibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-900/50'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                  {item.rf.split(',')[0]}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info Box */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="bg-slate-800/50 rounded-lg p-3 text-xs text-slate-400 space-y-1.5 border border-slate-700/50">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <Info className="w-3.5 h-3.5" />
            <span>Arquitectura RBAC</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Vista adaptada según el perfil <span className="font-semibold text-slate-200">{currentRole}</span>.
          </p>
        </div>
      </div>
    </aside>
  );
};
