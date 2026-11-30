import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { api } from '../../shared/api/client';
import { ScenarioComparisonItem } from '../../shared/types/simulation';
import { ComparisonCharts } from './ComparisonCharts';
import { MetadataBadge } from '../../shared/components/MetadataBadge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { BarChart3, GitCompare } from 'lucide-react';

export const ComparisonPage: React.FC = () => {
  const { activeParcel } = useAppStore();
  const [scenarios, setScenarios] = useState<ScenarioComparisonItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getScenarioComparison()
      .then(setScenarios)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeParcel]);

  if (!activeParcel) {
    return (
      <div className="p-12 bg-white rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
        Por favor selecciona una parcela activa en el módulo de <strong>Gestión de Parcelas</strong> para comparar sus escenarios hidrológicos.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-teal-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <GitCompare className="w-4 h-4" />
            <span>Análisis Comparativo Multi-Escenario (RF-09)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Comparativa de Escenarios de Precipitación
          </h1>
          <p className="text-sm text-slate-500">
            Parcela activa: <span className="font-semibold text-slate-800">{activeParcel.name}</span> ({activeParcel.area_ha} ha) — Contraste entre intensidades baja, media y alta.
          </p>
        </div>

        <MetadataBadge metadata={{ type: 'ESTIMADO_MODELADO', source: 'Simulación Hidrológica Comparada' }} showDetails />
      </div>

      {loading ? (
        <LoadingSpinner message="Calculando comparativa de escenarios..." />
      ) : (
        <div className="space-y-6">
          {/* Recharts Graphs */}
          <ComparisonCharts scenarios={scenarios} />

          {/* Scenario Comparison Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-slate-800 text-sm">
                  Matriz Técnica de Comparación de Escenarios (RF-09.3 a RF-09.6)
                </h3>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
                3 Escenarios Simulados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-5">Escenario Hidrológico</th>
                    <th className="py-3 px-5">Lluvia Total (P)</th>
                    <th className="py-3 px-5">Intensidad</th>
                    <th className="py-3 px-5">Lámina Q (mm)</th>
                    <th className="py-3 px-5">Volumen Escurrido</th>
                    <th className="py-3 px-5">Volumen Infiltrado</th>
                    <th className="py-3 px-5">Caudal Pico Qp</th>
                    <th className="py-3 px-5 text-right">Área Inundable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {scenarios.map((sc, i) => (
                    <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              sc.intensity_level === 'Baja'
                                ? 'bg-emerald-500'
                                : sc.intensity_level === 'Media'
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                          />
                          <span>{sc.scenario_name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-800">
                        {sc.precipitation_mm} mm
                      </td>
                      <td className="py-3.5 px-5 font-mono">{sc.intensity_mm_h} mm/h</td>
                      <td className="py-3.5 px-5 font-mono font-bold text-blue-700">
                        {sc.runoff_q_mm} mm
                      </td>
                      <td className="py-3.5 px-5 font-mono text-blue-900 font-semibold">
                        {sc.runoff_volume_m3.toLocaleString('es-MX')} m³
                      </td>
                      <td className="py-3.5 px-5 font-mono text-emerald-800">
                        {sc.infiltrated_volume_m3.toLocaleString('es-MX')} m³
                      </td>
                      <td className="py-3.5 px-5 font-mono font-bold text-teal-700">
                        {sc.peak_flow_m3_s} m³/s
                      </td>
                      <td className="py-3.5 px-5 font-mono text-right font-bold text-rose-700">
                        {sc.flood_area_ha} ha
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
