import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { api } from '../../shared/api/client';
import { DemGridData } from '../../shared/types/simulation';
import { TerrainViewer3D } from './TerrainViewer3D';
import { ElevationLegend } from './ElevationLegend';
import { MetadataBadge } from '../../shared/components/MetadataBadge';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import {
  Box,
  Layers,
  RotateCw,
  Mountain,
  Eye,
  Sliders,
  Maximize2,
  Sparkles,
} from 'lucide-react';

export const Terrain3DPage: React.FC = () => {
  const { activeParcel } = useAppStore();
  const [demData, setDemData] = useState<DemGridData | null>(null);
  const [loading, setLoading] = useState(true);

  // 3D Visualizer States (RF-02)
  const [colorMode, setColorMode] = useState<'elevation' | 'slope' | 'depression'>('elevation');
  const [verticalExaggeration, setVerticalExaggeration] = useState(2.0);
  const [showWireframe, setShowWireframe] = useState(false);
  const [showFlowOverlay, setShowFlowOverlay] = useState(true);

  useEffect(() => {
    if (!activeParcel) return;
    setLoading(true);
    api.getDemGrid(activeParcel.id)
      .then(setDemData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeParcel]);

  if (!activeParcel) {
    return (
      <div className="p-12 bg-white rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
        Por favor selecciona una parcela activa en el módulo de <strong>Gestión de Parcelas</strong> para proyectar su modelo topográfico tridimensional.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <Box className="w-4 h-4" />
            <span>Modelado Tridimensional del Terreno (RF-02)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Visor Topográfico 3D Interactivo</h1>
          <p className="text-sm text-slate-500">
            Terreno activo: <span className="font-semibold text-emerald-800">{activeParcel.name}</span> ({activeParcel.area_ha} ha) — Malla DEM remuestreada (128×128 nodos).
          </p>
        </div>

        {demData && <MetadataBadge metadata={demData.metadata} showDetails />}
      </div>

      {/* 3D Canvas Container */}
      <div className="relative w-full rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
        {/* Floating Controls Bar (Top Left) */}
        <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2">
          {/* Mode Selector */}
          <div className="bg-slate-800/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700 flex gap-1 text-xs">
            <button
              onClick={() => setColorMode('elevation')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                colorMode === 'elevation'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              Elevaciones (RF-02.6)
            </button>
            <button
              onClick={() => setColorMode('slope')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                colorMode === 'slope'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              Pendientes (RF-02.8)
            </button>
            <button
              onClick={() => setColorMode('depression')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                colorMode === 'depression'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              Depresiones (RF-02.9)
            </button>
          </div>

          {/* Overlays */}
          <div className="bg-slate-800/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700 flex gap-2 text-xs text-slate-300 items-center px-3">
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-white">
              <input
                type="checkbox"
                checked={showWireframe}
                onChange={(e) => setShowWireframe(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-0"
              />
              <span>Malla</span>
            </label>
            <span className="text-slate-600">|</span>
            <label className="flex items-center gap-1.5 cursor-pointer hover:text-white">
              <input
                type="checkbox"
                checked={showFlowOverlay}
                onChange={(e) => setShowFlowOverlay(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-0"
              />
              <span>Rutas de Flujo (RF-02.10)</span>
            </label>
          </div>
        </div>

        {/* Exaggeration Slider (Top Right) */}
        <div className="absolute top-4 right-4 z-20 bg-slate-800/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-700 text-xs text-white space-y-1 w-56">
          <div className="flex justify-between items-center text-[11px] font-semibold text-slate-300">
            <span>Exageración Vertical:</span>
            <span className="font-mono text-emerald-400">{verticalExaggeration.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="4.0"
            step="0.2"
            value={verticalExaggeration}
            onChange={(e) => setVerticalExaggeration(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
        </div>

        {/* Legend (Bottom Left) */}
        {demData && (
          <div className="absolute bottom-4 left-4 z-20">
            <ElevationLegend
              minElevation={demData.min_elevation}
              maxElevation={demData.max_elevation}
              mode={colorMode}
            />
          </div>
        )}

        {/* Instructions pill (Bottom Right) */}
        <div className="absolute bottom-4 right-4 z-20 bg-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-[11px] text-slate-400 flex items-center gap-2">
          <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Clic + Arrastrar para rotar / Rueda para zoom / Clic derecho para desplazar</span>
        </div>

        {/* Three.js Viewer Canvas */}
        {loading || !demData ? (
          <div className="h-[560px] flex items-center justify-center text-slate-400">
            <LoadingSpinner message="Construyendo malla tridimensional 128x128..." />
          </div>
        ) : (
          <TerrainViewer3D
            demData={demData}
            colorMode={colorMode}
            verticalExaggeration={verticalExaggeration}
            showWireframe={showWireframe}
            showFlowOverlay={showFlowOverlay}
          />
        )}
      </div>

      {/* Topographic Metrics */}
      {demData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] text-slate-400 font-semibold uppercase block">
              Punto Más Alto (RF-02.7)
            </span>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {demData.max_elevation.toFixed(1)} msnm
            </div>
            <span className="text-[11px] text-emerald-600 font-medium">Vértice Noroeste</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] text-slate-400 font-semibold uppercase block">
              Punto Más Bajo / Vaguada (RF-02.7)
            </span>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {demData.min_elevation.toFixed(1)} msnm
            </div>
            <span className="text-[11px] text-blue-600 font-medium">Desembocadura Sur</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] text-slate-400 font-semibold uppercase block">
              Desnivel Topográfico (Δz)
            </span>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {(demData.max_elevation - demData.min_elevation).toFixed(1)} metros
            </div>
            <span className="text-[11px] text-slate-500">Gradiente hidráulico favorable</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] text-slate-400 font-semibold uppercase block">
              Resolución de Malla
            </span>
            <div className="text-xl font-bold text-slate-900 mt-1">
              128 × 128 nodos
            </div>
            <span className="text-[11px] text-slate-500 font-mono">16,384 puntos muestreados</span>
          </div>
        </div>
      )}
    </div>
  );
};
