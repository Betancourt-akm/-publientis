import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Context } from '../../context';
import { usePlatformConfig } from '../../context/PlatformConfigContext';
import {
  FaSearch, FaSlidersH, FaTimes, FaExclamationTriangle, FaRedo, FaMapMarkerAlt, FaWhatsapp
} from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import SEO from '../../components/SEO';
import {
  CAREER_STAGE_OPTIONS,
  ENTITY_TYPE_OPTIONS,
  EDU_UNIVERSITY_OPTIONS
} from '../../common/eduTaxonomy';
import TalentoCard from '../../components/marketplace/TalentoCard';
import WeekTimetable from '../../components/marketplace/WeekTimetable';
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
          <div className="mp-hero__split">
            <div className="mp-hero__text">
              <h1 className="mp-hero__title">
                Encuentra practicantes y licenciados en educación para tu colegio, jardín o academia
              </h1>
              <p className="mp-hero__sub">
                Reunimos talento de la UdeA, la UPB, la San Buenaventura y la UNAL Medellín para prácticas
                académicas, cobertura docente en 24 horas y contratación directa.
              </p>

              <div className="mp-hero__cta-row">
                <a
                  href={WHATSAPP_CONCIERGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mp-hero__cta mp-hero__cta--primary"
                >
                  <FaWhatsapp aria-hidden="true" /> Pedir un profe por WhatsApp
                </a>
                {academicAndJobsEnabled && (
                  <Link to="/jobs?type=practica" className="mp-hero__cta mp-hero__cta--outline">
                    Ver prácticas y empleos
                  </Link>
                )}
              </div>
              <Link
                to={user?.role === 'ORGANIZATION' ? '/jobs/create' : '/sign-up?role=ORGANIZATION'}
                className="mp-hero__textlink"
              >
                {user?.role === 'ORGANIZATION' ? 'Publicar vacante o práctica' : 'Registrar mi colegio o entidad'}
              </Link>
            </div>
            <WeekTimetable />
          </div>
        </div>
      </section>

      <section className="mp-finder" aria-label="Buscar en Publientis">
        <div className="mp-finder__inner">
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
                  Prácticas y empleos
                </button>
              )}
              {studentShowcaseEnabled && (
                <button
                  type="button"
                  className={`mp-search__tab ${searchScope === 'talent' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('talent'); setSearchScope('talent'); setHasSearched(false); }}
                >
                  Talento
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
                  aria-label="Qué buscas"
                  placeholder={
                    searchScope === 'talent'
                      ? 'Área, habilidad o programa'
                      : 'Cargo, área o programa'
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
                  placeholder="Ciudad o modalidad"
                  aria-label="Ciudad o modalidad"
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
                      <option value="reemplazo_urgente">Cobertura docente en 24 horas</option>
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
                aria-expanded={showFilters}
              >
                <FaSlidersH />
              </button>
            </form>

            {showFilters && (
              <div className="mp-filters">
                <div className="mp-filters__grid">
                  <div className="mp-filters__group">
                    <label>Programa académico</label>
                    <select value={filters.programId} onChange={e => setFilters({ ...filters, programId: e.target.value })}>
                      <option value="">Todos los programas</option>
                      {programs.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="mp-filters__group">
                    <label>Ciudad / ubicación</label>
                    <input type="text" placeholder="Ej: Medellín" value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })} />
                  </div>
                  {activeTab === 'jobs' && (
                    <div className="mp-filters__group">
                      <label>Tipo de vinculación</label>
                      <select value={filters.jobType} onChange={e => setFilters({ ...filters, jobType: e.target.value })}>
                        <option value="">Todos</option>
                        <option value="practica">Práctica profesional</option>
                        <option value="empleo">Empleo</option>
                        <option value="freelance">Freelance / tutoría</option>
                        <option value="temporal">Temporal / suplencia</option>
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
                    <label>Área de énfasis</label>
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
                  Aplicar filtros
                </button>
              </div>
            )}
          </div>
          )}
        </div>
      </section>

      {/* Solo se muestran cifras reales y distintas de cero */}
      {(stats.totalTalent > 0 || stats.totalJobs > 0 || stats.totalOrgs > 0) && (
        <p className="mp-stats">
          {[
            stats.totalTalent > 0 && [stats.totalTalent, stats.totalTalent === 1 ? 'perfil docente' : 'perfiles docentes'],
            stats.totalJobs > 0 && [stats.totalJobs, stats.totalJobs === 1 ? 'oportunidad activa' : 'oportunidades activas'],
            stats.totalOrgs > 0 && [stats.totalOrgs, stats.totalOrgs === 1 ? 'institución' : 'instituciones']
          ].filter(Boolean).map(([value, label]) => (
            <span key={label}><strong>{value}</strong> {label}</span>
          ))}
        </p>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="mp-content">

        {/* BLOQUE DOS CAMINOS PARA COLEGIOS E INSTITUCIONES */}
        <section className="mp-paths" aria-label="Dos caminos para colegios e instituciones">
          <h2 className="mp-heading">Dos caminos para colegios y entidades</h2>
          <div className="mp-paths__grid">
            <article className="mp-paths__card">
              <h3>Contratar o cubrir una clase ya</h3>
              <p>
                Suplencias en 24 horas, horas cátedra o vacantes de planta con licenciados y profesionales
                verificados, sin trámites universitarios previos.
              </p>
              <div className="mp-paths__actions">
                <a
                  href={WHATSAPP_CONCIERGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mp-btn mp-btn--primary"
                >
                  <FaWhatsapp aria-hidden="true" /> Pedir por WhatsApp
                </a>
                {academicAndJobsEnabled && (
                  <Link to="/jobs?urgent=true" className="mp-btn mp-btn--quiet">
                    Ver cobertura docente
                  </Link>
                )}
              </div>
            </article>

            <article className="mp-paths__card">
              <h3>Recibir practicantes con su facultad</h3>
              <p>
                Revisa planes de aula y evidencias, preselecciona en Publientis y sigue la guía para formalizar la
                carta o el convenio. Con o sin patrocinio.
              </p>
              <div className="mp-paths__actions">
                {academicAndJobsEnabled && (
                  <Link to="/jobs?type=practica" className="mp-btn mp-btn--primary">
                    Explorar prácticas
                  </Link>
                )}
                <Link to="/contacto" className="mp-btn mp-btn--quiet">
                  Solicitar guía de convenio
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Accesos por tipo de institución y universidad */}
        {academicAndJobsEnabled && (
          <section className="mp-index" aria-label="Oportunidades por institución y universidad">
            <div>
              <h2>Oportunidades por institución</h2>
              <ul>
                {ENTITY_TYPE_OPTIONS.map((ent) => (
                  <li key={ent.value}><Link to={`/jobs?entityType=${ent.value}`}>{ent.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Oportunidades por universidad</h2>
              <ul>
                {EDU_UNIVERSITY_OPTIONS.map((uni) => (
                  <li key={uni.value}><Link to={`/jobs?institution=${uni.value}`}>{uni.label}</Link></li>
                ))}
              </ul>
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
                {hasSearched && activeTab === 'talent' ? `Talento: ${searchResults.length} ${searchResults.length === 1 ? 'resultado' : 'resultados'}` : 'Talento disponible'}
              </h2>
              <p className="mp-section__sub">
                Practicantes, tesistas y egresados
              </p>
            </div>
            {!hasSearched && (
              <Link to="/jobs" className="mp-section__link">
                Ver todos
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
            <div className="mp-grid mp-grid--talent">
              {displayTalent.map(talent => (
                <TalentoCard key={talent._id} talent={talent} />
              ))}
            </div>
          ) : (
            <div className="mp-empty">
              <p>{hasSearched ? 'No se encontraron perfiles con esos criterios.' : 'Aún no hay perfiles publicados.'}</p>
              {!user && <Link to="/sign-up?role=STUDENT" className="mp-empty__cta">Crear mi perfil</Link>}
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
                {hasSearched && activeTab === 'jobs' ? `Oportunidades: ${searchResults.length} ${searchResults.length === 1 ? 'resultado' : 'resultados'}` : 'Oportunidades abiertas'}
              </h2>
              <p className="mp-section__sub">
                Prácticas, empleos, voluntariados e investigación
              </p>
            </div>
            {!hasSearched && (
              <Link to="/jobs" className="mp-section__link">
                Ver todas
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
              <p>{hasSearched ? 'No se encontraron oportunidades con esos criterios.' : 'Aún no hay oportunidades publicadas.'}</p>
              {(user?.role === 'ORGANIZATION' || !user) && (
                <Link to={user ? '/jobs/create' : '/sign-up?role=ORGANIZATION'} className="mp-empty__cta">
                  {user ? 'Publicar oportunidad' : 'Registrar mi institución'}
                </Link>
              )}
            </div>
          )}
        </section>
        )}

        {/* Cómo funciona */}
        <section className="mp-how">
          <h2 className="mp-heading">Cómo funciona</h2>
          <ol className="mp-how__list">
            <li>
              <h3>Crea tu perfil</h3>
              <p>Sube tu portafolio, certificaciones y experiencias. Tu universidad puede verificar tu perfil.</p>
            </li>
            <li>
              <h3>Conecta</h3>
              <p>Los colegios te encuentran, o tú buscas las oportunidades que encajan con tu perfil.</p>
            </li>
            <li>
              <h3>Vincúlate</h3>
              <p>Postúlate, recibe invitaciones directas y sigue cada proceso hasta la práctica o el contrato.</p>
            </li>
          </ol>
        </section>

        {/* Para quién */}
        <section className="mp-forwho">
          <h2 className="mp-heading">Qué puedes hacer aquí</h2>
          <div className="mp-forwho__grid">
            <div>
              <h3>Si eres egresado</h3>
              <ul>
                <li>Publica tu portafolio profesional</li>
                <li>Obtén verificación institucional</li>
                <li>Recibe invitaciones directas</li>
                <li>Descarga tu CV en PDF</li>
              </ul>
              <Link to="/sign-up?role=STUDENT" className="mp-link">Registrar mi perfil</Link>
            </div>
            <div>
              <h3>Si eres practicante</h3>
              <ul>
                <li>Busca prácticas con o sin patrocinio</li>
                <li>Muestra tus procesos y evidencias</li>
                <li>Aplica con o sin convenio universitario</li>
                <li>Recibe seguimiento y evaluación</li>
              </ul>
              <Link to="/jobs?type=practica" className="mp-link">Buscar práctica</Link>
            </div>
            <div>
              <h3>Si representas un colegio o entidad</h3>
              <ul>
                <li>Revisa procesos y evidencias</li>
                <li>Publica prácticas o empleo directo</li>
                <li>Guarda candidatos y descarga su CV</li>
                <li>Evalúa el desempeño al terminar</li>
              </ul>
              <Link to={user?.role === 'ORGANIZATION' ? '/jobs/create' : '/sign-up?role=ORGANIZATION'} className="mp-link">
                Publicar oportunidad
              </Link>
            </div>
          </div>
        </section>

        {/* COMMUNITY HINT — solo visible si el módulo social está activo */}
        {socialNetworkEnabled && (
          <section className="mp-community">
            <div className="mp-community__inner">
              <div>
                <h3>Además, una comunidad académica activa</h3>
                <p>Comparte publicaciones, proyectos, investigaciones y conecta con colegas de tu área.</p>
              </div>
              <Link to={user ? '/comunidad' : '/sign-up'} className="mp-community__btn">
                Explorar comunidad
              </Link>
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default TalentMarketplace;
