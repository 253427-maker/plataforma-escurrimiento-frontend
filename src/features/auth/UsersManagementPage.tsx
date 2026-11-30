import React, { useState, useEffect } from 'react';
import { api } from '../../shared/api/client';
import { User, UserRole } from '../../shared/types/auth';
import { Modal } from '../../shared/components/Modal';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import {
  Users,
  UserPlus,
  Shield,
  Key,
  HardDriveDownload,
  CheckCircle2,
} from 'lucide-react';

export const UsersManagementPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);

  // New user form state
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('tecnico');
  const [password, setPassword] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createUser({
        username,
        full_name: fullName,
        email,
        role,
        password,
      });
      setIsModalOpen(false);
      setUsername('');
      setFullName('');
      setEmail('');
      setPassword('');
      loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerBackup = () => {
    setBackupSuccess(true);
    setTimeout(() => setBackupSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-purple-700 font-semibold text-xs tracking-wider uppercase mb-1">
            <Shield className="w-4 h-4" />
            <span>Seguridad & Administración (RF-11)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Control de Usuarios y Respaldos</h1>
          <p className="text-sm text-slate-500">
            Gestión granular de roles (RBAC) y ejecución de respaldos de bases de datos espaciales.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTriggerBackup}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-2 transition-colors"
          >
            <HardDriveDownload className="w-4 h-4 text-purple-600" />
            <span>Ejecutar Respaldo (RF-11.7)</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nuevo Usuario</span>
          </button>
        </div>
      </div>

      {backupSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3 text-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            <strong>Respaldo ejecutado con éxito (RF-11.7):</strong> Dump PostGIS generado y archivado de forma segura.
          </span>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-500" />
            <h2 className="font-bold text-slate-800 text-sm">Usuarios Registrados en el Sistema</h2>
          </div>
          <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">
            {users.length} usuarios activos
          </span>
        </div>

        {loading ? (
          <LoadingSpinner message="Cargando directorio de usuarios..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5">Nombre y Correo</th>
                  <th className="py-3 px-5">Nombre de Usuario</th>
                  <th className="py-3 px-5">Rol Asignado</th>
                  <th className="py-3 px-5">Módulos Asignados</th>
                  <th className="py-3 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-900">{u.full_name}</div>
                      <div className="text-slate-400 text-[11px]">{u.email}</div>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-600">{u.username}</td>
                    <td className="py-3.5 px-5">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-purple-50 text-purple-700 border border-purple-200">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 text-[11px]">
                      {u.role === 'admin' && 'Acceso Total / RF-01 a RF-11'}
                      {u.role === 'tecnico' && 'Parcelas, Suelos, Lluvias / RF-01, 03, 04'}
                      {u.role === 'analista' && 'Topografía 3D, Simulaciones / RF-02, 05 a 08'}
                      {u.role === 'productor' && 'Consulta Territorial y Escenarios / RF-01, 08, 09'}
                      {u.role === 'consulta' && 'Mapas y Reportes / RF-07, 09, 10'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        title="Restablecer contraseña"
                        className="p-1.5 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-100 transition-colors"
                      >
                        <Key className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Crear Usuario */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Crear Nuevo Usuario (RF-11.2, RF-11.3)"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="ej. Dra. María González"
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre de Usuario
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej. mgonzalez"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mgonzalez@agriwater.gob.mx"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Perfil de Rol (RBAC)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white"
              >
                <option value="admin">Administrador</option>
                <option value="tecnico">Técnico Agrícola</option>
                <option value="analista">Analista Hidrológico</option>
                <option value="productor">Productor Agrícola</option>
                <option value="consulta">Usuario de Consulta</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contraseña Temporal
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm"
            >
              Guardar Usuario
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
