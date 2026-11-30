import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { api } from '../../shared/api/client';
import { RainfallEvent } from '../../shared/types/rainfall';
import { SimulationResult } from '../../shared/types/simulation';
import { SimulationParametersForm } from './SimulationParametersForm';
import { ResultsScsCnCard } from './ResultsScsCnCard';
import { ResultsRationalCard } from './ResultsRationalCard';
import { FlowRiskMap2D } from './FlowRiskMap2D';
import { MetadataBadge } from '../../shared/components/MetadataBadge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { Droplets, PlayCircle, AlertTriangle, Layers } from 'lucide-react';

export const SimulationPage: React.FC = () => {
  const { activeParcel } = useAppStore();
  const [events, setEvents] = useState<RainfallEvent[]>([]);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    api.getRainfallEvents()
      .then((evs) => {
        setEvents(evs);
      })
      .catch(console.error)
      .finally(() => setInitialLoading(false));
  }, []);

  const handleRunSimulation = async (params: {
    rainfall_event_id?: string;
    custom_rain?: { precipitation_mm: number; intensity_mm_h: number; duration_hours: number };
    method: 'SCS-CN' | 'RACIONAL' | 'AMBOS';
    curve_number_override: number;
  }) => {
    if (!activeParcel) return;
    setLoading(true);

    try {
      const res = await api.runSimulation({
        parcel_id: activeParcel.id,
        rainfall_event_id: params.rainfall_event_id,
        custom_rain: params.custom_rain,
        method: params.method,
        curve_number_override: params.curve_number_override,
      });
      setSimulationResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Run automatically on first load with parcel default
  useEffect(() => {
    if (activeParcel && !simulationResult) {
      handleRunSimulation({
        method: 'AMBOS',
        curve_number_override: 74,
        custom_rain: { precipitation_mm: 72.5, intensity_mm_h: 36.25, duration_hours: 2.0 },
      });
    }
  }, [activeParcel]);

  if (!activeParcel) {
    return (
      <div className="p-12 bg-white rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
        Por favor selecciona una parcela activa en el módulo de <strong>Gestión de Parcelas</strong> para ejecutar el análisis hidrológico y la simulación de escurrimientos.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <Droplets className="w-4 h-4" />
            <span>Simulación y Modelado Científico (RF-05, RF-06, RF-07, RF-08)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Escurrimiento Superficial, Flujo y Zonas de Riesgo
          </h1>
          <p className="text-sm text-slate-500">
            Terreno: <span className="font-semibold text-slate-800">{activeParcel.name}</span> ({activeParcel.area_ha} ha) — Métodos SCS-CN y Racional.
          </p>
        </div>

        {simulationResult && (
          <MetadataBadge metadata={simulationResult.metadata} showDetails />
        )}
      </div>

      {/* Main Grid: Parameters Form + Results Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Simulation Trigger & Parameters */}
        <div className="space-y-4">
          <SimulationParametersForm
            events={events}
            defaultCn={74}
            loading={loading}
            onRunSimulation={handleRunSimulation}
          />

          {/* Model Uncertainty Alert */}
          <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-amber-800">
              <AlertTriangle className="w-4 h-4" />
              <span>Aviso de Incertidumbre de Modelación (RF-06):</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-700">
              Los resultados son <strong>estimaciones matemáticas modeladas</strong>. Su precisión depende de la resolución del DEM (128x128), calibración del Número de Curva y la distribución espacial de la lluvia.
            </p>
          </div>
        </div>

        {/* Right: Results Display (SCS-CN and Rational cards) */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 flex items-center justify-center">
              <LoadingSpinner message="Ejecutando algoritmos hidrológicos en el backend..." />
            </div>
          ) : simulationResult ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {simulationResult.scs_cn && (
                  <ResultsScsCnCard
                    scsData={simulationResult.scs_cn}
                    precipitationMm={simulationResult.rainfall_p_mm}
                  />
                )}
                {simulationResult.rational && (
                  <ResultsRationalCard rationalData={simulationResult.rational} />
                )}
              </div>

              {/* 2D Spatial Flow & Risk Maps */}
              <FlowRiskMap2D
                parcel={activeParcel}
                simulation={simulationResult}
              />
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
              Configura los parámetros hidrológicos y presiona "Ejecutar Simulación".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
