import React, { useEffect, useState } from 'react';
import {
  FaBriefcase,
  FaGraduationCap,
  FaUsers,
  FaShoppingCart,
  FaSave,
  FaUndo,
  FaCheckCircle,
  FaExclamationCircle,
  FaSlidersH,
} from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import {
  DEFAULT_PLATFORM_FLAGS,
  usePlatformConfig,
} from '../../context/PlatformConfigContext';
import './PlatformModulesAdmin.css';

const MODULE_DEFINITIONS = [
  {
    key: 'academicAndJobsEnabled',
    title: 'Prácticas Académicas y Empleabilidad',
    category: 'Core',
    icon: FaBriefcase,
    description:
      'Controla prácticas académicas (con o sin patrocinio económico), ofertas de empleo, postulaciones, portafolio, generador de CV, favoritos y evaluaciones post-práctica.',
    routesHint: '/jobs, /perfil/portafolio, /evaluaciones, /saved-candidates',
  },
  {
    key: 'studentShowcaseEnabled',
    title: 'Vitrina de Procesos y Talento Estudiantil',
    category: 'Core',
    icon: FaGraduationCap,
    description:
      'Controla la visibilidad de perfiles académicos, evidencias y vitrina pública de talento estudiantil para empresas y entidades.',
    routesHint: '/academic/profile/*, /academic/publication/*, /api/marketplace',
  },
  {
    key: 'socialNetworkEnabled',
    title: 'Red Social, Comunidad y Chat P2P',
    category: 'Secundario',
    icon: FaUsers,
    description:
      'Controla el feed social (/comunidad), solicitudes y lista de amigos, y el chat flotante peer-to-peer entre usuarios.',
    routesHint: '/comunidad, /friends, /api/friends, /api/chat',
  },
  {
    key: 'marketplaceEnabled',
    title: 'Tienda y Catálogo Comercial (E-commerce)',
    category: 'Secundario',
    icon: FaShoppingCart,
    description:
      'Controla el catálogo comercial legacy, carrito de compras, lista de deseos, checkout, órdenes, cupones y pasarelas de tienda.',
    routesHint: '/productos, /cart, /checkout, /mis-ordenes, /api/products',
  },
];

const PlatformModulesAdmin = () => {
  const { config, updateConfig, refreshConfig } = usePlatformConfig();
  const [draft, setDraft] = useState({
    academicAndJobsEnabled: config.academicAndJobsEnabled,
    studentShowcaseEnabled: config.studentShowcaseEnabled,
    socialNetworkEnabled: config.socialNetworkEnabled,
    marketplaceEnabled: config.marketplaceEnabled,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(config.updatedAt || null);

  useEffect(() => {
    let mounted = true;
    const loadAdminConfig = async () => {
      try {
        const { data } = await axiosInstance.get('/api/admin/platform/config');
        if (mounted && data?.success && data?.data) {
          setDraft({
            academicAndJobsEnabled: Boolean(data.data.academicAndJobsEnabled),
            studentShowcaseEnabled: Boolean(data.data.studentShowcaseEnabled),
            socialNetworkEnabled: Boolean(data.data.socialNetworkEnabled),
            marketplaceEnabled: Boolean(data.data.marketplaceEnabled),
          });
          setLastUpdated(data.data.updatedAt || null);
        }
      } catch (err) {
        if (mounted) {
          setFeedback({
            type: 'error',
            text:
              err?.response?.data?.message ||
              'No se pudo cargar la configuración desde el servidor. Mostrando valores actuales.',
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAdminConfig();
    return () => {
      mounted = false;
    };
  }, []);

  const hasChanges =
    draft.academicAndJobsEnabled !== Boolean(config.academicAndJobsEnabled) ||
    draft.studentShowcaseEnabled !== Boolean(config.studentShowcaseEnabled) ||
    draft.socialNetworkEnabled !== Boolean(config.socialNetworkEnabled) ||
    draft.marketplaceEnabled !== Boolean(config.marketplaceEnabled);

  const handleToggle = (key) => {
    setFeedback(null);
    setDraft((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const result = await updateConfig(draft);
    if (result.success) {
      setLastUpdated(result.data?.updatedAt || new Date().toISOString());
      setFeedback({
        type: 'success',
        text: result.message || 'Interruptores guardados y aplicados en toda la plataforma.',
      });
      await refreshConfig();
    } else {
      setFeedback({
        type: 'error',
        text: result.message || 'No se pudieron guardar los cambios.',
      });
    }
    setSaving(false);
  };

  const handleResetDefaults = () => {
    setFeedback(null);
    setDraft({
      academicAndJobsEnabled: DEFAULT_PLATFORM_FLAGS.academicAndJobsEnabled,
      studentShowcaseEnabled: DEFAULT_PLATFORM_FLAGS.studentShowcaseEnabled,
      socialNetworkEnabled: DEFAULT_PLATFORM_FLAGS.socialNetworkEnabled,
      marketplaceEnabled: DEFAULT_PLATFORM_FLAGS.marketplaceEnabled,
    });
  };

  return (
    <div className="pm-admin">
      <div className="pm-header">
        <div className="pm-header__info">
          <div className="pm-header__title-row">
            <FaSlidersH className="pm-header__icon" />
            <h2>Control de Módulos (Feature Flags)</h2>
          </div>
          <p className="pm-header__subtitle">
            Activa o pausa módulos de Publientis en tiempo real sin eliminar código. Los cambios
            se aplican tanto en la navegación/rutas del frontend como en la API del backend.
          </p>
        </div>

        <div className="pm-header__actions">
          <button
            type="button"
            className="pm-btn pm-btn--secondary"
            onClick={handleResetDefaults}
            disabled={saving || loading}
          >
            <FaUndo />
            Valores recomendados
          </button>
          <button
            type="button"
            className="pm-btn pm-btn--primary"
            onClick={handleSave}
            disabled={saving || loading || !hasChanges}
          >
            <FaSave />
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`pm-alert pm-alert--${feedback.type}`} role="status">
          {feedback.type === 'success' ? <FaCheckCircle /> : <FaExclamationCircle />}
          <span>{feedback.text}</span>
        </div>
      )}

      {hasChanges && (
        <div className="pm-unsaved-banner">
          Tienes cambios pendientes. Haz clic en <strong>Guardar cambios</strong> para aplicarlos en BD.
        </div>
      )}

      {loading ? (
        <div className="pm-loading">Cargando configuración de módulos...</div>
      ) : (
        <div className="pm-grid">
          {MODULE_DEFINITIONS.map((mod) => {
            const Icon = mod.icon;
            const enabled = Boolean(draft[mod.key]);
            return (
              <div
                key={mod.key}
                className={`pm-card ${enabled ? 'pm-card--enabled' : 'pm-card--disabled'}`}
              >
                <div className="pm-card__top">
                  <div className="pm-card__title-group">
                    <div className="pm-card__icon">
                      <Icon />
                    </div>
                    <div>
                      <div className="pm-card__badges">
                        <span
                          className={`pm-pill ${
                            mod.category === 'Core' ? 'pm-pill--core' : 'pm-pill--secondary'
                          }`}
                        >
                          {mod.category}
                        </span>
                        <span
                          className={`pm-pill ${enabled ? 'pm-pill--on' : 'pm-pill--off'}`}
                        >
                          {enabled ? 'Activo' : 'Desactivado'}
                        </span>
                      </div>
                      <h3 className="pm-card__title">{mod.title}</h3>
                    </div>
                  </div>

                  <label className="pm-switch" aria-label={`Alternar ${mod.title}`}>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => handleToggle(mod.key)}
                      disabled={saving}
                    />
                    <span className="pm-switch__slider" />
                  </label>
                </div>

                <p className="pm-card__desc">{mod.description}</p>
                <div className="pm-card__meta">
                  <span>Clave: <code>{mod.key}</code></span>
                  <span>Alcance: {mod.routesHint}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {lastUpdated && (
        <p className="pm-footer-note">
          Última actualización guardada:{' '}
          {new Date(lastUpdated).toLocaleString('es-CO')}
        </p>
      )}
    </div>
  );
};

export default PlatformModulesAdmin;
