import React from 'react';
import { ParcelMetadata } from '../types/parcel';
import { CheckCircle2, Calculator } from 'lucide-react';

interface Props {
  metadata?: ParcelMetadata;
  showDetails?: boolean;
}

export const MetadataBadge: React.FC<Props> = ({ metadata, showDetails = false }) => {
  if (!metadata) return null;

  const isMeasured = metadata.type === 'MEDIDO';

  return (
    <div className="inline-flex items-center gap-1.5 text-xs">
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium tracking-wide border shadow-sm ${
          isMeasured
            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
            : 'bg-amber-50 text-amber-800 border-amber-300'
        }`}
        title={metadata.source || (isMeasured ? 'Dato medido directamente en campo' : 'Resultado estimado por modelo numérico')}
      >
        {isMeasured ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>DATO MEDIDO</span>
          </>
        ) : (
          <>
            <Calculator className="w-3.5 h-3.5 text-amber-600" />
            <span>ESTIMACIÓN MODELADA</span>
          </>
        )}
      </span>

      {showDetails && metadata.source && (
        <span className="text-slate-500 italic text-[11px]">
          ({metadata.source})
        </span>
      )}
    </div>
  );
};
