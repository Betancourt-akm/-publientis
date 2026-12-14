import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { FaPauseCircle, FaBriefcase, FaHome } from 'react-icons/fa';
import { usePlatformConfig } from '../../context/PlatformConfigContext';
import './ModuleRouteGuard.css';

const MODULE_LABELS = {
  academicAndJobsEnabled: 'Prácticas Académicas y Empleabilidad',
  studentShowcaseEnabled: 'Vitrina de Procesos y Talento Estudiantil',
  socialNetworkEnabled: 'Red Social, Comunidad y Mensajería P2P',
  marketplaceEnabled: 'Tienda y Catálogo Comercial',
};

const ModuleRouteGuard = ({ flag, moduleName, redirectTo = null, children }) => {
  const { isModuleEnabled, loading } = usePlatformConfig();

  if (loading && !isModuleEnabled(flag)) {
    return (
      <div className="module-guard-loading">
        <div className="module-guard-spinner" />
        <p>Verificando disponibilidad del módulo...</p>
      </div>
    );
  }

  if (!isModuleEnabled(flag)) {
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    const label = moduleName || MODULE_LABELS[flag] || 'Este módulo';

    return (
      <section className="module-guard-page">
        <div className="module-guard-card">
          <div className="module-guard-icon">
            <FaPauseCircle />
          </div>
          <span className="module-guard-badge">Módulo en pausa</span>
          <h1 className="module-guard-title">{label} no está activo actualmente</h1>
          <p className="module-guard-text">
            La administración de Publientis mantiene esta sección desactivada temporalmente
            para enfocar la plataforma en prácticas académicas, empleabilidad y procesos estudiantiles.
          </p>
          <div className="module-guard-actions">
            <Link to="/jobs" className="module-guard-btn module-guard-btn--primary">
              <FaBriefcase />
              Ver prácticas y vacantes
            </Link>
            <Link to="/" className="module-guard-btn module-guard-btn--secondary">
              <FaHome />
              Volver al inicio
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
};

export default ModuleRouteGuard;
