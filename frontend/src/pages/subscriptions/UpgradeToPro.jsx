import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Context } from '../../context';
import { FaCheck, FaStar, FaChartLine, FaFilter, FaHeadset, FaCheckCircle } from 'react-icons/fa';
import './UpgradeToPro.css';

const UpgradeToPro = () => {
  const { user } = useContext(Context);
  const navigate = useNavigate();

  if (!user || user.role !== 'ORGANIZATION') {
    return (
      <div className="upgrade-pro-page">
        <div className="upgrade-error">
          <h2>Acceso restringido</h2>
          <p>Solo las organizaciones pueden actualizar a plan PRO</p>
          <button onClick={() => navigate('/jobs')} className="btn-secondary">
            Volver a prácticas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="upgrade-pro-page">
      <div className="upgrade-container">
        {/* Header discreto */}
        <div className="upgrade-header">
          <h1>Mejora tu experiencia</h1>
          <p className="upgrade-subtitle">
            Destaca tus ofertas y encuentra talento más rápido con plan PRO
          </p>
        </div>

        {/* Comparación de Planes */}
        <div className="plans-comparison">
          {/* Plan FREE */}
          <div className="plan-card plan-free">
            <div className="plan-header">
              <h3>Plan gratuito</h3>
              <div className="plan-price">
                <span className="price-amount">$0</span>
                <span className="price-period">siempre</span>
              </div>
            </div>
            <div className="plan-features">
              <div className="feature">
                <FaCheck className="feature-icon" />
                <span>Publicar ofertas ilimitadas</span>
              </div>
              <div className="feature">
                <FaCheck className="feature-icon" />
                <span>Recibir postulaciones</span>
              </div>
              <div className="feature">
                <FaCheck className="feature-icon" />
                <span>Chat con candidatos</span>
              </div>
              <div className="feature">
                <FaCheck className="feature-icon" />
                <span>Gestión básica</span>
              </div>
            </div>
          </div>

          {/* Plan PRO */}
          <div className="plan-card plan-pro">
            <div className="plan-badge">Recomendado</div>
            <div className="plan-header">
              <h3>Plan PRO</h3>
              <div className="plan-price">
                <span className="price-amount">$1</span>
                <span className="price-period">USD/mes</span>
              </div>
              <p className="price-note">~$4.500 COP/mes</p>
            </div>
            <div className="plan-features">
              <div className="feature featured">
                <FaStar className="feature-icon" />
                <span><strong>Ofertas destacadas</strong> - Aparecen primero</span>
              </div>
              <div className="feature featured">
                <FaCheckCircle className="feature-icon" />
                <span><strong>Badge verificado</strong> - mayor confianza</span>
              </div>
              <div className="feature featured">
                <FaChartLine className="feature-icon" />
                <span><strong>Estadísticas avanzadas</strong> - Visualizaciones, clics</span>
              </div>
              <div className="feature featured">
                <FaFilter className="feature-icon" />
                <span><strong>Filtros avanzados</strong> - Encuentra candidatos ideales</span>
              </div>
              <div className="feature featured">
                <FaHeadset className="feature-icon" />
                <span><strong>Soporte prioritario</strong> - ayuda rápida</span>
              </div>
              <div className="feature">
                <FaCheck className="feature-icon" />
                <span>Todo lo del plan gratuito</span>
              </div>
            </div>
          </div>
        </div>

        {/* Beneficios Destacados */}
        <div className="benefits-section">
          <h2>¿Por qué actualizar a PRO?</h2>
          <div className="benefits-grid">
            <div className="benefit-card">
              <FaStar className="benefit-icon" />
              <h4>Mayor visibilidad</h4>
              <p>Tus ofertas aparecen primero en búsquedas y feed</p>
            </div>
            <div className="benefit-card">
              <FaChartLine className="benefit-icon" />
              <h4>Encuentra más rápido</h4>
              <p>Recibe postulaciones de candidatos calificados antes</p>
            </div>
            <div className="benefit-card">
              <FaCheckCircle className="benefit-icon" />
              <h4>Credibilidad</h4>
              <p>El badge PRO genera confianza en estudiantes</p>
            </div>
          </div>
        </div>

        {/* Sección de Pago Discreta */}
        <div className="payment-section">
          <h3>Plan PRO por $1 USD/mes, próximamente</h3>
          
          <p className="cancel-note">
            El pago en línea aún no está disponible. Mientras tanto, tu plan gratuito sigue activo y puedes
            publicar ofertas sin límite.
          </p>
        </div>

        {/* Link discreto para volver */}
        <div className="back-link">
          <button onClick={() => navigate(-1)} className="link-btn">
            ← Volver sin actualizar (seguir usando gratis)
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpgradeToPro;
