import React, { useState } from 'react';
import { RainfallEvent } from '../../shared/types/rainfall';
import { Play, Sparkles, Sliders } from 'lucide-react';

interface Props {
  events: RainfallEvent[];
  defaultCn: number;
  loading: boolean;
  onRunSimulation: (params: {
    rainfall_event_id?: string;
    custom_rain?: { precipitation_mm: number; intensity_mm_h: number; duration_hours: number };
    method: 'SCS-CN' | 'RACIONAL' | 'AMBOS';
    curve_number_override: number;
  }) => void;
}

export const SimulationParametersForm: React.FC<Props> = ({
  events,
  defaultCn,
  loading,
  onRunSimulation,
}) => {
  const [useRecordedEvent, setUseRecordedEvent] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');
  const [precipMm, setPrecipMm] = useState(72.5);
  const [durationH, setDurationH] = useState(2.0);
  const [method, setMethod] = useState<'SCS-CN' | 'RACIONAL' | 'AMBOS'>('AMBOS');
  const [cnOverride, setCnOverride] = useState(defaultCn || 74);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (useRecordedEvent && selectedEventId) {
      const ev = events.find((x) => x.id === selectedEventId);
      onRunSimulation({
        rainfall_event_id: selectedEventId,
        custom_rain: ev
          ? {
              precipitation_mm: ev.precipitation_mm,
              intensity_mm_h: ev.intensity_mm_h,
              duration_hours: ev.duration_hours,
            }
          : undefined,
        method,
        curve_number_override: Number(cnOverride),
      });
    } else {
      onRunSimulation({
        custom_rain: {
          precipitation_mm: Number(precipMm),
          duration_hours: Number(durationH),
          intensity_mm_h: durationH > 0 ? Number((precipMm / durationH).toFixed(2)) : 30,
        },
        method,
        curve_number_override: Number(cnOverride),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b pb-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span>Configuración de Simulación (RF-06)</span>
        </h3>
        <span className="text-xs text-slate-500 font-medium">Motores SCS-CN y Racional</span>
      </div>

      {/* Model Mode Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Modelo Hidrológico (RF-06)
        </label>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {(['AMBOS', 'SCS-CN', 'RACIONAL'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`py-2 px-3 rounded-lg border font-semibold transition-all ${
                method === m
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {m === 'AMBOS' ? 'Ambos Métodos' : m}
            </button>
          ))}
        </div>
      </div>

      {/* Rain Source Switcher */}
      <div>
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 mb-2">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="rainSource"
              checked={useRecordedEvent}
              onChange={() => setUseRecordedEvent(true)}
              className="text-emerald-600 focus:ring-0"
            />
            <span>Evento Medido en Estación (RF-06.1)</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="rainSource"
              checked={!useRecordedEvent}
              onChange={() => setUseRecordedEvent(false)}
              className="text-emerald-600 focus:ring-0"
            />
            <span>Escenario de Lluvia Personalizado (RF-06.9)</span>
          </label>
        </div>

        {useRecordedEvent ? (
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {new Date(ev.start_time).toLocaleDateString('es-MX')} — {ev.precipitation_mm} mm ({ev.intensity_mm_h} mm/h) — {ev.station_name}
              </option>
            ))}
          </select>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Lluvia Total $P$ (mm)
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={precipMm}
                onChange={(e) => setPrecipMm(Number(e.target.value))}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Duración (horas)
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={durationH}
                onChange={(e) => setDurationH(Number(e.target.value))}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* Curve Number override */}
      <div>
        <div className="flex justify-between items-center text-xs mb-1">
          <label className="font-semibold text-slate-700">
            Número de Curva Calibrado (CN)
          </label>
          <span className="font-mono font-bold text-emerald-700">{cnOverride}</span>
        </div>
        <input
          type="range"
          min="30"
          max="98"
          value={cnOverride}
          onChange={(e) => setCnOverride(Number(e.target.value))}
          className="w-full accent-emerald-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>30 (Alta infiltración)</span>
          <span>74 (Típico temporal)</span>
          <span>98 (Pavimento / Rocoso)</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
      >
        <Play className="w-4 h-4 fill-white" />
        <span>{loading ? 'Calculando Motores Hidrológicos...' : 'Ejecutar Simulación'}</span>
      </button>
    </form>
  );
};
