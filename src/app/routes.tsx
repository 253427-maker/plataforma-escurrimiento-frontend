import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './Layout';
import { LoginPage } from '../features/auth/LoginPage';
import { RoleGuard } from '../features/auth/RoleGuard';
import { ParcelsPage } from '../features/parcels/ParcelsPage';
import { SoilsPage } from '../features/soils/SoilsPage';
import { RainfallPage } from '../features/rainfall/RainfallPage';
import { Terrain3DPage } from '../features/terrain3d/Terrain3DPage';
import { SimulationPage } from '../features/hydrology/SimulationPage';
import { ComparisonPage } from '../features/comparison/ComparisonPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { UsersManagementPage } from '../features/auth/UsersManagementPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/parcels" replace />} />

        {/* Parcels (RF-01) */}
        <Route
          path="/parcels"
          element={
            <RoleGuard allowedRoles={['admin', 'tecnico', 'productor', 'consulta']}>
              <ParcelsPage />
            </RoleGuard>
          }
        />

        {/* Soils and Crops (RF-03) */}
        <Route
          path="/soils"
          element={
            <RoleGuard allowedRoles={['admin', 'tecnico']}>
              <SoilsPage />
            </RoleGuard>
          }
        />

        {/* Rainfall (RF-04) */}
        <Route
          path="/rainfall"
          element={
            <RoleGuard allowedRoles={['admin', 'tecnico']}>
              <RainfallPage />
            </RoleGuard>
          }
        />

        {/* 3D Terrain DEM (RF-02) */}
        <Route
          path="/terrain3d"
          element={
            <RoleGuard allowedRoles={['admin', 'analista', 'productor']}>
              <Terrain3DPage />
            </RoleGuard>
          }
        />

        {/* Hydrological Simulation (RF-05 to RF-08) */}
        <Route
          path="/hydrology"
          element={
            <RoleGuard allowedRoles={['admin', 'analista', 'productor']}>
              <SimulationPage />
            </RoleGuard>
          }
        />

        {/* Comparison (RF-09) */}
        <Route
          path="/comparison"
          element={
            <RoleGuard allowedRoles={['admin', 'analista', 'productor', 'consulta']}>
              <ComparisonPage />
            </RoleGuard>
          }
        />

        {/* Reports (RF-10) */}
        <Route
          path="/reports"
          element={
            <RoleGuard allowedRoles={['admin', 'consulta', 'analista', 'productor']}>
              <ReportsPage />
            </RoleGuard>
          }
        />

        {/* Users & Security RBAC (RF-11) */}
        <Route
          path="/users"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <UsersManagementPage />
            </RoleGuard>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/parcels" replace />} />
    </Routes>
  );
};
