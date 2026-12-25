import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import UniversityDashboard from '../pages/dashboards/UniversityDashboard';
import FacultyDashboard from '../pages/dashboards/FacultyDashboard';
import ProgramDashboard from '../pages/dashboards/ProgramDashboard';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { canAccessDashboard } from '../utils/dashboardSwitcher';

/**
 * Rutas de Dashboards Adaptativos
 * 
 * Cada dashboard tiene protección basada en jerarquía:
 * - UniversityDashboard: Solo ADMIN/OWNER con university
 * - FacultyDashboard: Solo FACULTY con facultyRef
 * - ProgramDashboard: Solo DOCENTE con academicProgramRef
 */

const DashboardGuard = ({ children, level }) => {
  // Mismo usuario que valida ProtectedRoute: el del contexto llega después y al recargar redirigía al inicio
  const user = useSelector((state) => state.user.user);

  if (!canAccessDashboard(user, level)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

const dashboardRoutes = [
  {
    path: 'dashboard/university',
    element: (
      <ProtectedRoute allowedRoles={['ADMIN', 'OWNER']}>
        <DashboardGuard level="university">
          <UniversityDashboard />
        </DashboardGuard>
      </ProtectedRoute>
    )
  },
  {
    path: 'dashboard/faculty',
    element: (
      <ProtectedRoute allowedRoles={['FACULTY']}>
        <DashboardGuard level="faculty">
          <FacultyDashboard />
        </DashboardGuard>
      </ProtectedRoute>
    )
  },
  {
    path: 'dashboard/program',
    element: (
      <ProtectedRoute allowedRoles={['DOCENTE']}>
        <DashboardGuard level="program">
          <ProgramDashboard />
        </DashboardGuard>
      </ProtectedRoute>
    )
  }
];

export default dashboardRoutes;
