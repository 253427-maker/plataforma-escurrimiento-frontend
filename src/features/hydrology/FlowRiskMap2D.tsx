import React, { useState } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, CircleMarker, Popup } from 'react-leaflet';
import { Parcel } from '../../shared/types/parcel';
import { SimulationResult } from '../../shared/types/simulation';
import { LatLngExpression } from 'leaflet';
import { Layers, ShieldAlert, Waves, Droplet } from 'lucide-react';

interface Props {
  parcel: Parcel;
  simulation: SimulationResult;
}

export const FlowRiskMap2D: React.FC<Props> = ({ parcel, simulation }) => {
  const [showRoutes, setShowRoutes] = useState(true);
  const [showRiskZones, setShowRiskZones] = useState(true);
  const [showConcentrationPoints, setShowConcentrationPoints] = useState(true);
  const [mapBase, setMapBase] = useState<'osm' | 'satellite'>('osm');

  const coords = parcel.polygon.coordinates[0];
  const centerLat = coords.reduce((acc, c) => acc + c[1], 0) / coords.length;
  const centerLng = coords.reduce((acc, c) => acc + c[0], 0) / coords.length;
  const latLngs: LatLngExpression[] = coords.map(([lng, lat]) => [lat, lng]);

  // Generate synthetic natural flow routes down gradient (RF-05.4, RF-05.9)
  const flowRoutes: LatLngExpression[][] = [
    [
      [coords[0][1] - 0.0005, coords[0][0] + 0.001],
      [coords[1][1] - 0.0015, coords[1][0] - 0.002],
      [centerLat - 0.001, centerLng - 0.0005],
      [coords[3][1] + 0.0008, coords[3][0] + 0.0012],
    ],
    [
      [coords[1][1] - 0.001, coords[1][0] - 0.001],
      [centerLat, centerLng + 0.001],
      [coords[3][1] + 0.0005, coords[3][0] + 0.001],
    ],
  ];

  // Flood zone polygon inside parcel (RF-08.1)
  const floodZoneCoords: LatLngExpression[] = [
    [centerLat - 0.0015, centerLng - 0.0015],
    [centerLat - 0.001, centerLng + 0.001],
    [coords[3][1] + 0.001, coords[3][0] + 0.002],
    [coords[3][1] + 0.0005, coords[3][0] - 0.0005],
  ];

  // Erosion prone steep slope zone (RF-08.4)
  const erosionZoneCoords: LatLngExpression[] = [
    [coords[0][1] - 0.001, coords[0][0] + 0.001],
    [coords[0][1] - 0.0015, coords[0][0] + 0.003],
    [centerLat + 0.001, centerLng + 0.001],
    [centerLat + 0.0005, centerLng - 0.0005],
  ];

  const levels = simulation.risk_zones?.levels || {
    muy_alto: 2.1,
    alto: 4.7,
    moderado: 9.2,
    bajo: 18.5,
  };

  return (
    <div className="space-y-4">
      {/* Interactive 2D Map */}
      <div className="relative w-full h-[480px] rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
        {/* Layer Controls Pill */}
        <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-md border border-slate-200 text-xs space-y-2">
          <div className="font-bold text-slate-800 flex items-center gap-1.5 border-b pb-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>Capas Hidrológicas (RF-07.7)</span>
          </div>

          <div className="space-y-1.5 text-slate-600">
            <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900">
              <input
                type="checkbox"
                checked={showRoutes}
                onChange={(e) => setShowRoutes(e.target.checked)}
                className="rounded text-blue-600 focus:ring-0"
              />
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-600 inline-block" />
                <span>Rutas de Escurrimiento (RF-05.9)</span>
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900">
              <input
                type="checkbox"
                checked={showRiskZones}
                onChange={(e) => setShowRiskZones(e.target.checked)}
                className="rounded text-blue-600 focus:ring-0"
              />
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-rose-500/50 border border-rose-600 rounded-sm inline-block" />
                <span>Zonas de Inundación / Erosión (RF-08)</span>
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900">
              <input
                type="checkbox"
                checked={showConcentrationPoints}
                onChange={(e) => setShowConcentrationPoints(e.target.checked)}
                className="rounded text-blue-600 focus:ring-0"
              />
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-blue-700 rounded-full inline-block" />
                <span>Puntos de Concentración (RF-05.8)</span>
              </span>
            </label>
          </div>

          <div className="pt-2 border-t flex gap-1">
            <button
              onClick={() => setMapBase('osm')}
              className={`flex-1 py-1 text-[11px] font-semibold rounded ${
                mapBase === 'osm' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Topográfico
            </button>
            <button
              onClick={() => setMapBase('satellite')}
              className={`flex-1 py-1 text-[11px] font-semibold rounded ${
                mapBase === 'satellite' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Satélite
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 z-[1000] bg-white/95 backdrop-blur-md px-3 py-2 rounded-lg shadow border border-slate-200 text-[11px] text-slate-600 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-rose-500/60 border border-rose-600 rounded-sm" />
            <span>Riesgo Muy Alto (Inundación)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-amber-500/60 border border-amber-600 rounded-sm" />
            <span>Riesgo Alto (Erosión Hídrica)</span>
          </div>
        </div>

        <MapContainer
          center={[centerLat, centerLng]}
          zoom={15}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          {mapBase === 'osm' ? (
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          ) : (
            <TileLayer
              attribution="Esri World Imagery"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          )}

          {/* Parcel Boundary */}
          <Polygon
            positions={latLngs}
            pathOptions={{
              color: '#059669',
              fillColor: '#10b981',
              fillOpacity: 0.1,
              weight: 2,
            }}
          />

          {/* Natural Flow Routes */}
          {showRoutes &&
            flowRoutes.map((route, i) => (
              <Polyline
                key={i}
                positions={route}
                pathOptions={{
                  color: '#0284c7',
                  weight: 4,
                  dashArray: '6, 6',
                }}
              />
            ))}

          {/* Inundation Susceptibility Zone */}
          {showRiskZones && (
            <>
              <Polygon
                positions={floodZoneCoords}
                pathOptions={{
                  color: '#dc2626',
                  fillColor: '#ef4444',
                  fillOpacity: 0.45,
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <strong className="text-rose-700">Zona Susceptible a Inundación (RF-08.1)</strong>
                    <p className="text-slate-600 mt-1">Área baja receptora de escorrentía concentrada ({levels.muy_alto} ha).</p>
                  </div>
                </Popup>
              </Polygon>

              <Polygon
                positions={erosionZoneCoords}
                pathOptions={{
                  color: '#d97706',
                  fillColor: '#f59e0b',
                  fillOpacity: 0.35,
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <strong className="text-amber-700">Zona Susceptible a Erosión (RF-08.4)</strong>
                    <p className="text-slate-600 mt-1">Pendiente pronunciada sujeta a pérdida de capa arable ({levels.alto} ha).</p>
                  </div>
                </Popup>
              </Polygon>
            </>
          )}

          {/* Concentration Points */}
          {showConcentrationPoints && (
            <CircleMarker
              center={[coords[3][1] + 0.0008, coords[3][0] + 0.0012]}
              radius={8}
              pathOptions={{
                color: '#1e3a8a',
                fillColor: '#3b82f6',
                fillOpacity: 0.9,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-xs">
                  <strong className="text-blue-900">Punto Crítico de Concentración (RF-05.8)</strong>
                  <p className="text-slate-600 mt-1">Desembocadura natural y descarga superficial hacia terreno vecino.</p>
                </div>
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>

      {/* Surface Statistics by Susceptibility Level (RF-08.8) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <h4 className="font-bold text-slate-900 text-sm">
              Estadísticas de Superficie Afectada por Nivel de Riesgo (RF-08.8)
            </h4>
          </div>
          <span className="text-xs text-slate-500">Superficie Total: {parcel.area_ha} ha</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-rose-50 rounded-lg border border-rose-200 text-rose-900">
            <span className="font-semibold block text-[11px] uppercase tracking-wider text-rose-700">Muy Alto (Inundación)</span>
            <div className="text-xl font-bold mt-1">{levels.muy_alto} ha</div>
            <span className="text-[10px] text-rose-600">{((levels.muy_alto / parcel.area_ha) * 100).toFixed(1)}% del terreno</span>
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-900">
            <span className="font-semibold block text-[11px] uppercase tracking-wider text-amber-700">Alto (Erosión)</span>
            <div className="text-xl font-bold mt-1">{levels.alto} ha</div>
            <span className="text-[10px] text-amber-600">{((levels.alto / parcel.area_ha) * 100).toFixed(1)}% del terreno</span>
          </div>

          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200 text-yellow-900">
            <span className="font-semibold block text-[11px] uppercase tracking-wider text-yellow-700">Moderado</span>
            <div className="text-xl font-bold mt-1">{levels.moderado} ha</div>
            <span className="text-[10px] text-yellow-600">{((levels.moderado / parcel.area_ha) * 100).toFixed(1)}% del terreno</span>
          </div>

          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900">
            <span className="font-semibold block text-[11px] uppercase tracking-wider text-emerald-700">Bajo / Estable</span>
            <div className="text-xl font-bold mt-1">{levels.bajo} ha</div>
            <span className="text-[10px] text-emerald-600">{((levels.bajo / parcel.area_ha) * 100).toFixed(1)}% del terreno</span>
          </div>
        </div>
      </div>
    </div>
  );
};
