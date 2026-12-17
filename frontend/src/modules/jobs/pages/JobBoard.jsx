import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaClock,
  FaSearch,
  FaFilter,
  FaBuilding,
  FaMoneyBillWave,
  FaGraduationCap,
  FaLaptopHouse,
  FaHandshake,
  FaCheckCircle,
  FaCalendarAlt,
  FaBell,
  FaTrash,
  FaBolt
} from 'react-icons/fa';
import axiosInstance from '../../../utils/axiosInstance';
import {
  CAREER_STAGE_OPTIONS,
  CAREER_STAGE_SHORT,
  ENTITY_TYPE_OPTIONS,
  ENTITY_TYPE_LABELS,
  EDU_UNIVERSITY_OPTIONS
} from '../../../common/eduTaxonomy';
import jobService from '../services/jobService';
import SEO from '../../../components/common/SEO';
import './JobBoard.css';

const MODALITY_LABELS = {
  presencial: 'Presencial',
  remoto: 'Remoto',
  hibrido: 'Híbrido'
};

const PUBLISHED_LABELS = {
  '24h': 'Últimas 24 horas',
  '7d': 'Últimos 7 días',
  '30d': 'Últimos 30 días'
};

const FACULTIES = [
  'Ingeniería', 'Medicina', 'Derecho', 'Administración', 'Educación',
  'Ciencias', 'Artes', 'Arquitectura', 'Psicología', 'Comunicación'
];

const getJobBadge = (job) => {
  if (job.type === 'practica') {
    if (job.compensation?.type === 'remunerada') {
      return { label: 'Práctica Patrocinada', modifier: 'sponsored' };
    }
    return { label: 'Práctica Académica', modifier: 'practica' };
  }
  if (job.type === 'empleo') {
    return { label: 'Empleo Directo', modifier: 'empleo' };
  }
  if (job.type === 'voluntariado') {
    return { label: 'Voluntariado', modifier: 'voluntariado' };
  }
  if (job.type === 'investigacion') {
    return { label: 'Investigación', modifier: 'investigacion' };
  }
  return { label: job.type || 'Oportunidad', modifier: 'empleo' };
};

const formatCompensation = (job) => {
  const comp = job.compensation;
  if (!comp) return 'Apoyo / salario a convenir';
  if (comp.type === 'no_remunerada') {
    return job.type === 'practica' ? 'Práctica sin patrocinio' : 'No remunerada';
  }
  if (comp.type === 'por_definir') {
    return 'Apoyo / salario a convenir';
  }
  if (comp.amount > 0) {
    const formatted = new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: comp.currency || 'COP',
      maximumFractionDigits: 0
    }).format(comp.amount);
    return job.type === 'practica' ? `Apoyo: ${formatted}` : `Salario: ${formatted}`;
  }
  return job.type === 'practica' ? 'Con apoyo económico' : 'Remunerada';
};

const formatRelativeDate = (dateStr) => {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Publicada hace unos minutos';
  if (hours < 24) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Hace 1 día';
  if (days < 30) return `Hace ${days} días`;
  const months = Math.floor(days / 30);
  return `Hace ${months} mes${months > 1 ? 'es' : ''}`;
};

const JobBoard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useSelector((state) => state?.user?.user);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [alerts, setAlerts] = useState([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [savingAlert, setSavingAlert] = useState(false);
  const [alertFeedback, setAlertFeedback] = useState(null);
  const [showFilters, setShowFilters] = useState(
    Boolean(
      searchParams.get('sponsorship') ||
        searchParams.get('modality') ||
        searchParams.get('location') ||
        searchParams.get('publishedWithin') ||
        searchParams.get('faculty') ||
        searchParams.get('stage') ||
        searchParams.get('entityType') ||
        searchParams.get('institution')
    )
  );

  // Filtros sincronizados con URL
  const [search, setSearch] = useState(searchParams.get('search') || searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [sponsorship, setSponsorship] = useState(searchParams.get('sponsorship') || '');
  const [urgent, setUrgent] = useState(searchParams.get('urgent') === 'true');
  const [stage, setStage] = useState(searchParams.get('stage') || '');
  const [entityType, setEntityType] = useState(searchParams.get('entityType') || '');
  const [institution, setInstitution] = useState(searchParams.get('institution') || '');
  const [faculty, setFaculty] = useState(searchParams.get('faculty') || '');
  const [modality, setModality] = useState(searchParams.get('modality') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [publishedWithin, setPublishedWithin] = useState(searchParams.get('publishedWithin') || '');
  const [programId, setProgramId] = useState(searchParams.get('programId') || '');

  const syncUrlParams = useCallback(
    (next) => {
      const params = new URLSearchParams();
      if (next.search) params.set('search', next.search);
      if (next.type) params.set('type', next.type);
      if (next.sponsorship) params.set('sponsorship', next.sponsorship);
      if (next.urgent) params.set('urgent', 'true');
      if (next.stage) params.set('stage', next.stage);
      if (next.entityType) params.set('entityType', next.entityType);
      if (next.institution) params.set('institution', next.institution);
      if (next.faculty) params.set('faculty', next.faculty);
      if (next.modality) params.set('modality', next.modality);
      if (next.location) params.set('location', next.location);
      if (next.publishedWithin) params.set('publishedWithin', next.publishedWithin);
      if (next.programId) params.set('programId', next.programId);
      setSearchParams(params);
    },
    [setSearchParams]
  );

  const fetchJobs = useCallback(
    async (page = 1) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const params = { page, limit: 12 };
        if (search.trim()) params.search = search.trim();
        if (type) params.type = type;
        if (sponsorship) params.sponsorship = sponsorship;
        if (urgent) params.urgent = 'true';
        if (stage) params.stage = stage;
        if (entityType) params.entityType = entityType;
        if (institution) params.institution = institution;
        if (faculty) params.faculty = faculty;
        if (modality) params.modality = modality;
        if (location.trim()) params.location = location.trim();
        if (publishedWithin) params.publishedWithin = publishedWithin;
        if (programId) params.programId = programId;

        const result = await jobService.getActiveOffers(params);
        if (result.success) {
          setJobs(result.data || []);
          setPagination(result.pagination || { total: 0, page: 1, pages: 1 });
        } else {
          setErrorMsg(result.message || 'No se pudieron cargar las oportunidades.');
        }
      } catch (error) {
        console.error('Error fetching jobs:', error);
        setErrorMsg(
          error?.response?.data?.message ||
            'No se pudo conectar con el servidor para cargar las prácticas y vacantes.'
        );
      } finally {
        setLoading(false);
      }
    },
    [search, type, sponsorship, urgent, stage, entityType, institution, faculty, modality, location, publishedWithin, programId]
  );

  useEffect(() => {
    fetchJobs(1);
  }, [fetchJobs]);

  const fetchAlerts = useCallback(async () => {
    if (!user?._id) return;
    try {
      const { data } = await axiosInstance.get('/api/jobs/alerts');
      if (data?.success) setAlerts(data.data || []);
    } catch (error) {
      // Silencioso si no autenticado o módulo en pausa
    }
  }, [user?._id]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleSaveAlert = async () => {
    if (!user?._id) {
      navigate('/login');
      return;
    }
    setSavingAlert(true);
    setAlertFeedback(null);
    try {
      const { data } = await axiosInstance.post('/api/jobs/alerts', {
        keyword: search.trim(),
        type,
        sponsorship,
        modality,
        location: location.trim(),
        program: faculty
      });
      if (data?.success) {
        setAlertFeedback({ type: 'success', text: data.message || 'Alerta guardada.' });
        setShowAlerts(true);
        await fetchAlerts();
      } else {
        setAlertFeedback({ type: 'error', text: data?.message || 'No se pudo guardar la alerta.' });
      }
    } catch (error) {
      setAlertFeedback({
        type: 'error',
        text: error?.response?.data?.message || 'Define al menos un filtro antes de guardar tu alerta.'
      });
    } finally {
      setSavingAlert(false);
    }
  };

  const handleDeleteAlert = async (alertId) => {
    try {
      const { data } = await axiosInstance.delete(`/api/jobs/alerts/${alertId}`);
      if (data?.success) {
        setAlerts((prev) => prev.filter((a) => a._id !== alertId));
      }
    } catch (error) {
      setAlertFeedback({ type: 'error', text: 'No se pudo eliminar la alerta.' });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    syncUrlParams({
      search: search.trim(),
      type,
      sponsorship,
      faculty,
      modality,
      location: location.trim(),
      publishedWithin,
      programId
    });
    fetchJobs(1);
  };

  const applyQuickFilter = (preset) => {
    const next = {
      search,
      type: preset.type ?? '',
      sponsorship: preset.sponsorship ?? '',
      urgent: preset.urgent !== undefined ? preset.urgent : false,
      faculty,
      modality: preset.modality !== undefined ? preset.modality : modality,
      location,
      publishedWithin,
      programId
    };
    setType(next.type);
    setSponsorship(next.sponsorship);
    setUrgent(next.urgent);
    setModality(next.modality);
    syncUrlParams(next);
  };

  const clearFilters = () => {
    setSearch('');
    setType('');
    setSponsorship('');
    setUrgent(false);
    setStage('');
    setEntityType('');
    setInstitution('');
    setFaculty('');
    setModality('');
    setLocation('');
    setPublishedWithin('');
    setProgramId('');
    setSearchParams({});
  };

  const getTypeIcon = (jobType) => {
    switch (jobType) {
      case 'practica': return <FaGraduationCap />;
      case 'empleo': return <FaBriefcase />;
      case 'voluntariado': return <FaBuilding />;
      case 'investigacion': return <FaSearch />;
      default: return <FaBriefcase />;
    }
  };

  const getModalityIcon = (mod) => {
    switch (mod) {
      case 'remoto': return <FaLaptopHouse />;
      default: return <FaMapMarkerAlt />;
    }
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return 'Vencida';
    if (days === 0) return 'Último día';
    if (days === 1) return '1 día restante';
    return `${days} días restantes`;
  };

  const activeFilterCount = [type, sponsorship, urgent, stage, entityType, institution, faculty, modality, location.trim(), publishedWithin, programId].filter(Boolean).length;

  return (
    <div className="job-board">
      <SEO
        title="Prácticas y Empleos"
        description="Encuentra prácticas académicas (con o sin patrocinio económico) y empleos directos para estudiantes y egresados en Publientis"
      />

      <header className="job-board__header">
        <h1 className="job-board__title">
          <FaBriefcase /> Prácticas y Empleos
        </h1>
        <p className="job-board__subtitle">
          Explora prácticas académicas (con o sin patrocinio económico) y vinculación laboral directa
        </p>
      </header>

      {/* Barra de búsqueda dual */}
      <form className="job-board__search job-board__search--dual" onSubmit={handleSearch}>
        <div className="job-board__search-input-wrapper">
          <FaSearch className="job-board__search-icon" />
          <input
            type="text"
            placeholder="Cargo, habilidad, programa académico o palabra clave..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="job-board__search-input"
          />
        </div>
        <div className="job-board__search-input-wrapper job-board__search-location">
          <FaMapMarkerAlt className="job-board__search-icon" />
          <input
            type="text"
            placeholder="Ciudad o departamento..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="job-board__search-input"
          />
        </div>
        <button type="submit" className="job-board__search-btn">Buscar</button>
        <button
          type="button"
          className="job-board__filter-btn"
          onClick={() => setShowFilters(!showFilters)}
        >
          <FaFilter /> Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
        </button>
      </form>

      {/* Chips rápidos de tipo, patrocinio y cobertura docente */}
      <div className="job-board__quick-chips" role="group" aria-label="Filtros rápidos">
        <button
          type="button"
          className={`job-board__chip ${!type && !sponsorship && !modality && !urgent ? 'job-board__chip--active' : ''}`}
          onClick={() => applyQuickFilter({ type: '', sponsorship: '', modality: '', urgent: false })}
        >
          Todas
        </button>
        <button
          type="button"
          className={`job-board__chip job-board__chip--urgent ${urgent ? 'job-board__chip--active' : ''}`}
          onClick={() => applyQuickFilter({ type: '', sponsorship: '', urgent: !urgent })}
        >
          <FaBolt /> Suplencias Académicas (24h)
        </button>
        <button
          type="button"
          className={`job-board__chip ${type === 'practica' && sponsorship === 'patrocinada' ? 'job-board__chip--active' : ''}`}
          onClick={() => applyQuickFilter({ type: 'practica', sponsorship: 'patrocinada', urgent: false })}
        >
          Práctica Patrocinada
        </button>
        <button
          type="button"
          className={`job-board__chip ${type === 'practica' && sponsorship === 'sin_patrocinio' ? 'job-board__chip--active' : ''}`}
          onClick={() => applyQuickFilter({ type: 'practica', sponsorship: 'sin_patrocinio', urgent: false })}
        >
          Práctica sin patrocinio
        </button>
        <button
          type="button"
          className={`job-board__chip ${type === 'empleo' ? 'job-board__chip--active' : ''}`}
          onClick={() => applyQuickFilter({ type: 'empleo', sponsorship: '', urgent: false })}
        >
          Empleo Directo
        </button>
        <button
          type="button"
          className={`job-board__chip ${modality === 'remoto' ? 'job-board__chip--active' : ''}`}
          onClick={() => applyQuickFilter({ type, sponsorship, urgent, modality: modality === 'remoto' ? '' : 'remoto' })}
        >
          Remoto
        </button>
      </div>

      {/* Filtros expandibles granulares */}
      {showFilters && (
        <div className="job-board__filters">
          <div className="job-board__filter-group">
            <label>Tipo de vinculación</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Todos</option>
              <option value="practica">Práctica Académica</option>
              <option value="empleo">Empleo Directo</option>
              <option value="voluntariado">Voluntariado</option>
              <option value="investigacion">Investigación</option>
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Patrocinio / Apoyo</label>
            <select value={sponsorship} onChange={(e) => setSponsorship(e.target.value)}>
              <option value="">Cualquiera</option>
              <option value="patrocinada">Con patrocinio / remunerada</option>
              <option value="sin_patrocinio">Sin patrocinio / por definir</option>
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Modalidad</label>
            <select value={modality} onChange={(e) => setModality(e.target.value)}>
              <option value="">Todas</option>
              {Object.entries(MODALITY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Fecha de publicación</label>
            <select value={publishedWithin} onChange={(e) => setPublishedWithin(e.target.value)}>
              <option value="">Cualquier fecha</option>
              {Object.entries(PUBLISHED_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Etapa formativa / laboral</label>
            <select value={stage} onChange={(e) => setStage(e.target.value)}>
              <option value="">Todas las etapas</option>
              {CAREER_STAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Tipo de entidad</label>
            <select value={entityType} onChange={(e) => setEntityType(e.target.value)}>
              <option value="">Todas las instituciones</option>
              {ENTITY_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Universidad (Antioquia)</label>
            <select value={institution} onChange={(e) => setInstitution(e.target.value)}>
              <option value="">Todas las universidades</option>
              {EDU_UNIVERSITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="job-board__filter-group">
            <label>Facultad</label>
            <select value={faculty} onChange={(e) => setFaculty(e.target.value)}>
              <option value="">Todas</option>
              {FACULTIES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <button type="button" className="job-board__clear-filters" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </div>
      )}

      {/* Resultados y control de alertas */}
      <div className="job-board__results-info">
        <span>
          {pagination.total} oportunidad{pagination.total !== 1 ? 'es' : ''} encontrada{pagination.total !== 1 ? 's' : ''}
        </span>
        <div className="job-board__results-actions">
          <button
            type="button"
            className="job-board__alert-btn"
            onClick={handleSaveAlert}
            disabled={savingAlert}
          >
            <FaBell /> {savingAlert ? 'Guardando...' : 'Crear alerta con estos filtros'}
          </button>
          {user?._id && alerts.length > 0 && (
            <button
              type="button"
              className="job-board__reset-link"
              onClick={() => setShowAlerts((prev) => !prev)}
            >
              {showAlerts ? 'Ocultar mis alertas' : `Mis alertas (${alerts.length})`}
            </button>
          )}
          {activeFilterCount > 0 && (
            <button type="button" className="job-board__reset-link" onClick={clearFilters}>
              Restablecer filtros
            </button>
          )}
        </div>
      </div>

      {alertFeedback && (
        <div className={`job-board__alert-feedback job-board__alert-feedback--${alertFeedback.type}`} role="status">
          {alertFeedback.text}
        </div>
      )}

      {showAlerts && alerts.length > 0 && (
        <div className="job-board__alerts-panel">
          <h4><FaBell /> Tus alertas activas</h4>
          <div className="job-board__alerts-list">
            {alerts.map((al) => {
              const summary = [
                al.keyword && `"${al.keyword}"`,
                al.type === 'practica' ? 'Práctica' : al.type === 'empleo' ? 'Empleo' : al.type,
                al.sponsorship === 'patrocinada' ? 'Con patrocinio' : al.sponsorship === 'sin_patrocinio' ? 'Sin patrocinio' : '',
                al.modality && MODALITY_LABELS[al.modality],
                al.location,
                al.program
              ].filter(Boolean).join(' · ');

              return (
                <div key={al._id} className="job-board__alert-item">
                  <span>{summary || 'Alerta general'}</span>
                  <button
                    type="button"
                    className="job-board__alert-del"
                    onClick={() => handleDeleteAlert(al._id)}
                    aria-label="Eliminar alerta"
                  >
                    <FaTrash />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="job-board__empty" role="alert">
          <h3>No pudimos cargar las oportunidades</h3>
          <p>{errorMsg}</p>
          <button
            type="button"
            className="job-board__clear-filters"
            onClick={() => fetchJobs(1)}
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="job-board__loading">
          <div className="job-board__spinner"></div>
          <p>Cargando ofertas...</p>
        </div>
      ) : !errorMsg && jobs.length === 0 ? (
        <div className="job-board__empty">
          <FaBriefcase className="job-board__empty-icon" />
          <h3>No hay ofertas disponibles con estos filtros</h3>
          <p>Prueba ampliando la búsqueda o limpiando los filtros activos</p>
          {activeFilterCount > 0 && (
            <button type="button" className="job-board__clear-filters" onClick={clearFilters}>
              Ver todas las oportunidades
            </button>
          )}
        </div>
      ) : (
        <div className="job-board__grid">
          {jobs.map((job) => {
            const badge = getJobBadge(job);
            const compText = formatCompensation(job);
            const relDate = formatRelativeDate(job.createdAt);
            const isVerified = job.organization?.profileStatus === 'verified';
            const programs = job.targetPrograms || [];
            const stageTag = CAREER_STAGE_SHORT[job.targetStage] || '';
            const entityTag = ENTITY_TYPE_LABELS[job.organizationType || job.organization?.organizationType] || '';

            return (
              <article
                key={job._id}
                className="job-card"
                onClick={() => navigate(`/jobs/${job._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/jobs/${job._id}`)}
              >
                <div className="job-card__header">
                  <span className={`job-card__type job-card__type--${badge.modifier}`}>
                    {getTypeIcon(job.type)} {badge.label}
                  </span>
                  {job.isUrgentReplacement && (
                    <span className="job-card__urgent-badge">
                      <FaBolt /> Cobertura 24h
                    </span>
                  )}
                  <span className="job-card__modality">
                    {getModalityIcon(job.modality)} {MODALITY_LABELS[job.modality] || job.modality}
                  </span>
                </div>

                <h3 className="job-card__title">{job.title}</h3>

                <div className="job-card__org-row">
                  <div
                    className="job-card__org"
                    onClick={(e) => {
                      if (job.organization?._id) {
                        e.stopPropagation();
                        navigate(`/empresa/${job.organization._id}`);
                      }
                    }}
                    style={job.organization?._id ? { cursor: 'pointer', textDecoration: 'underline' } : undefined}
                    title={job.organization?._id ? 'Ver ficha pública de la empresa' : undefined}
                  >
                    <FaBuilding />
                    <span>{job.organization?.name || 'Organización'}</span>
                  </div>
                  {job.university ? (
                    <span className="job-card__trust-badge job-card__trust-badge--agreement">
                      <FaHandshake /> Con convenio
                    </span>
                  ) : isVerified ? (
                    <span className="job-card__trust-badge job-card__trust-badge--verified">
                      <FaCheckCircle /> Verificada
                    </span>
                  ) : null}
                </div>

                <div className="job-card__meta-grid">
                  {job.location?.city && (
                    <div className="job-card__location">
                      <FaMapMarkerAlt />
                      <span>
                        {job.location.city}
                        {job.location.state ? `, ${job.location.state}` : ''}
                      </span>
                    </div>
                  )}
                  <div className="job-card__compensation">
                    <FaMoneyBillWave />
                    <span>{compText}</span>
                  </div>
                </div>

                <p className="job-card__description">
                  {job.description?.length > 130
                    ? `${job.description.substring(0, 130)}...`
                    : job.description}
                </p>

                {(stageTag || entityTag || programs.length > 0 || job.targetFaculties?.length > 0) && (
                  <div className="job-card__faculties">
                    {entityTag && <span className="job-card__entity-tag">{entityTag}</span>}
                    {stageTag && <span className="job-card__stage-tag">{stageTag}</span>}
                    {programs.slice(0, 2).map((p) => (
                      <span key={p._id || p} className="job-card__program-tag">
                        {typeof p === 'object' ? p.name : p}
                      </span>
                    ))}
                    {programs.length === 0 &&
                      job.targetFaculties.slice(0, 3).map((f) => (
                        <span key={f} className="job-card__faculty-tag">{f}</span>
                      ))}
                  </div>
                )}

                <div className="job-card__footer">
                  <span className="job-card__published">
                    <FaCalendarAlt /> {relDate || 'Reciente'}
                  </span>
                  {job.applicationDeadline && (
                    <span className="job-card__deadline">
                      <FaClock /> {getDaysRemaining(job.applicationDeadline)}
                    </span>
                  )}
                  <span className="job-card__slots">
                    {job.slots} vacante{job.slots !== 1 ? 's' : ''}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Paginación */}
      {pagination.pages > 1 && (
        <div className="job-board__pagination">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              className={`job-board__page-btn ${page === pagination.page ? 'job-board__page-btn--active' : ''}`}
              onClick={() => fetchJobs(page)}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobBoard;
