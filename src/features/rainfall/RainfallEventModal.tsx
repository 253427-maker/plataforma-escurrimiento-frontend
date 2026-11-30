import React, { useState } from 'react';
import { Modal } from '../../shared/components/Modal';
import { WeatherStation, RainfallEvent } from '../../shared/types/rainfall';
import { CloudRain, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  stations: WeatherStation[];
  activeParcelId?: string;
  onSubmit: (data: Partial<RainfallEvent>) => void;
}

export const RainfallEventModal: React.FC<Props> = ({
  isOpen,
  onClose,
  stations,
  activeParcelId,
  onSubmit,
}) => {
  const [stationId, setStationId] = useState(stations[0]?.id || 'est-01');
  const [precipitationMm, setPrecipitationMm] = useState(65.0);
  const [durationHours, setDurationHours] = useState(2.0);
  const [intensityMmH, setIntensityMmH] = useState(32.5);
  const [startTime, setStartTime] = useState(new Date().toISOString().slice(0, 16));
  const [endTime, setEndTime] = useState(
    new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [error, setError] = useState<string | null>(null);

  const handlePrecipitationChange = (p: number, d: number) => {
    setPrecipitationMm(p);
    setDurationHours(d);
    if (d > 0) {
      setIntensityMmH(Number((p / d).toFixed(2)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (precipitationMm <= 0 || durationHours <= 0) {
      setError('La precipitación y la duración deben ser valores numéricos mayores a cero (RF-04.11).');
      return;
    }

    onSubmit({
      station_id: stationId,
      parcel_id: activeParcelId,
      precipitation_mm: Number(precipitationMm),
      intensity_mm_h: Number(intensityMmH),
      duration_hours: Number(durationHours),
      start_time: startTime,
      end_time: endTime,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registro Manual de Evento de Precipitación (RF-04.7)"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Estación Meteorológica de Registro (RF-04.5, RF-04.6)
          </label>
          <select
            value={stationId}
            onChange={(e) => setStationId(e.target.value)}
            className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500"
          >
            {stations.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.code}) — {st.altitude_masl} msnm
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lámina Acumulada (mm) (RF-04.1)
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={precipitationMm}
              onChange={(e) =>
                handlePrecipitationChange(Number(e.target.value), durationHours)
              }
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Duración (horas) (RF-04.3)
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={durationHours}
              onChange={(e) =>
                handlePrecipitationChange(precipitationMm, Number(e.target.value))
              }
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Intensidad (mm/h) (RF-04.2)
            </label>
            <input
              type="number"
              step="0.1"
              disabled
              value={intensityMmH}
              className="w-full text-xs p-2.5 border border-slate-200 bg-slate-50 text-slate-600 rounded-lg font-mono font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fecha y Hora de Inicio (RF-04.4)
            </label>
            <input
              type="datetime-local"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fecha y Hora de Finalización (RF-04.4)
            </label>
            <input
              type="datetime-local"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            Este registro se asociará como <strong>Dato Medido</strong> en el histórico pluviométrico del sistema.
          </span>
        </div>

        <div className="pt-4 flex justify-end gap-2 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm"
          >
            Registrar Evento
          </button>
        </div>
      </form>
    </Modal>
  );
};
