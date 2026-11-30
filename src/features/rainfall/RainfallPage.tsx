import React, { useState, useEffect } from 'react';
import { api } from '../../shared/api/client';
import { WeatherStation, RainfallEvent } from '../../shared/types/rainfall';
import { useAppStore } from '../../shared/store/useAppStore';
import { RainfallEventModal } from './RainfallEventModal';
import { RainfallUploadModal } from './RainfallUploadModal';
import { MetadataBadge } from '../../shared/components/MetadataBadge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import {
  CloudRain,
  Radio,
  Plus,
  Upload,
  Calendar,
  Filter,
  TrendingUp,
} from 'lucide-react';

export const RainfallPage: React.FC = () => {
  const [stations, setStations] = useState<WeatherStation[]>([]);
  const [events, setEvents] = useState<RainfallEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters (RF-04.10)
  const [selectedStation, setSelectedStation] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('2026');
  const [filterMonth, setFilterMonth] = useState<string>('all');

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const { activeParcel } = useAppStore();

  const loadData = async () => {
    setLoading(true);
    try {
      const [sts, evs] = await Promise.all([
        api.getWeatherStations(),
        api.getRainfallEvents(),
      ]);
      setStations(sts);
      setEvents(evs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateEvent = async (data: Partial<RainfallEvent>) => {
    try {
      const created = await api.createRainfallEvent(data);
      setEvents((prev) => [created, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBatchImport = async (batch: Partial<RainfallEvent>[]) => {
    try {
      for (const item of batch) {
        const created = await api.createRainfallEvent(item);
        setEvents((prev) => [created, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered Events (RF-04.10)
  const filteredEvents = events.filter((ev) => {
    if (selectedStation !== 'all' && ev.station_id !== selectedStation) return false;
    const evDate = new Date(ev.start_time);
    if (filterYear !== 'all' && evDate.getFullYear().toString() !== filterYear) return false;
    if (filterMonth !== 'all' && (evDate.getMonth() + 1).toString() !== filterMonth) return false;
    return true;
  });

  // Calculate totals
  const totalRainMm = filteredEvents.reduce((acc, ev) => acc + ev.precipitation_mm, 0);
  const avgIntensity = filteredEvents.length > 0
    ? (filteredEvents.reduce((acc, ev) => acc + ev.intensity_mm_h, 0) / filteredEvents.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <CloudRain className="w-4 h-4" />
            <span>Monitoreo Meteorológico (RF-04)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Precipitaciones Pluviales y Estaciones</h1>
          <p className="text-sm text-slate-500">
            Registro pluviométrico continuo (mm, mm/h, duración), series temporales y carga masiva.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Carga Masiva CSV/Excel (RF-04.8)</span>
          </button>

          <button
            onClick={() => setIsEventModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Lluvia (RF-04.7)</span>
          </button>
        </div>
      </div>

      {/* Weather Stations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stations.map((st) => (
          <div
            key={st.id}
            onClick={() => setSelectedStation(selectedStation === st.id ? 'all' : st.id)}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              selectedStation === st.id
                ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-500/20'
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-600 animate-pulse" />
                <span className="font-bold text-xs text-slate-900">{st.name}</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {st.code}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 space-y-1">
              <div>• Coordenadas: {st.latitude.toFixed(4)}° N, {st.longitude.toFixed(4)}° O</div>
              <div>• Altitud: {st.altitude_masl} m.s.n.m.</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Bar (RF-04.10) */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
            <Filter className="w-4 h-4 text-blue-600" />
            <span>Filtrar Historial (RF-04.10):</span>
          </div>

          <select
            value={selectedStation}
            onChange={(e) => setSelectedStation(e.target.value)}
            className="p-1.5 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">Todas las estaciones</option>
            {stations.map((st) => (
              <option key={st.id} value={st.id}>{st.name}</option>
            ))}
          </select>

          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="p-1.5 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">Todos los años</option>
            <option value="2026">Año 2026</option>
            <option value="2025">Año 2025</option>
          </select>

          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="p-1.5 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">Todos los meses</option>
            <option value="10">Octubre</option>
            <option value="11">Noviembre</option>
            <option value="12">Diciembre</option>
          </select>
        </div>

        {/* Stats Summary */}
        <div className="flex items-center gap-4 text-slate-600 font-medium">
          <div>
            Lámina Total: <strong className="text-blue-700">{totalRainMm.toFixed(1)} mm</strong>
          </div>
          <div>
            Intensidad Promedio: <strong className="text-slate-900">{avgIntensity} mm/h</strong>
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-sm">Series Pluviométricas Registradas</h2>
          <span className="text-xs text-slate-500">{filteredEvents.length} eventos filtrados</span>
        </div>

        {loading ? (
          <LoadingSpinner message="Cargando datos de lluvia..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Fecha y Hora</th>
                  <th className="py-3 px-4">Estación</th>
                  <th className="py-3 px-4">Precipitación (mm)</th>
                  <th className="py-3 px-4">Duración (h)</th>
                  <th className="py-3 px-4">Intensidad (mm/h)</th>
                  <th className="py-3 px-4">Clasificación</th>
                  <th className="py-3 px-4 text-right">Tipo de Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {new Date(ev.start_time).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{ev.station_name || 'Estación Central'}</td>
                    <td className="py-3 px-4 font-bold text-blue-700 font-mono text-sm">
                      {ev.precipitation_mm} mm
                    </td>
                    <td className="py-3 px-4 font-mono">{ev.duration_hours} h</td>
                    <td className="py-3 px-4 font-mono font-semibold">{ev.intensity_mm_h} mm/h</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          ev.intensity_mm_h > 40
                            ? 'bg-rose-100 text-rose-800'
                            : ev.intensity_mm_h > 20
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {ev.intensity_mm_h > 40 ? 'Torrencial' : ev.intensity_mm_h > 20 ? 'Moderada' : 'Ligera'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <MetadataBadge metadata={ev.metadata} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <RainfallEventModal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        stations={stations}
        activeParcelId={activeParcel?.id}
        onSubmit={handleCreateEvent}
      />

      <RainfallUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        stationId={stations[0]?.id || 'est-01'}
        onImportSuccess={handleBatchImport}
      />
    </div>
  );
};
