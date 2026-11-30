import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../shared/store/useAppStore';
import { api } from '../../shared/api/client';
import { UserRole } from '../../shared/types/auth';
import { Waves, Lock, User as UserIcon, AlertCircle, ArrowRight } from 'lucide-react';

const QUICK_ROLES: { role: UserRole; label: string; desc: string }[] = [
  { role: 'admin', label: 'Administrador', desc: 'Control total de usuarios, parcelas y respaldos' },
  { role: 'tecnico', label: 'Técnico Agrícola', desc: 'Delimitación de parcelas, suelos y captura de lluvias' },
  { role: 'analista', label: 'Analista Hidrológico', desc: 'Modelado DEM 3D, simulaciones SCS-CN y riesgos' },
  { role: 'productor', label: 'Productor Agrícola', desc: 'Consulta de terrenos, riesgos y planificación' },
  { role: 'consulta', label: 'Usuario de Consulta', desc: 'Modo lectura de mapas, indicadores y reportes' },
];

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAppStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const resp = await api.login({ username, password });
      login(resp.access_token, resp.user);
      navigate('/');
    } catch {
      setError('Credenciales inválidas o error de conexión con el backend.');
    } finally {
      setLoading(false);
    }
  };

  const selectQuickRole = (role: UserRole) => {
    setUsername(role);
    setPassword('demo2026');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 border border-slate-200 z-10">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white mb-3 shadow-lg shadow-emerald-500/30">
            <Waves className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Plataforma Hidrológica Agrícola
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Análisis del Escurrimiento Superficial de Lluvia
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Usuario / Nombre de cuenta
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="ej. admin o tecnico"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
          >
            {loading ? 'Validando...' : 'Iniciar Sesión'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick RBAC Switcher for Evaluation */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
            Acceso Rápido por Perfil (Demo RBAC)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ROLES.map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => selectQuickRole(r.role)}
                className={`p-2 rounded-lg border text-left transition-all ${
                  username === r.role
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900 ring-1 ring-emerald-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                }`}
              >
                <div className="font-semibold text-xs leading-none">{r.label}</div>
                <div className="text-[10px] text-slate-400 truncate mt-1">{r.role}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
