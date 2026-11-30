import React, { useState } from 'react';
import { Modal } from '../../shared/components/Modal';
import { RainfallEvent } from '../../shared/types/rainfall';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  stationId: string;
  onImportSuccess: (events: Partial<RainfallEvent>[]) => void;
}

export const RainfallUploadModal: React.FC<Props> = ({
  isOpen,
  onClose,
  stationId,
  onImportSuccess,
}) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<Partial<RainfallEvent>[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError(null);
    setParsedRows([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawJson: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet);

        if (rawJson.length === 0) {
          throw new Error('La hoja de cálculo no contiene filas con datos.');
        }

        const events: Partial<RainfallEvent>[] = rawJson.map((row) => {
          const pMm = Number(row['Precipitacion_mm'] ?? row['precipitacion'] ?? row['mm'] ?? 45.0);
          const durH = Number(row['Duracion_horas'] ?? row['duracion'] ?? row['horas'] ?? 2.0);
          const dateStr = String(row['Fecha'] ?? row['fecha'] ?? new Date().toISOString().slice(0, 10));

          return {
            station_id: stationId,
            precipitation_mm: pMm,
            duration_hours: durH,
            intensity_mm_h: durH > 0 ? Number((pMm / durH).toFixed(2)) : pMm,
            start_time: `${dateStr}T12:00:00Z`,
            end_time: `${dateStr}T14:00:00Z`,
          };
        });

        setParsedRows(events);
      } catch (err: unknown) {
        setError(`Error al interpretar archivo CSV/Excel: ${(err as Error).message}`);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleConfirm = () => {
    if (parsedRows.length > 0) {
      onImportSuccess(parsedRows);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Carga Masiva Pluviométrica (CSV / Excel) (RF-04.8)"
    >
      <div className="space-y-4">
        <p className="text-xs text-slate-600">
          Sube series históricas de precipitación registradas por estaciones meteorológicas automatizadas o convencionales.
        </p>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors bg-slate-50/50">
          <UploadCloud className="w-10 h-10 text-emerald-600 mb-2" />
          <p className="text-xs font-semibold text-slate-700 mb-1">
            Arrastra tu archivo CSV o Excel aquí
          </p>
          <span className="text-[11px] text-slate-400 mb-4">
            Columnas recomendadas: Fecha, Precipitacion_mm, Duracion_horas
          </span>

          <label className="cursor-pointer px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold shadow-sm transition-colors">
            Examinar archivos (.csv, .xlsx)
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {fileName && (
          <div className="p-3 bg-slate-100 rounded-lg flex items-center justify-between text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold">{fileName}</span>
            </div>
            {parsedRows.length > 0 && (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {parsedRows.length} eventos detectados
              </span>
            )}
          </div>
        )}

        <div className="pt-4 flex justify-end gap-2 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={parsedRows.length === 0}
            onClick={handleConfirm}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
          >
            Ingresar {parsedRows.length} Registros
          </button>
        </div>
      </div>
    </Modal>
  );
};
