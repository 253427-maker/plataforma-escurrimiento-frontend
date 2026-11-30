import React, { useState, useEffect } from 'react';
import { api } from '../../shared/api/client';
import { Parcel, NeighborParcel, ParcelHistoryItem } from '../../shared/types/parcel';
import { useAppStore } from '../../shared/store/useAppStore';
import { ParcelMap2D } from './ParcelMap2D';
import { ParcelFormModal } from './ParcelFormModal';
import { ParcelImportModal } from './ParcelImportModal';
import { MetadataBadge } from '../../shared/components/MetadataBadge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import {
  MapPin,
  Plus,
  Upload,
  CheckCircle,
  Share2,
  History,
  Compass,
  Layers,
} from 'lucide-react';

export const ParcelsPage: React.FC = () => {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [drawnCoords, setDrawnCoords] = useState<number[][] | undefined>();

  const [neighbors, setNeighbors] = useState<NeighborParcel[]>([]);
  const [history, setHistory] = useState<ParcelHistoryItem[]>([]);

  const { activeParcel, setActiveParcel } = useAppStore();

  const loadParcels = async () => {
    setLoading(true);
    try {
      const data = await api.getParcels();
      setParcels(data);
      if (data.length > 0 && !activeParcel) {
        setActiveParcel(data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParcels();
  }, []);

  useEffect(() => {
    if (activeParcel) {
      api.getNeighbors(activeParcel.id).then(setNeighbors).catch(console.error);
      api.getParcelHistory(activeParcel.id).then(setHistory).catch(console.error);
    }
  }, [activeParcel]);

  const handlePolygonDrawn = (coords: number[][]) => {
    setDrawnCoords(coords);
    setIsDrawingMode(false);
    setIsFormModalOpen(true);
  };

  const handleCreateParcel = async (data: Partial<Parcel>) => {
    try {
      const created = await api.createParcel(data);
      setParcels((prev) => [created, ...prev]);
      setActiveParcel(created);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <Compass className="w-4 h-4" />
            <span>Gestión de Información Geográfica (RF-01)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Delimitación y Catastro de Parcelas</h1>
          <p className="text-sm text-slate-500">
            Registro cartográfico 2D, cálculo de áreas métricas, elevaciones y detección de predios colindantes.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>Importar CSV / Excel / GeoJSON (RF-01.3)</span>
          </button>

          <button
            onClick={() => setIsDrawingMode((prev) => !prev)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors ${
              isDrawingMode
                ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>{isDrawingMode ? 'Cancelar Trazo' : 'Trazar en Mapa (RF-01.5)'}</span>
          </button>

          <button
            onClick={() => {
              setDrawnCoords(undefined);
              setIsFormModalOpen(true);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Parcela</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Map (2D) + Active Parcel Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map 2D (Col span 2) */}
        <div className="lg:col-span-2 space-y-3">
          <ParcelMap2D
            parcels={parcels}
            activeParcel={activeParcel}
            onSelectParcel={setActiveParcel}
            isDrawingMode={isDrawingMode}
            onPolygonCreated={handlePolygonDrawn}
          />

          <div className="flex items-center justify-between text-xs text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200">
            <span>Visualizador cartográfico con Leaflet & OpenStreetMap / Esri World Imagery (RF-01.4).</span>
            <span className="font-semibold text-emerald-700">{parcels.length} parcelas registradas</span>
          </div>
        </div>

        {/* Selected Parcel Summary & Spatial Diagnostics */}
        <div className="space-y-4">
          {activeParcel ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-start justify-between border-b pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Parcela Activa (RF-01.9)
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{activeParcel.name}</h3>
                </div>
                <MetadataBadge metadata={activeParcel.metadata} />
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {activeParcel.description || 'Sin descripción adicional registrada.'}
              </p>

              {/* Geographic Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase">Superficie Total (RF-01.7)</span>
                  <span className="text-sm font-bold text-slate-800">{activeParcel.area_ha} ha</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase">Perímetro Lineal</span>
                  <span className="text-sm font-bold text-slate-800">{activeParcel.perimeter_m || 2380} m</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase">Rango Elevación (RF-01.2)</span>
                  <span className="text-sm font-bold text-slate-800">{activeParcel.elevation_min || 520} - {activeParcel.elevation_max || 595} msnm</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase">Pendiente Media</span>
                  <span className="text-sm font-bold text-slate-800">{activeParcel.slope_avg_pct || 12.4}%</span>
                </div>
              </div>

              {/* Neighbors & Intersecting Drainage (ST_Intersects) */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                  <Share2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Colindancias y Afluencia Transfronteriza (ST_Intersects):</span>
                </div>
                {neighbors.length > 0 ? (
                  <div className="space-y-1.5">
                    {neighbors.map((n) => (
                      <div key={n.id} className="text-[11px] p-2 rounded-lg bg-blue-50/60 border border-blue-100 text-blue-900 flex justify-between items-center">
                        <span className="font-medium">{n.name}</span>
                        <span className="text-blue-700 font-mono text-[10px]">{n.shared_boundary_m} m linderos</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">No se detectaron parcelas colindantes directas.</p>
                )}
              </div>

              {/* Modification History */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                  <History className="w-3.5 h-3.5 text-purple-600" />
                  <span>Historial de Modificaciones (RF-03.10):</span>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {history.map((h) => (
                    <div key={h.id} className="text-[11px] border-l-2 border-purple-400 pl-2 py-0.5">
                      <div className="font-semibold text-slate-800">{h.change_type}</div>
                      <div className="text-slate-500 text-[10px]">{h.description}</div>
                      <div className="text-slate-400 text-[9px] mt-0.5">{new Date(h.timestamp).toLocaleDateString('es-MX')} • {h.changed_by}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
              Selecciona una parcela sobre el mapa para visualizar sus especificaciones topográficas y colindancias.
            </div>
          )}
        </div>
      </div>

      {/* Parcels List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 text-sm">Catálogo Oficial de Terrenos Agrícolas</h2>
          <span className="text-xs text-slate-500">Haz clic en una fila para seleccionarla</span>
        </div>

        {loading ? (
          <LoadingSpinner message="Cargando parcelas..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Parcela</th>
                  <th className="py-3 px-4">Superficie</th>
                  <th className="py-3 px-4">Elevaciones (msnm)</th>
                  <th className="py-3 px-4">Pendiente</th>
                  <th className="py-3 px-4">Tipo de Suelo</th>
                  <th className="py-3 px-4">Cultivo</th>
                  <th className="py-3 px-4">Tipo de Dato</th>
                  <th className="py-3 px-4 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {parcels.map((p) => {
                  const isActive = activeParcel?.id === p.id;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setActiveParcel(p)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-emerald-50/70 font-medium' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900">{p.name}</td>
                      <td className="py-3 px-4 font-bold text-emerald-700">{p.area_ha} ha</td>
                      <td className="py-3 px-4">{p.elevation_min || 520} - {p.elevation_max || 590} m</td>
                      <td className="py-3 px-4">{p.slope_avg_pct || 8.5}%</td>
                      <td className="py-3 px-4">{p.soil_type || 'Franco'}</td>
                      <td className="py-3 px-4">{p.crop_type || 'Maíz'}</td>
                      <td className="py-3 px-4">
                        <MetadataBadge metadata={p.metadata} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 text-[11px] font-bold">
                            <CheckCircle className="w-3.5 h-3.5" /> Activa
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <ParcelFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleCreateParcel}
        initialCoordinates={drawnCoords}
      />

      <ParcelImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleCreateParcel}
      />
    </div>
  );
};
