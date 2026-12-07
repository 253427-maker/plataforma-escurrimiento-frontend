import React, { useEffect, useState } from 'react';
import { Modal } from '../../shared/components/Modal';
import { GeoJSONPolygon } from '../../shared/types/parcel';
import { Calculator, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    description: string;
    polygon: GeoJSONPolygon;
    area_ha: number;
    elevation_min: number;
    elevation_max: number;
    soil_type: string;
    crop_type: string;
  }) => Promise<void> | void;
  initialCoordinates?: number[][]; // [ [lng, lat], ... ]
}

// Simple approximation of polygon area in hectares using surveyor formula
function calculateApproxAreaHa(coordinates: number[][]): number {
  if (coordinates.length < 3) return 0;
  let area = 0;
  const n = coordinates.length;
  // Conversion approx at latitude ~16 deg: 1 deg lat = 110.6 km, 1 deg lng = 106.7 km
  const kx = 106700;
  const ky = 110600;

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const xi = coordinates[i][0] * kx;
    const yi = coordinates[i][1] * ky;
    const xj = coordinates[j][0] * kx;
    const yj = coordinates[j][1] * ky;
    area += (xi * yj) - (xj * yi);
  }
  const areaM2 = Math.abs(area) / 2;
  return Number((areaM2 / 10000).toFixed(2));
}

export const ParcelFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
  initialCoordinates,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coordsText, setCoordsText] = useState(
    initialCoordinates
      ? initialCoordinates.map(([lng, lat]) => `${lat.toFixed(5)}, ${lng.toFixed(5)}`).join('\n')
      : '16.7550, -93.1250\n16.7565, -93.1180\n16.7505, -93.1165\n16.7490, -93.1240'
  );
  const [elevationMin, setElevationMin] = useState(520);
  const [elevationMax, setElevationMax] = useState(580);
  const [soilType, setSoilType] = useState('Franco');
  const [cropType, setCropType] = useState('Maíz de temporal');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialCoordinates && initialCoordinates.length >= 3) {
      const pts =
        initialCoordinates.length > 3 &&
        initialCoordinates[0][0] === initialCoordinates[initialCoordinates.length - 1][0] &&
        initialCoordinates[0][1] === initialCoordinates[initialCoordinates.length - 1][1]
          ? initialCoordinates.slice(0, -1)
          : initialCoordinates;
      setCoordsText(pts.map(([lng, lat]) => `${lat.toFixed(5)}, ${lng.toFixed(5)}`).join('\n'));
    }
  }, [isOpen, initialCoordinates]);

  const parsedCoordinates = React.useMemo(() => {
    try {
      const lines = coordsText.split('\n').filter((l) => l.trim().length > 0);
      const pts = lines.map((line) => {
        const parts = line.split(/[,;\s]+/).map(Number);
        if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) {
          throw new Error('Coordenada inválida');
        }
        // User inputs Lat, Lng -> GeoJSON is [Lng, Lat]
        const lat = parts[0];
        const lng = parts[1];
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          throw new Error(`Rango geográfico fuera de límites: ${lat}, ${lng}`);
        }
        return [lng, lat];
      });
      return pts;
    } catch {
      return null;
    }
  }, [coordsText]);

  const approxArea = parsedCoordinates ? calculateApproxAreaHa(parsedCoordinates) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!parsedCoordinates || parsedCoordinates.length < 3) {
      setError('Debes especificar al menos 3 vértices válidos para delimitar el terreno (RF-01.5, RF-01.8).');
      return;
    }

    // Ensure polygon is closed
    const closed = [...parsedCoordinates];
    const first = closed[0];
    const last = closed[closed.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      closed.push(first);
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name,
        description,
        polygon: {
          type: 'Polygon',
          coordinates: [closed],
        },
        area_ha: approxArea || 10.0,
        elevation_min: Number(elevationMin),
        elevation_max: Number(elevationMax),
        soil_type: soilType,
        crop_type: cropType,
      });
      setName('');
      setDescription('');
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo guardar la parcela en el servidor.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delimitación y Registro de Parcela (RF-01)">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nombre de la Parcela / Terreno Agrícola (RF-01.6)
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ej. Parcela San Isidro - Tablón 4"
            className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Descripción y Referencias de Ubicación
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Terreno agrícola con pendiente regular colindante a río Suchiapa..."
            className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Coordenadas */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-slate-700">
              Vértices del Polígono: Latitud, Longitud (RF-01.1, RF-01.8)
            </label>
            <span className="text-[11px] text-slate-500">Un punto por línea</span>
          </div>
          <textarea
            rows={4}
            required
            value={coordsText}
            onChange={(e) => setCoordsText(e.target.value)}
            className="w-full text-xs font-mono p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-slate-50"
            placeholder="16.7550, -93.1250"
          />
        </div>

        {/* Cálculo automático de superficie */}
        <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-800">
            <Calculator className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">Superficie Calculada Automáticamente (RF-01.7):</span>
          </div>
          <span className="font-bold text-emerald-700 text-sm">
            {approxArea} hectáreas ({ (approxArea * 10000).toLocaleString('es-MX') } m²)
          </span>
        </div>

        {/* Elevación y cultivo */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Elevación Mínima (m.s.n.m.) (RF-01.2)
            </label>
            <input
              type="number"
              value={elevationMin}
              onChange={(e) => setElevationMin(Number(e.target.value))}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Elevación Máxima (m.s.n.m.) (RF-01.2)
            </label>
            <input
              type="number"
              value={elevationMax}
              onChange={(e) => setElevationMax(Number(e.target.value))}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Textura de Suelo
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-white"
            >
              <option value="Franco">Franco</option>
              <option value="Franco-arcilloso">Franco-arcilloso</option>
              <option value="Arcilloso">Arcilloso</option>
              <option value="Limoso">Limoso</option>
              <option value="Arenoso">Arenoso</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cultivo Establecido
            </label>
            <input
              type="text"
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              placeholder="ej. Maíz, Café, Caña"
              className="w-full text-xs p-2 border border-slate-300 rounded-lg"
            />
          </div>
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
            disabled={submitting}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold shadow-sm"
          >
            {submitting ? 'Guardando...' : 'Guardar Parcela'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
