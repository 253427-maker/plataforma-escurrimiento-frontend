import React, { useState } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Parcel } from '../../shared/types/parcel';
import { LatLngExpression } from 'leaflet';
import { MapPin, Eye } from 'lucide-react';

interface Props {
  parcels: Parcel[];
  activeParcel: Parcel | null;
  onSelectParcel: (parcel: Parcel) => void;
  isDrawingMode?: boolean;
  onPolygonCreated?: (coordinates: number[][]) => void;
}

// Map click handler for drawing
const MapClickHandler: React.FC<{
  isDrawing: boolean;
  onAddPoint: (pt: [number, number]) => void;
}> = ({ isDrawing, onAddPoint }) => {
  useMapEvents({
    click(e) {
      if (isDrawing) {
        onAddPoint([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
};

export const ParcelMap2D: React.FC<Props> = ({
  parcels,
  activeParcel,
  onSelectParcel,
  isDrawingMode = false,
  onPolygonCreated,
}) => {
  const [drawingPoints, setDrawingPoints] = useState<[number, number][]>([]);
  const [mapType, setMapType] = useState<'osm' | 'satellite'>('osm');

  const defaultCenter: LatLngExpression = [16.753, -93.122];

  const handleAddPoint = (pt: [number, number]) => {
    setDrawingPoints((prev) => [...prev, pt]);
  };

  const handleFinishDrawing = () => {
    if (drawingPoints.length >= 3 && onPolygonCreated) {
      // GeoJSON expects [lng, lat]
      const geoJsonCoords = drawingPoints.map(([lat, lng]) => [lng, lat]);
      // Close polygon
      geoJsonCoords.push(geoJsonCoords[0]);
      onPolygonCreated(geoJsonCoords);
      setDrawingPoints([]);
    }
  };

  const handleCancelDrawing = () => {
    setDrawingPoints([]);
  };

  return (
    <div className="relative isolate z-0 w-full h-[540px] rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
      {/* Map Layer Switcher & Drawing Tools */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
        <div className="bg-white/95 backdrop-blur-sm p-1.5 rounded-lg shadow-md border border-slate-200 flex gap-1 text-xs font-medium">
          <button
            onClick={() => setMapType('osm')}
            className={`px-2.5 py-1 rounded transition-colors ${
              mapType === 'osm'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Mapa Topo
          </button>
          <button
            onClick={() => setMapType('satellite')}
            className={`px-2.5 py-1 rounded transition-colors ${
              mapType === 'satellite'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Satélite
          </button>
        </div>

        {isDrawingMode && (
          <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-md border border-emerald-300 text-xs space-y-2">
            <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Modo Delimitación 2D</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Haz clic en el mapa para marcar los vértices del terreno ({drawingPoints.length} puntos).
            </p>
            <div className="flex gap-2 pt-1">
              <button
                disabled={drawingPoints.length < 3}
                onClick={handleFinishDrawing}
                className="px-2.5 py-1 bg-emerald-600 disabled:bg-slate-300 text-white rounded font-medium shadow-sm transition-colors"
              >
                Cerrar Polígono
              </button>
              <button
                onClick={handleCancelDrawing}
                className="px-2 py-1 text-slate-600 hover:bg-slate-100 rounded"
              >
                Limpiar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Legend / Info Overlay */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow border border-slate-200 text-[11px] text-slate-600 flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-500/40 border border-emerald-600 inline-block" />
          <span>Parcela Activa</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-500/30 border border-blue-500 inline-block" />
          <span>Terrenos Agrícolas</span>
        </div>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={14}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <MapClickHandler isDrawing={isDrawingMode} onAddPoint={handleAddPoint} />

        {mapType === 'osm' ? (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        ) : (
          <TileLayer
            attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        )}

        {/* Existing Parcels */}
        {parcels.map((parcel) => {
          const isSelected = activeParcel?.id === parcel.id;
          const coords = parcel.polygon.coordinates[0];
          // Leaflet expects [lat, lng]
          const latLngs: LatLngExpression[] = coords.map(([lng, lat]) => [lat, lng]);

          return (
            <Polygon
              key={parcel.id}
              positions={latLngs}
              pathOptions={{
                color: isSelected ? '#059669' : '#0284c7',
                fillColor: isSelected ? '#10b981' : '#38bdf8',
                fillOpacity: isSelected ? 0.45 : 0.25,
                weight: isSelected ? 3 : 1.5,
              }}
              eventHandlers={{
                click: () => onSelectParcel(parcel),
              }}
            >
              <Popup>
                <div className="p-1 space-y-1 text-xs">
                  <div className="font-bold text-slate-900">{parcel.name}</div>
                  <div className="text-slate-500">{parcel.description}</div>
                  <div className="text-emerald-700 font-semibold">
                    Superficie: {parcel.area_ha} ha
                  </div>
                  <div className="text-slate-600">
                    Suelo: {parcel.soil_type || 'No especificado'}
                  </div>
                  <button
                    onClick={() => onSelectParcel(parcel)}
                    className="w-full mt-2 py-1 px-2 bg-emerald-600 text-white rounded font-medium text-[11px] flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Seleccionar como Parcela Activa</span>
                  </button>
                </div>
              </Popup>
            </Polygon>
          );
        })}

        {/* Active Drawing Preview */}
        {drawingPoints.length > 0 && (
          <>
            {drawingPoints.map((pt, idx) => (
              <Marker key={idx} position={pt}>
                <Popup>Vértice {idx + 1}: {pt[0].toFixed(5)}, {pt[1].toFixed(5)}</Popup>
              </Marker>
            ))}
            {drawingPoints.length >= 3 && (
              <Polygon
                positions={drawingPoints}
                pathOptions={{
                  color: '#10b981',
                  fillColor: '#34d399',
                  fillOpacity: 0.35,
                  dashArray: '4, 4',
                }}
              />
            )}
          </>
        )}
      </MapContainer>
    </div>
  );
};
