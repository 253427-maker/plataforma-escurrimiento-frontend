import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppStore } from '../../shared/store/useAppStore';
import { UserRole } from '../../shared/types/auth';
import { ShieldAlert } from 'lucide-react';

interface Props {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const RoleGuard: React.FC<Props> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated } = useAppStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-full min-h-[50vh]">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Acceso Restringido por Rol</h2>
        <p className="text-slate-600 max-w-md text-sm mb-6">
          Tu rol actual (<span className="font-semibold text-slate-800">{user.role}</span>) no tiene los permisos necesarios para acceder a este módulo técnico.
        </p>
        <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full border">
          Roles autorizados: {allowedRoles.join(', ')}
        </span>
      </div>
    );
  }

  return <>{children}</>;
};
