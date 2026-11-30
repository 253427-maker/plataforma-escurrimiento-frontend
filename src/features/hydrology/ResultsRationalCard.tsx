import React from 'react';
import { RationalResult } from '../../shared/types/simulation';
import { Gauge, Zap, Info } from 'lucide-react';

interface Props {
  rationalData: RationalResult;
}

export const ResultsRationalCard: React.FC<Props> = ({ rationalData }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
            <Gauge className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Método Racional Americano</h4>
            <span className="text-[11px] text-slate-500">Estimación de Caudal Pico de Descarga</span>
          </div>
        </div>
        <span className="font-mono text-xs font-bold bg-teal-50 text-teal-800 px-2.5 py-1 rounded-full border border-teal-200">
          C = {rationalData.runoff_coefficient_c}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
            Caudal Pico $Q_p$
          </span>
          <div className="text-2xl font-extrabold text-teal-700 mt-0.5">
            {rationalData.peak_flow_qp_m3_s} m³/s
          </div>
          <span className="text-[10px] text-slate-400">
            Descarga máxima instantánea
          </span>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
            Gasto Equivalente
          </span>
          <div className="text-2xl font-extrabold text-teal-900 mt-0.5">
            {(rationalData.peak_flow_qp_m3_s * 1000).toFixed(0)} L/s
          </div>
          <span className="text-[10px] text-slate-400">
            Litros por segundo en desagüe
          </span>
        </div>
      </div>

      {/* Formula breakdown */}
      <div className="bg-slate-50/70 p-3 rounded-lg border border-slate-200 text-xs space-y-1.5 text-slate-600">
        <div className="font-semibold text-slate-800 text-[11px] mb-1">
          Formulación: $Q_p = (C \cdot I \cdot A) / 360$
        </div>
        <div className="flex justify-between">
          <span>Coeficiente de Escorrentía ($C$):</span>
          <span className="font-mono font-bold text-slate-800">{rationalData.runoff_coefficient_c}</span>
        </div>
        <div className="flex justify-between">
          <span>Intensidad de Lluvia ($I$):</span>
          <span className="font-mono font-bold text-slate-800">{rationalData.intensity_mm_h} mm/h</span>
        </div>
        <div className="flex justify-between">
          <span>Área de Aportación ($A$):</span>
          <span className="font-mono font-bold text-slate-800">{rationalData.area_ha} ha</span>
        </div>
      </div>
    </div>
  );
};
