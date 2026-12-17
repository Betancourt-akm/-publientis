import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Context } from '../../context';
import { usePlatformConfig } from '../../context/PlatformConfigContext';
import {
  FaSearch, FaSlidersH, FaTimes, FaGraduationCap, FaBuilding,
  FaHandshake, FaCheckCircle, FaBriefcase, FaUserGraduate, FaArrowRight,
  FaUsers, FaBookOpen, FaLightbulb, FaExclamationTriangle, FaRedo,
  FaMapMarkerAlt, FaWhatsapp, FaBolt
} from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import SEO from '../../components/SEO';
import {
  CAREER_STAGE_OPTIONS,
  ENTITY_TYPE_OPTIONS,
  EDU_UNIVERSITY_OPTIONS
} from '../../common/eduTaxonomy';
import TalentoCard from '../../components/marketplace/TalentoCard';
import VacanteCard from '../../components/marketplace/VacanteCard';
import './TalentMarketplace.css';

const WHATSAPP_CONCIERGE_URL =
  'https://wa.me/573053550028?text=' +
  encodeURIComponent(
    'Hola Publientis, busco un profe o practicante urgente para nuestra institución. Área/Materia: ___ | Ciudad: ___ | Modalidad (cobertura docente 24h / práctica / vinculación directa): ___'
  );

const TalentMarketplace = () => {
  const { user } = useContext(Context);
  const { isModuleEnabled } = usePlatformConfig();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const academicAndJobsEnabled = isModuleEnabled('academicAndJobsEnabled');
  const studentShowcaseEnabled = isModuleEnabled('studentShowcaseEnabled');
  const socialNetworkEnabled = isModuleEnabled('socialNetworkEnabled');

  const defaultTab =
    user?.role === 'ORGANIZATION' && studentShowcaseEnabled
      ? 'talent'
      : academicAndJobsEnabled
      ? 'jobs'
      : 'talent';

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [locationQuery, setLocationQuery] = useState('');
  const [searchScope, setSearchScope] = useState(
    user?.role === 'ORGANIZATION' && studentShowcaseEnabled
      ? 'talent'
      : academicAndJobsEnabled
      ? 'all_jobs'
      : 'talent'
  );
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const [featuredTalent, setFeaturedTalent] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [stats, setStats] = useState({ totalTalent: 0, totalJobs: 0, totalOrgs: 0, verifiedTalent: 0 });
  const [contentLoading, setContentLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showFilters, setShowFilters] = useState(false);
  const [programs, setPrograms] = useState([]);
  const [filters, setFilters] = useState({ programId: '', emphasis: [], location: '', jobType: '', availability: '', stage: '', institution: '' });

  const emphasisOptions = [
    'TIC', 'Investigación', 'Innovación', 'Emprendimiento',
    'Salud', 'Ingeniería', 'Humanidades', 'Artes', 'Derecho',
    'Negocios', 'Educación', 'Ambiental', 'Bilingüe'
  ];

  useEffect(() => {
    if (!academicAndJobsEnabled && studentShowcaseEnabled && activeTab === 'jobs') {
      setActiveTab('talent');
    } else if (!studentShowcaseEnabled && academicAndJobsEnabled && activeTab === 'talent') {
      setActiveTab('jobs');
    }
  }, [academicAndJobsEnabled, studentShowcaseEnabled, activeTab]);

  useEffect(() => {
    fetchFeaturedContent();
    fetchStats();
    fetchPrograms();
  }, [studentShowcaseEnabled, academicAndJobsEnabled]);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam && qParam.trim()) {
      setSearchQuery(qParam.trim());
      runSearch(qParam.trim());
    }
  }, [searchParams]);

  const fetchFeaturedContent = async () => {
    if (!studentShowcaseEnabled && !academicAndJobsEnabled) {
      setContentLoading(false);
      return;
    }
    setContentLoading(true);
    setLoadError('');
    try {
      const [talentRes, jobsRes] = await Promise.allSettled([
        studentShowcaseEnabled
          ? axiosInstance.get('/api/marketplace/search-talent', { params: { limit: 12 } })
          : Promise.resolve({ data: { talents: [] } }),
        academicAndJobsEnabled
          ? axiosInstance.get('/api/marketplace/search-jobs', { params: { limit: 12 } })
          : Promise.resolve({ data: { jobs: [] } })
      ]);
      if (talentRes.status === 'fulfilled') setFeaturedTalent(talentRes.value.data.talents || []);
      if (jobsRes.status === 'fulfilled') setFeaturedJobs(jobsRes.value.data.jobs || []);
      if (talentRes.status === 'rejected' && jobsRes.status === 'rejected') {
        setLoadError('No se pudo conectar con el servidor para cargar talento y vacantes.');
      }
    } catch (error) {
      console.error('Error cargando contenido destacado:', error);
      setLoadError('Ocurrió un error al cargar el contenido. Intenta nuevamente.');
    } finally {
      setContentLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await axiosInstance.get('/api/marketplace/stats');
      if (data.stats) setStats(data.stats);
    } catch (error) {
      console.error('Error cargando stats:', error);
    }
  };

  const fetchPrograms = async () => {
    try {
      const { data } = await axiosInstance.get('/api/marketplace/programs');
      setPrograms(data.programs || []);
    } catch (error) {
      setPrograms([]);
    }
  };

  const runSearch = async (overrideQuery) => {
    const qValue = typeof overrideQuery === 'string' ? overrideQuery : searchQuery;
    if (!qValue.trim() && !filters.programId && !filters.location && filters.emphasis.length === 0 && !filters.jobType && !filters.availability && !filters.stage && !filters.institution) return;
    setSearchLoading(true);
    setHasSearched(true);
    setLoadError('');
    try {
      if (activeTab === 'talent') {
        const { data } = await axiosInstance.get('/api/marketplace/search-talent', {
          params: {
            q: qValue,
            programId: filters.programId,
            emphasis: filters.emphasis.join(','),
            location: filters.location,
            availability: filters.availability,
            stage: filters.stage,
            institution: filters.institution,
            limit: 20
          }
        });
        setSearchResults(data.talents || []);
      } else {
        const { data } = await axiosInstance.get('/api/marketplace/search-jobs', {
          params: { q: qValue, programId: filters.programId, location: filters.location, jobType: filters.jobType, limit: 20 }
        });
        setSearchResults(data.jobs || []);
      }
    } catch (error) {
      setSearchResults([]);
      setLoadError('No se pudo completar la búsqueda en este momento.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();

    // Si el usuario eligió buscar prácticas o empleos en el buscador dual,
    // conectamos directo con los filtros granulares de /jobs
    if (searchScope !== 'talent' && academicAndJobsEnabled) {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const locRaw = (locationQuery || filters.location || '').trim();
      const locLower = locRaw.toLowerCase();
      if (locLower === 'remoto') {
        params.set('modality', 'remoto');
      } else if (locLower === 'hibrido' || locLower === 'híbrido') {
        params.set('modality', 'hibrido');
      } else if (locLower === 'presencial') {
        params.set('modality', 'presencial');
      } else if (locRaw) {
        params.set('location', locRaw);
      }

      if (searchScope === 'practica_patrocinada') {
        params.set('type', 'practica');
        params.set('sponsorship', 'patrocinada');
      } else if (searchScope === 'practica_academica') {
        params.set('type', 'practica');
        params.set('sponsorship', 'sin_patrocinio');
      } else if (searchScope === 'reemplazo_urgente') {
        params.set('urgent', 'true');
      } else if (searchScope === 'empleo') {
        params.set('type', 'empleo');
      } else if (filters.jobType) {
        params.set('type', filters.jobType);
      }

      if (filters.programId) params.set('programId', filters.programId);

      navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
      return;
    }

    // Búsqueda de Talento y Procesos estudiantiles en la vitrina
    setActiveTab('talent');
    if (locationQuery.trim() && !filters.location) {
      setFilters((prev) => ({ ...prev, location: locationQuery.trim() }));
    }
    await runSearch();
  };

  const clearSearch = () => {
    setSearchQuery('');
    setLocationQuery('');
    setHasSearched(false);
    setSearchResults([]);
    setFilters({ programId: '', emphasis: [], location: '', jobType: '', availability: '', stage: '', institution: '' });
    setShowFilters(false);
  };

  const toggleEmphasis = (em) => {
    setFilters(prev => ({
      ...prev,
      emphasis: prev.emphasis.includes(em) ? prev.emphasis.filter(e => e !== em) : [...prev.emphasis, em]
    }));
  };

  const displayTalent = hasSearched ? searchResults : featuredTalent;
  const displayJobs = hasSearched ? searchResults : featuredJobs;

  return (
    <div className="talent-marketplace">
      <SEO />

      {/* ── HERO ── */}
      <section className="mp-hero">
        <div className="mp-hero__inner">
          <div className="mp-hero__badge">
            <FaHandshake />
            <span>Publientis · Red de Talento Docente y Prácticas Educativas (Antioquia)</span>
          </div>
          <h1 className="mp-hero__title">
            Conecta tu colegio, jardín o academia con <span className="mp-hero__highlight">practicantes, tesistas y licenciados</span>
          </h1>
          <p className="mp-hero__sub">
            Plataforma de vinculación universitaria especializada en <strong>Educación</strong>: encuentra talento
            de <strong>UdeA, UPB, San Buenaventura y UNAL Medellín</strong> para <strong>prácticas académicas</strong>,
            <strong> cobertura docente inmediata (24h)</strong> y <strong>contratación directa</strong>.
          </p>

          <div className="mp-hero__cta-row">
            <a
              href={WHATSAPP_CONCIERGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mp-hero__cta mp-hero__cta--whatsapp"
            >
              <FaWhatsapp /> ¿Buscas profe o practicante urgente? Pídelo por WhatsApp
            </a>
            {academicAndJobsEnabled && (
              <Link to="/jobs?type=practica" className="mp-hero__cta mp-hero__cta--primary">
                <FaBriefcase /> Explorar prácticas y empleos
              </Link>
            )}
            <Link
              to={user?.role === 'ORGANIZATION' ? '/jobs/create' : '/sign-up?role=ORGANIZATION'}
              className="mp-hero__cta mp-hero__cta--outline"
            >
              <FaBuilding /> {user?.role === 'ORGANIZATION' ? 'Publicar vacante o práctica' : 'Soy Colegio / Entidad'}
            </Link>
          </div>

          {/* Search tabs + Buscador Dual */}
          {(studentShowcaseEnabled || academicAndJobsEnabled) && (
          <div className="mp-search">
            <div className="mp-search__tabs">
              {academicAndJobsEnabled && (
                <button
                  type="button"
                  className={`mp-search__tab ${searchScope !== 'talent' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('jobs'); setSearchScope('all_jobs'); setHasSearched(false); }}
                >
                  <FaBriefcase /> Prácticas y Empleos
                </button>
              )}
              {studentShowcaseEnabled && (
                <button
                  type="button"
                  className={`mp-search__tab ${searchScope === 'talent' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('talent'); setSearchScope('talent'); setHasSearched(false); }}
                >
                  <FaUserGraduate /> Talento y Procesos
                </button>
              )}
            </div>

            <form className="mp-dual-search" onSubmit={handleSearch}>
              <div className="mp-dual-search__field mp-dual-search__field--query">
                <FaSearch className="mp-dual-search__icon" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={
                    searchScope === 'talent'
                      ? 'Cargo, habilidad o programa académico...'
                      : 'Cargo, habilidad, área o programa...'
                  }
                  className="mp-dual-search__input"
                />
                {(searchQuery || locationQuery || hasSearched) && (
                  <button type="button" className="mp-search__clear" onClick={clearSearch} aria-label="Limpiar búsqueda">
                    <FaTimes />
                  </button>
                )}
              </div>

              <div className="mp-dual-search__field mp-dual-search__field--location">
                <FaMapMarkerAlt className="mp-dual-search__icon" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={e => setLocationQuery(e.target.value)}
                  placeholder="Ciudad, Remoto o Híbrido"
                  className="mp-dual-search__input"
                  list="mp-location-suggestions"
                />
                <datalist id="mp-location-suggestions">
                  <option value="Remoto" />
                  <option value="Híbrido" />
                  <option value="Presencial" />
                  <option value="Medellín" />
                  <option value="Bogotá" />
                  <option value="Cali" />
                  <option value="Barranquilla" />
                </datalist>
              </div>

              <div className="mp-dual-search__field mp-dual-search__field--type">
                <select
                  value={searchScope}
                  onChange={e => {
                    const val = e.target.value;
                    setSearchScope(val);
                    setActiveTab(val === 'talent' ? 'talent' : 'jobs');
                  }}
                  className="mp-dual-search__select"
                  aria-label="Tipo de oportunidad"
                >
                  {academicAndJobsEnabled && (
                    <>
                      <option value="all_jobs">Todas las prácticas y empleos</option>
                      <option value="reemplazo_urgente">Cobertura Docente Inmediata (24h)</option>
                      <option value="practica_patrocinada">Práctica con patrocinio</option>
                      <option value="practica_academica">Práctica sin patrocinio</option>
                      <option value="empleo">Empleo directo</option>
                    </>
                  )}
                  {studentShowcaseEnabled && (
                    <option value="talent">Talento y procesos</option>
                  )}
                </select>
              </div>

              <button type="submit" className="mp-search__btn">
                Buscar
              </button>
              <button
                type="button"
                className={`mp-search__filter-btn ${showFilters ? 'active' : ''}`}
                onClick={() => setShowFilters(!showFilters)}
                aria-label="Filtros avanzados"
              >
                <FaSlidersH />
              </button>
            </form>

            {showFilters && (
              <div className="mp-filters">
                <div className="mp-filters__grid">
                  <div className="mp-filters__group">
                    <label>Programa Académico</label>
                    <select value={filters.programId} onChange={e => setFilters({ ...filters, programId: e.target.value })}>
                      <option value="">Todos los programas</option>
                      {programs.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="mp-filters__group">
                    <label>Ciudad / Ubicación</label>
                    <input type="text" placeholder="Ej: Medellín" value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })} />
                  </div>
                  {activeTab === 'jobs' && (
                    <div className="mp-filters__group">
                      <label>Tipo de Vinculación</label>
                      <select value={filters.jobType} onChange={e => setFilters({ ...filters, jobType: e.target.value })}>
                        <option value="">Todos</option>
                        <option value="practica">Práctica Profesional</option>
                        <option value="empleo">Empleo</option>
                        <option value="freelance">Freelance / Tutoría</option>
                        <option value="temporal">Temporal / Suplencia</option>
                      </select>
                    </div>
                  )}
                  {activeTab === 'talent' && (
                    <>
                      <div className="mp-filters__group">
                        <label>Universidad de origen (Antioquia)</label>
                        <select
                          value={filters.institution}
                          onChange={e => setFilters({ ...filters, institution: e.target.value })}
                        >
                          <option value="">Todas las universidades</option>
                          {EDU_UNIVERSITY_OPTIONS.map(u => (
                            <option key={u.value} value={u.value}>{u.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mp-filters__group">
                        <label>Etapa formativa / laboral</label>
                        <select
                          value={filters.stage}
                          onChange={e => setFilters({ ...filters, stage: e.target.value })}
                        >
                          <option value="">Todas las etapas</option>
                          {CAREER_STAGE_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mp-filters__group">
                        <label>Disponibilidad docente</label>
                        <select
                          value={filters.availability}
                          onChange={e => setFilters({ ...filters, availability: e.target.value })}
                        >
                          <option value="">Cualquier disponibilidad</option>
                          <option value="substitutions">Suplencias académicas / cobertura por días</option>
                          <option value="tutoring">Tutorías / clases particulares</option>
                          <option value="hourly">Horas cátedra / media jornada</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
                {activeTab === 'talent' && (
                  <div className="mp-filters__emphasis">
                    <label>Área de Énfasis</label>
                    <div className="mp-filters__chips">
                      {emphasisOptions.map(em => (
                        <button
                          key={em} type="button"
                          className={`mp-chip ${filters.emphasis.includes(em) ? 'active' : ''}`}
                          onClick={() => toggleEmphasis(em)}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button className="mp-filters__apply" onClick={handleSearch}>
                  Aplicar Filtros
                </button>
              </div>
            )}
          </div>
          )}
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="mp-stats">
        <div className="mp-stats__inner">
          <div className="mp-stats__item">
            <FaUserGraduate className="mp-stats__icon" />
            <div>
              <strong>{stats.totalTalent || 0}+</strong>
              <span>Egresados y Practicantes</span>
            </div>
          </div>
          <div className="mp-stats__divider" />
          <div className="mp-stats__item">
            <FaBriefcase className="mp-stats__icon" />
            <div>
              <strong>{stats.totalJobs || 0}</strong>
              <span>Oportunidades Activas</span>
            </div>
          </div>
          <div className="mp-stats__divider" />
          <div className="mp-stats__item">
            <FaBuilding className="mp-stats__icon" />
            <div>
              <strong>{stats.totalOrgs || 0}</strong>
              <span>Instituciones y Empresas</span>
            </div>
          </div>
          <div className="mp-stats__divider" />
          <div className="mp-stats__item">
            <FaCheckCircle className="mp-stats__icon mp-stats__icon--green" />
            <div>
              <strong>100% Gratuito</strong>
              <span>Para todos sin excepción</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <div className="mp-content">

        {/* BLOQUE DOS CAMINOS PARA COLEGIOS E INSTITUCIONES */}
        <section className="mp-paths" aria-label="Dos caminos para colegios e instituciones">
          <div className="mp-paths__header">
            <h2>Dos caminos rápidos para rectores, colegios y entidades</h2>
            <p>Elige la modalidad que mejor se ajuste a tu necesidad inmediata o de semestre.</p>
          </div>
          <div className="mp-paths__grid">
            <article className="mp-paths__card mp-paths__card--fast">
              <div className="mp-paths__tag"><FaBolt /> Vinculación inmediata</div>
              <h3>1. Egresados, contratación directa o cobertura docente</h3>
              <p>
                Gestiona suplencias académicas, cobertura docente inmediata (24h), horas cátedra o vacantes de planta con
                licenciados y profesionales verificados, <strong>sin trámites universitarios previos</strong>.
              </p>
              <div className="mp-paths__actions">
                <a
                  href={WHATSAPP_CONCIERGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mp-paths__btn mp-paths__btn--whatsapp"
                >
                  <FaWhatsapp /> Pedir por WhatsApp
                </a>
                {academicAndJobsEnabled && (
                  <Link to="/jobs?urgent=true" className="mp-paths__btn mp-paths__btn--ghost">
                    Ver cobertura docente (24h) <FaArrowRight />
                  </Link>
                )}
              </div>
            </article>

            <article className="mp-paths__card mp-paths__card--academic">
              <div className="mp-paths__tag"><FaGraduationCap /> Con respaldo académico</div>
              <h3>2. Practicantes académicos (con o sin patrocinio)</h3>
              <p>
                Revisa procesos, planes de aula y evidencias reales de practicantes, realiza una
                <strong> preselección ágil en Publientis</strong> y sigue nuestra guía paso a paso para
                formalizar la carta o convenio con la facultad.
              </p>
              <div className="mp-paths__actions">
                {academicAndJobsEnabled && (
                  <Link to="/jobs?type=practica" className="mp-paths__btn mp-paths__btn--primary">
                    Explorar prácticas <FaArrowRight />
                  </Link>
                )}
                <Link to="/contacto" className="mp-paths__btn mp-paths__btn--ghost">
                  Solicitar guía de convenio
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* ECOSISTEMA PRIVADO Y NO FORMAL EDUCATIVO */}
        {academicAndJobsEnabled && (
          <section className="mp-ecosystem" aria-label="Sector privado y no formal educativo">
            <div className="mp-ecosystem__head">
              <h3>Contratación directa en el sector privado y no formal educativo</h3>
              <p>Explora vacantes y prácticas según el tipo de institución en Antioquia y Colombia:</p>
            </div>
            <div className="mp-ecosystem__chips">
              {ENTITY_TYPE_OPTIONS.map((ent) => (
                <Link
                  key={ent.value}
                  to={`/jobs?entityType=${ent.value}`}
                  className="mp-ecosystem__chip"
                >
                  <FaBuilding /> {ent.label}
                </Link>
              ))}
            </div>
            <div className="mp-ecosystem__head" style={{ marginTop: '14px' }}>
              <p style={{ marginBottom: '8px' }}>Facultades de Educación en Antioquia (catálogo inicial extensible):</p>
            </div>
            <div className="mp-ecosystem__chips">
              {EDU_UNIVERSITY_OPTIONS.map((uni) => (
                <Link
                  key={uni.value}
                  to={`/jobs?institution=${uni.value}`}
                  className="mp-ecosystem__chip"
                >
                  <FaGraduationCap /> {uni.label}
                </Link>
              ))}
            </div>
          </section>
        )}

        {loadError && (
          <div className="mp-error-banner" role="alert">
            <div className="mp-error-banner__text">
              <FaExclamationTriangle />
              <span>{loadError}</span>
            </div>
            <button type="button" className="mp-error-banner__btn" onClick={fetchFeaturedContent}>
              <FaRedo /> Reintentar
            </button>
          </div>
        )}

        {/* TALENT SECTION */}
        {studentShowcaseEnabled && (
        <section className="mp-section">
          <div className="mp-section__header">
            <div>
              <h2 className="mp-section__title">
                <FaUserGraduate className="mp-section__title-icon" />
                {hasSearched && activeTab === 'talent' ? `${searchResults.length} resultado(s) — Talento` : 'Talento Disponible'}
              </h2>
              <p className="mp-section__sub">
                Profesionales en formación y egresados listos para vincularse
              </p>
            </div>
            {!hasSearched && (
              <Link to="/jobs" className="mp-section__link">
                Ver todos <FaArrowRight />
              </Link>
            )}
          </div>

          {contentLoading && !hasSearched ? (
            <div className="mp-loading">
              <div className="mp-spinner" /><span>Cargando talento...</span>
            </div>
          ) : searchLoading && hasSearched && activeTab === 'talent' ? (
            <div className="mp-loading">
              <div className="mp-spinner" /><span>Buscando...</span>
            </div>
          ) : displayTalent.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayTalent.map(talent => (
                <TalentoCard key={talent._id} talent={talent} />
              ))}
            </div>
          ) : (
            <div className="mp-empty">
              <FaUserGraduate className="mp-empty__icon" />
              <p>{hasSearched ? 'No se encontraron perfiles con esos criterios.' : 'Aún no hay perfiles disponibles. ¡Sé el primero en registrarte!'}</p>
              {!user && <Link to="/sign-up?role=STUDENT" className="mp-empty__cta">Crear mi Perfil</Link>}
            </div>
          )}
        </section>
        )}

        {/* OPPORTUNITIES SECTION */}
        {academicAndJobsEnabled && (
        <section className="mp-section">
          <div className="mp-section__header">
            <div>
              <h2 className="mp-section__title">
                <FaBriefcase className="mp-section__title-icon mp-section__title-icon--green" />
                {hasSearched && activeTab === 'jobs' ? `${searchResults.length} resultado(s) — Oportunidades` : 'Oportunidades de Vinculación'}
              </h2>
              <p className="mp-section__sub">
                Empleos, prácticas, voluntariados e investigación — para cualquier carrera
              </p>
            </div>
            {!hasSearched && (
              <Link to="/jobs" className="mp-section__link">
                Ver todas <FaArrowRight />
              </Link>
            )}
          </div>

          {contentLoading && !hasSearched ? (
            <div className="mp-loading">
              <div className="mp-spinner" /><span>Cargando oportunidades...</span>
            </div>
          ) : searchLoading && hasSearched && activeTab === 'jobs' ? (
            <div className="mp-loading">
              <div className="mp-spinner" /><span>Buscando...</span>
            </div>
          ) : displayJobs.length > 0 ? (
            <div className="mp-grid mp-grid--jobs">
              {displayJobs.map(vacancy => (
                <VacanteCard key={vacancy._id} vacancy={vacancy} />
              ))}
            </div>
          ) : (
            <div className="mp-empty">
              <FaBriefcase className="mp-empty__icon" />
              <p>{hasSearched ? 'No se encontraron oportunidades con esos criterios.' : 'Aún no hay oportunidades publicadas.'}</p>
              {(user?.role === 'ORGANIZATION' || !user) && (
                <Link to={user ? '/jobs/create' : '/sign-up?role=ORGANIZATION'} className="mp-empty__cta">
                  {user ? 'Publicar Oportunidad' : 'Registrar mi Institución'}
                </Link>
              )}
            </div>
          )}
        </section>
        )}

        {/* HOW IT WORKS */}
        <section className="mp-how">
          <h2 className="mp-how__title">¿Cómo funciona Publientis?</h2>
          <div className="mp-how__grid">
            <div className="mp-how__card">
              <div className="mp-how__step mp-how__step--blue">1</div>
              <FaUserGraduate className="mp-how__icon" />
              <h3>Crea tu Perfil</h3>
              <p>Sube tu portafolio, certificaciones y experiencias. Tu universidad puede verificar tu perfil.</p>
            </div>
            <div className="mp-how__arrow" />
            <div className="mp-how__card">
              <div className="mp-how__step mp-how__step--indigo">2</div>
              <FaSearch className="mp-how__icon" />
              <h3>Conecta</h3>
              <p>Empresas e instituciones te encuentran, o tú buscas oportunidades que se adaptan a tu perfil.</p>
            </div>
            <div className="mp-how__arrow" />
            <div className="mp-how__card">
              <div className="mp-how__step mp-how__step--green">3</div>
              <FaHandshake className="mp-how__icon" />
              <h3>Vincúlate</h3>
              <p>Postúlate, recibe invitaciones directas y construye tu carrera con respaldo universitario.</p>
            </div>
          </div>
        </section>

        {/* FOR WHOM SECTION */}
        <section className="mp-forwho">
          <h2 className="mp-forwho__title">Un espacio para todo el ecosistema universitario</h2>
          <div className="mp-forwho__grid">
            <div className="mp-forwho__card mp-forwho__card--blue">
              <FaGraduationCap className="mp-forwho__icon" />
              <h3>Egresados</h3>
              <ul>
                <li><FaCheckCircle /> Publica tu portafolio profesional</li>
                <li><FaCheckCircle /> Obtén verificación institucional</li>
                <li><FaCheckCircle /> Recibe invitaciones directas</li>
                <li><FaCheckCircle /> Descarga tu CV profesional en PDF</li>
              </ul>
              <Link to="/sign-up?role=STUDENT" className="mp-forwho__btn mp-forwho__btn--white">
                Registrar mi perfil <FaArrowRight />
              </Link>
            </div>

            <div className="mp-forwho__card mp-forwho__card--teal">
              <FaBookOpen className="mp-forwho__icon" />
              <h3>Practicantes</h3>
              <ul>
                <li><FaCheckCircle /> Prácticas con o sin patrocinio económico</li>
                <li><FaCheckCircle /> Muestra tus procesos y evidencias reales</li>
                <li><FaCheckCircle /> Con o sin convenio universitario</li>
                <li><FaCheckCircle /> Seguimiento y evaluación de práctica</li>
              </ul>
              <Link to="/jobs?type=practica" className="mp-forwho__btn mp-forwho__btn--white">
                Buscar práctica <FaArrowRight />
              </Link>
            </div>

            <div className="mp-forwho__card mp-forwho__card--green">
              <FaBuilding className="mp-forwho__icon" />
              <h3>Empresas y Entidades</h3>
              <ul>
                <li><FaCheckCircle /> Revisa procesos y evidencias estudiantiles</li>
                <li><FaCheckCircle /> Publica prácticas o empleo directo</li>
                <li><FaCheckCircle /> Guarda candidatos y descarga su CV</li>
                <li><FaCheckCircle /> Evalúa el desempeño post-práctica</li>
              </ul>
              <Link to={user?.role === 'ORGANIZATION' ? '/jobs/create' : '/sign-up?role=ORGANIZATION'} className="mp-forwho__btn mp-forwho__btn--white">
                Publicar oportunidad <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>

        {/* COMMUNITY HINT — solo visible si el módulo social está activo */}
        {socialNetworkEnabled && (
          <section className="mp-community">
            <div className="mp-community__inner">
              <FaUsers className="mp-community__icon" />
              <div>
                <h3>Además, una comunidad académica activa</h3>
                <p>Comparte publicaciones, proyectos, investigaciones y conecta con colegas de tu área.</p>
              </div>
              <Link to={user ? '/comunidad' : '/sign-up'} className="mp-community__btn">
                <FaLightbulb /> Explorar Comunidad
              </Link>
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default TalentMarketplace;
