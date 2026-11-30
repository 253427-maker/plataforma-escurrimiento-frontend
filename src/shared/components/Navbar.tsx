import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { UserRole } from '../types/auth';
import {
  Waves,
  LogOut,
  MapPin,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ROLE_LABELS: Record<UserRole, { label: string; badge: string }> = {
  admin: { label: 'Administrador', badge: 'bg-purple-100 text-purple-800 border-purple-200' },
  tecnico: { label: 'Técnico Agrícola', badge: 'bg-blue-100 text-blue-800 border-blue-200' },
  analista: { label: 'Analista Hidrológico', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  productor: { label: 'Productor Agrícola', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  consulta: { label: 'Usuario de Consulta', badge: 'bg-slate-100 text-slate-800 border-slate-200' },
};

export const Navbar: React.FC = () => {
  const { user, logout, switchRoleDebug, activeParcel } = useAppStore();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-40 shadow-sm">
      {/* Brand & Active Parcel Info */}
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <Waves className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-base leading-tight">
              AgriEscurrimiento
            </h1>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              Análisis Hidrológico & Escurrimiento Superficial
            </p>
          </div>
        </Link>

        {/* Active Parcel Pill */}
        {activeParcel ? (
          <div className="hidden md:flex items-center gap-2 bg-emerald-50/80 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs text-emerald-900">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{activeParcel.name}</span>
            <span className="text-emerald-700 font-medium">({activeParcel.area_ha} ha)</span>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-xs text-slate-500">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>Sin parcela activa seleccionada</span>
          </div>
        )}
      </div>

      {/* Right Controls: Role Switcher & User Profile */}
      <div className="flex items-center gap-4">
        {/* Switch Role Quick Dropdown (Debug/Demo support) */}
        {user && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
            <ShieldCheck className="w-4 h-4 text-slate-500" />
            <span className="text-slate-500 hidden lg:inline font-medium">Rol activo:</span>
            <select
              value={user.role}
              onChange={(e) => switchRoleDebug(e.target.value as UserRole)}
              className="bg-transparent font-semibold text-slate-700 border-none focus:ring-0 cursor-pointer text-xs pr-1"
            >
              <option value="admin">Administrador</option>
              <option value="tecnico">Técnico Agrícola</option>
              <option value="analista">Analista Hidrológico</option>
              <option value="productor">Productor Agrícola</option>
              <option value="consulta">Usuario de Consulta</option>
            </select>
          </div>
        )}

        {/* User Card */}
        {user && (
          <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-sm">
              {user.full_name.charAt(0)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-none">
                {user.full_name}
              </p>
              <span
                className={`inline-block mt-0.5 px-1.5 py-0.5 text-[10px] font-medium rounded border ${
                  ROLE_LABELS[user.role].badge
                }`}
              >
                {ROLE_LABELS[user.role].label}
              </span>
            </div>

            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
