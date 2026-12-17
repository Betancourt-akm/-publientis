import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaBriefcase, FaMapMarkerAlt, FaClock, FaBuilding,
  FaCheckCircle, FaExternalLinkAlt, FaHandshake, FaUsers,
  FaMoneyBillWave, FaLaptopHouse
} from 'react-icons/fa';
import { CAREER_STAGE_SHORT, ENTITY_TYPE_LABELS } from '../../common/eduTaxonomy';
import './VacanteCard.css';

const getTypePresentation = (type, compensation, isUrgentReplacement) => {
  if (isUrgentReplacement) {
    return { label: '⚡ Cobertura Docente 24h', color: '#D97706' };
  }
  if (type === 'practica') {
    if (compensation?.type === 'remunerada') {
      return { label: 'Práctica Patrocinada', color: '#059669' };
    }
    return { label: 'Práctica Académica', color: '#2563EB' };
  }
  if (type === 'empleo') {
    return { label: 'Empleo Directo', color: '#0F766E' };
  }
  if (type === 'voluntariado') {
    return { label: 'Voluntariado', color: '#D97706' };
  }
  if (type === 'investigacion') {
    return { label: 'Investigación', color: '#7C3AED' };
  }
  return { label: type || 'Oportunidad', color: '#475569' };
};

const MODALITY_CONFIG = {
  presencial: { label: 'Presencial', icon: <FaBuilding /> },
  remoto:     { label: 'Remoto',     icon: <FaLaptopHouse /> },
  hibrido:    { label: 'Híbrido',    icon: <FaLaptopHouse /> },
};

const formatTimeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = { año: 31536000, mes: 2592000, semana: 604800, día: 86400, hora: 3600 };
  for (const [name, value] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / value);
    if (interval >= 1) return `${interval} ${name}${interval > 1 ? 's' : ''}`;
  }
  return 'hace un momento';
};

const formatCompensation = (compensation, type) => {
  if (!compensation) return 'Apoyo / salario a convenir';
  if (compensation.type === 'no_remunerada') {
    return type === 'practica' ? 'Práctica sin patrocinio' : 'No remunerada';
  }
  if (compensation.type === 'por_definir') return 'Apoyo / salario a convenir';
  if (compensation.amount > 0) {
    const formatted = new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: compensation.currency || 'COP',
      maximumFractionDigits: 0
    }).format(compensation.amount);
    return type === 'practica' ? `Apoyo: ${formatted}` : `Salario: ${formatted}`;
  }
  return type === 'practica' ? 'Con apoyo económico' : 'Remunerada';
};

const formatDuration = (duration) => {
  if (!duration || !duration.value) return null;
  const unitLabels = { dias: 'días', semanas: 'semanas', meses: 'meses' };
  return `${duration.value} ${unitLabels[duration.unit] || duration.unit}`;
};

const formatLocation = (location) => {
  if (!location) return null;
  if (typeof location === 'string') return location;
  const parts = [location.city, location.state].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
};

const VacanteCard = ({ vacancy, onAction }) => {
  const navigate = useNavigate();

  if (!vacancy) return null;

  const type = vacancy.type || 'empleo';
  const typeConf = getTypePresentation(type, vacancy.compensation, vacancy.isUrgentReplacement);
  const modalityConf = MODALITY_CONFIG[vacancy.modality];
  const compensation = formatCompensation(vacancy.compensation, type);
  const duration = formatDuration(vacancy.duration);
  const location = formatLocation(vacancy.location);
  const tags = vacancy.tags || [];
  const targetPrograms = vacancy.targetPrograms || [];
  const targetFaculties = vacancy.targetFaculties || [];
  const isVerifiedOrg = vacancy.organization?.profileStatus === 'verified';
  const stageBadge = CAREER_STAGE_SHORT[vacancy.targetStage] || '';
  const entityBadge = ENTITY_TYPE_LABELS[vacancy.organizationType || vacancy.organization?.organizationType] || '';
  const deadline = vacancy.applicationDeadline ? new Date(vacancy.applicationDeadline) : null;
  const isExpiringSoon = deadline && (deadline - new Date()) < 7 * 24 * 60 * 60 * 1000 && deadline > new Date();

  return (
    <div className="vacante-card" onClick={() => navigate(`/jobs/${vacancy._id}`)}>

      {/* Ribbon tipo */}
      <div
        className="job-type-ribbon"
        style={{ background: typeConf.color }}
      >
        {typeConf.label}
      </div>

      {/* Header organización */}
      <div className="vacancy-header">
        <div className="organization-logo">
          <img
            src={vacancy.organization?.profilePic || '/default-org.png'}
            alt={vacancy.organization?.name || 'Organización'}
            onError={e => { e.target.src = '/default-org.png'; }}
          />
        </div>
        <div className="organization-info">
          <h4
            className="org-name"
            onClick={(e) => {
              if (vacancy.organization?._id) {
                e.stopPropagation();
                navigate(`/empresa/${vacancy.organization._id}`);
              }
            }}
            style={vacancy.organization?._id ? { cursor: 'pointer', textDecoration: 'underline' } : undefined}
            title={vacancy.organization?._id ? 'Ver ficha pública de la empresa' : undefined}
          >
            {vacancy.organization?.name || 'Institución / Empresa'}
          </h4>
          <div className="org-badges">
            {vacancy.university ? (
              <span className="convenio-badge convenio-badge--active">
                <FaHandshake /> {typeof vacancy.university === 'object' && vacancy.university.name ? `Convenio ${vacancy.university.name}` : 'Con convenio'}
              </span>
            ) : isVerifiedOrg ? (
              <span className="convenio-badge convenio-badge--active">
                <FaCheckCircle /> Empresa verificada
              </span>
            ) : (
              <span className="convenio-badge convenio-badge--open">
                <FaCheckCircle /> Abierto a todos
              </span>
            )}
            {modalityConf && (
              <span className="org-type-badge">
                {modalityConf.icon} {modalityConf.label}
              </span>
            )}
            {entityBadge && (
              <span className="org-type-badge">
                <FaBuilding /> {entityBadge}
              </span>
            )}
            {stageBadge && (
              <span className="org-type-badge">
                {stageBadge}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Cuerpo */}
      <div className="vacancy-body">
        <h3 className="vacancy-title">{vacancy.title}</h3>

        {vacancy.description && (
          <p className="vacancy-description">
            {vacancy.description.length > 130
              ? `${vacancy.description.substring(0, 130)}...`
              : vacancy.description}
          </p>
        )}

        {/* Detalles clave */}
        <div className="vacancy-details">
          {location && (
            <div className="detail-item">
              <FaMapMarkerAlt className="detail-icon" />
              <span>{location}</span>
            </div>
          )}
          {duration && (
            <div className="detail-item">
              <FaClock className="detail-icon" />
              <span>{duration}</span>
            </div>
          )}
          {compensation && (
            <div className="detail-item salary">
              <FaMoneyBillWave className="detail-icon" />
              <span>{compensation}</span>
            </div>
          )}
          {vacancy.slots > 1 && (
            <div className="detail-item">
              <FaUsers className="detail-icon" />
              <span>{vacancy.slots} vacantes</span>
            </div>
          )}
        </div>

        {/* Tags y programas */}
        {(tags.length > 0 || targetPrograms.length > 0 || targetFaculties.length > 0) && (
          <div className="vacancy-tags">
            {targetPrograms.slice(0, 2).map((p, i) => (
              <span key={`p-${i}`} className="program-tag">{typeof p === 'string' ? p : p.name}</span>
            ))}
            {targetPrograms.length === 0 && targetFaculties.slice(0, 2).map((f, i) => (
              <span key={`f-${i}`} className="program-tag">{f}</span>
            ))}
            {tags.slice(0, 3).map((tag, i) => (
              <span key={`t-${i}`} className="emphasis-tag-small">{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="vacancy-footer">
        <div className="vacancy-meta">
          {vacancy.createdAt && (
            <span className="post-date">Hace {formatTimeAgo(vacancy.createdAt)}</span>
          )}
          {vacancy.applicationCount > 0 && (
            <span className="applicants-count">{vacancy.applicationCount} postulados</span>
          )}
        </div>
        <div className="vacancy-actions">
          <button
            className="btn-apply"
            onClick={e => { e.stopPropagation(); navigate(`/jobs/${vacancy._id}`); }}
          >
            Ver oferta <FaExternalLinkAlt />
          </button>
        </div>
      </div>

      {isExpiringSoon && (
        <div className="urgent-badge">⏰ Cierra pronto</div>
      )}
    </div>
  );
};

export default VacanteCard;
