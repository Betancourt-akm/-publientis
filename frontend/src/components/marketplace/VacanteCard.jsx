import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import { CAREER_STAGE_SHORT, ENTITY_TYPE_LABELS } from '../../common/eduTaxonomy';
import './VacanteCard.css';

const getTypeLabel = (type, compensation, isUrgentReplacement) => {
  if (isUrgentReplacement) return 'Cobertura docente en 24 horas';
  if (type === 'practica') {
    return compensation?.type === 'remunerada' ? 'Práctica con patrocinio' : 'Práctica académica';
  }
  if (type === 'empleo') return 'Empleo directo';
  if (type === 'voluntariado') return 'Voluntariado';
  if (type === 'investigacion') return 'Investigación';
  return type || 'Oportunidad';
};

const MODALITY_LABELS = { presencial: 'Presencial', remoto: 'Remoto', hibrido: 'Híbrido' };

const formatTimeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = { año: 31536000, mes: 2592000, semana: 604800, día: 86400, hora: 3600 };
  for (const [name, value] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / value);
    if (interval >= 1) return `Hace ${interval} ${name}${interval > 1 ? (name === 'mes' ? 'es' : 's') : ''}`;
  }
  return 'Hace un momento';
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
  const typeLabel = getTypeLabel(type, vacancy.compensation, vacancy.isUrgentReplacement);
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

  const agreement = vacancy.university
    ? (typeof vacancy.university === 'object' && vacancy.university.name ? `Convenio con ${vacancy.university.name}` : 'Con convenio')
    : '';
  const programs = targetPrograms.length > 0
    ? targetPrograms.slice(0, 2).map((p) => (typeof p === 'string' ? p : p.name))
    : targetFaculties.slice(0, 2);
  const facts = [
    location,
    duration,
    vacancy.slots > 1 && `${vacancy.slots} vacantes`,
    stageBadge,
    agreement,
    ...programs,
    ...tags.slice(0, 3)
  ].filter(Boolean);

  return (
    <article className="vacante-card" onClick={() => navigate(`/jobs/${vacancy._id}`)}>
      <div className="vacante-card__top">
        <span className={`vacante-card__type ${vacancy.isUrgentReplacement ? 'vacante-card__type--urgent' : ''}`}>
          {typeLabel}
        </span>
        <span>{MODALITY_LABELS[vacancy.modality]}</span>
      </div>

      <h3 className="vacante-card__title">
        <Link to={`/jobs/${vacancy._id}`} onClick={(e) => e.stopPropagation()}>{vacancy.title}</Link>
      </h3>
      <p className="vacante-card__org">
        {vacancy.organization?._id ? (
          <Link to={`/empresa/${vacancy.organization._id}`} onClick={(e) => e.stopPropagation()}>
            {vacancy.organization.name}
          </Link>
        ) : (
          vacancy.organization?.name || 'Institución'
        )}
        {isVerifiedOrg && <FaCheckCircle role="img" aria-label="Institución verificada" title="Institución verificada" />}
        {entityBadge && `, ${entityBadge}`}
      </p>

      {vacancy.description && (
        <p className="vacante-card__desc">
          {vacancy.description.length > 130
            ? `${vacancy.description.substring(0, 130).trim()}…`
            : vacancy.description}
        </p>
      )}

      <p className="vacante-card__pay">{compensation}</p>
      <p className="vacante-card__facts">{facts.join(' · ')}</p>

      <div className="vacante-card__foot">
        <span>
          {formatTimeAgo(vacancy.createdAt)}
          {vacancy.applicationCount > 0 && ` · ${vacancy.applicationCount} ${vacancy.applicationCount === 1 ? 'postulación' : 'postulaciones'}`}
        </span>
        {isExpiringSoon && <span className="vacante-card__soon">Cierra pronto</span>}
      </div>
    </article>
  );
};

export default VacanteCard;
