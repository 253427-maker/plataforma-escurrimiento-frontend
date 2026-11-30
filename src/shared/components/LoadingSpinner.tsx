import React from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  message?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<Props> = ({ message = 'Cargando información...', className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-slate-500 gap-3 ${className}`}>
      <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};
