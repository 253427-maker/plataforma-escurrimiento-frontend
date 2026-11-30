import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { ScenarioComparisonItem } from '../../shared/types/simulation';

interface Props {
  scenarios: ScenarioComparisonItem[];
}

export const ComparisonCharts: React.FC<Props> = ({ scenarios }) => {
  const chartData = scenarios.map((s) => ({
    name: s.intensity_level,
    lluvia_mm: s.precipitation_mm,
    escurrimiento_m3: s.runoff_volume_m3,
    infiltracion_m3: s.infiltrated_volume_m3,
    caudal_pico_m3s: s.peak_flow_m3_s,
    area_inundable_ha: s.flood_area_ha,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Runoff vs Infiltration Volumes (Bar Chart) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div>
          <h4 className="font-bold text-slate-800 text-sm">
            Distribución de Volúmenes: Escurrimiento vs Infiltración (m³) (RF-09.4)
          </h4>
          <p className="text-[11px] text-slate-500">
            Comparativa volumétrica acumulada en metros cúbicos ($m^3$).
          </p>
        </div>

        <div className="h-64 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="escurrimiento_m3" name="Escurrimiento Superficial (m³)" fill="#0284c7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="infiltracion_m3" name="Volumen Infiltrado (m³)" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Peak Flow Discharge Qp (Line Chart) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div>
          <h4 className="font-bold text-slate-800 text-sm">
            Caudal Pico de Descarga $Q_p$ (m³/s) (RF-09.7)
          </h4>
          <p className="text-[11px] text-slate-500">
            Respuesta hidrológica máxima instantánea según el Método Racional.
          </p>
        </div>

        <div className="h-64 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="caudal_pico_m3s"
                name="Caudal Pico Qp (m³/s)"
                stroke="#0f766e"
                strokeWidth={3}
                dot={{ r: 5, fill: '#0f766e' }}
              />
              <Line
                type="monotone"
                dataKey="area_inundable_ha"
                name="Área Inundable (ha)"
                stroke="#e11d48"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 4, fill: '#e11d48' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
