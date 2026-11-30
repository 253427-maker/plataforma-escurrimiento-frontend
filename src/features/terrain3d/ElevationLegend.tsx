import React from 'react';

interface Props {
  minElevation: number;
  maxElevation: number;
  mode: 'elevation' | 'slope' | 'depression';
}

export const ElevationLegend: React.FC<Props> = ({ minElevation, maxElevation, mode }) => {
  if (mode === 'slope') {
    return (
      <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-md border border-slate-200 text-xs space-y-1.5">
        <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
          Pendientes del Terreno (RF-02.8)
        </span>
        <div className="h-3 w-48 rounded bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-600 shadow-inner" />
        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>0° (Plano)</span>
          <span>15° (Moderada)</span>
          <span>&gt; 30° (Pronunciada)</span>
        </div>
      </div>
    );
  }

  if (mode === 'depression') {
    return (
      <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-md border border-slate-200 text-xs space-y-1.5">
        <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
          Depresiones y Vaguadas (RF-02.9)
        </span>
        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-600 inline-block" />
            <span>Zona Baja / Acumulación</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-slate-300 inline-block" />
            <span>Terreno Elevado</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-md border border-slate-200 text-xs space-y-1.5">
      <div className="flex justify-between items-center text-[11px]">
        <span className="font-bold text-slate-800 uppercase tracking-wider">
          Elevación (msnm) (RF-02.6)
        </span>
        <span className="text-[10px] text-slate-400 font-mono">
          Δ = {(maxElevation - minElevation).toFixed(1)} m
        </span>
      </div>
      <div className="h-3 w-48 rounded bg-gradient-to-r from-blue-700 via-emerald-500 via-amber-400 via-orange-500 to-rose-700 shadow-inner" />
      <div className="flex justify-between text-[10px] text-slate-600 font-mono font-semibold">
        <span>{minElevation.toFixed(0)} m (Baja)</span>
        <span>{((minElevation + maxElevation) / 2).toFixed(0)} m</span>
        <span>{maxElevation.toFixed(0)} m (Alta)</span>
      </div>
    </div>
  );
};
