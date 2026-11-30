import React from 'react';
import { ScsCnResult } from '../../shared/types/simulation';
import { Droplet, ArrowDownRight, Layers, Calculator } from 'lucide-react';

interface Props {
  scsData: ScsCnResult;
  precipitationMm: number;
}

export const ResultsScsCnCard: React.FC<Props> = ({ scsData, precipitationMm }) => {
  const runoffPercentage = Number(((scsData.runoff_depth_q_mm / precipitationMm) * 100).toFixed(1));
  const infiltratedPercentage = Number((100 - runoffPercentage).toFixed(1));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Método SCS-CN (Número de Curva)</h4>
            <span className="text-[11px] text-slate-500">Balance Hídrico y Escurrimiento Directo</span>
          </div>
        </div>
        <span className="font-mono text-xs font-bold bg-blue-50 text-blue-800 px-2.5 py-1 rounded-full border border-blue-200">
          CN = {scsData.cn}
        </span>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
            Lámina Escurrida $Q$
          </span>
          <div className="text-2xl font-extrabold text-blue-700 mt-0.5">
            {scsData.runoff_depth_q_mm} mm
          </div>
          <span className="text-[10px] text-slate-400">
            {runoffPercentage}% de la lluvia caída
          </span>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
            Volumen Escurrido
          </span>
          <div className="text-2xl font-extrabold text-blue-900 mt-0.5">
            {scsData.total_volume_runoff_m3.toLocaleString('es-MX')} m³
          </div>
          <span className="text-[10px] text-slate-400">
            Agua que fluye superficialmente
          </span>
        </div>
      </div>

      {/* Infiltration vs Runoff Progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-blue-700">Escurrimiento ({runoffPercentage}%)</span>
          <span className="text-emerald-700">Infiltración ({infiltratedPercentage}%)</span>
        </div>
        <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
          <div
            style={{ width: `${runoffPercentage}%` }}
            className="bg-blue-600 transition-all duration-500"
          />
          <div
            style={{ width: `${infiltratedPercentage}%` }}
            className="bg-emerald-500 transition-all duration-500"
          />
        </div>
      </div>

      {/* Mathematical Breakdown (Sección 3.2) */}
      <div className="bg-slate-50/70 p-3 rounded-lg border border-slate-200 text-xs space-y-1.5 text-slate-600">
        <div className="font-semibold text-slate-800 text-[11px] mb-1">
          Variables del Modelo Matemático:
        </div>
        <div className="flex justify-between">
          <span>Retención Potencial Máxima $S = (25400/CN) - 254$:</span>
          <span className="font-mono font-bold text-slate-800">{scsData.retention_s_mm} mm</span>
        </div>
        <div className="flex justify-between">
          <span>Abstracción Inicial $I_a = 0.2 \cdot S$:</span>
          <span className="font-mono font-bold text-slate-800">{scsData.initial_abstraction_ia_mm} mm</span>
        </div>
        <div className="flex justify-between">
          <span>Volumen Total Infiltrado $(P - Q)$:</span>
          <span className="font-mono font-bold text-emerald-700">{scsData.total_volume_infiltrated_m3.toLocaleString('es-MX')} m³</span>
        </div>
      </div>
    </div>
  );
};
