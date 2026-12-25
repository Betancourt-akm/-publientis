import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import './VacanteCard.css';

const getTypeLabel = (type, compensation, isUrgentReplacement) => {
  if (isUrgentReplacement) return 'Suplencia en 24 horas';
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
  if (!compensation) return 'A convenir';
  if (compensation.type === 'no_remunerada') {
    return type === 'practica' ? 'Práctica sin patrocinio' : 'No remunerada';
  }
  if (compensation.type === 'por_definir') return 'A convenir';
  if (compensation.amount > 0) {
    const formatted = new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: compensation.currency || 'COP',
      maximumFractionDigits: 0
    }).format(compensation.amount);
    return formatted;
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
  const isVerifiedOrg = vacancy.organization?.profileStatus === 'verified';
  const deadline = vacancy.applicationDeadline ? new Date(vacancy.applicationDeadline) : null;
  const isExpiringSoon = deadline && (deadline - new Date()) < 7 * 24 * 60 * 60 * 1000 && deadline > new Date();
  const facts = [
    location,
    duration,
    vacancy.slots > 1 && `${vacancy.slots} vacantes`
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
      </p>

      <p className="vacante-card__pay">{compensation}</p>
      <p className="vacante-card__facts">{facts.join(' · ')}</p>

      <div className="vacante-card__foot">
        <span>
          {formatTimeAgo(vacancy.createdAt)}
        </span>
        {isExpiringSoon && <span className="vacante-card__soon">Cierra pronto</span>}
      </div>
    </article>
  );
};

export default VacanteCard;
