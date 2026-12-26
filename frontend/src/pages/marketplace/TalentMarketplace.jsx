import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Context } from '../../context';
import { usePlatformConfig } from '../../context/PlatformConfigContext';
import { FaSearch, FaSlidersH, FaTimes, FaExclamationTriangle, FaRedo, FaMapMarkerAlt, FaUserGraduate, FaSchool } from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import SEO from '../../components/SEO';
import {
  CAREER_STAGE_OPTIONS,
  EDU_UNIVERSITY_OPTIONS
} from '../../common/eduTaxonomy';
import TalentoCard from '../../components/marketplace/TalentoCard';
import VacanteCard from '../../components/marketplace/VacanteCard';
import './TalentMarketplace.css';

const STEPS = [
  { title: 'Si buscas práctica o empleo', steps: ['Crea tu perfil', 'Postúlate a una oferta', 'Sigue el estado de tu postulación'] },
  { title: 'Si representas una institución', steps: ['Registra tu institución', 'Publica una oferta y la revisamos', 'Elige entre quienes se postulan'] },
];

const TalentMarketplace = () => {
  const { user } = useContext(Context);
  const { isModuleEnabled } = usePlatformConfig();
  const navigate = useNavigate();
  const isOrg = user?.role === 'ORGANIZATION';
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
  const [, setStats] = useState({ totalTalent: 0, totalJobs: 0, totalOrgs: 0, verifiedTalent: 0 });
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
      <section className={`mp-hero ${user ? 'mp-hero--compact' : ''}`}>
        <div className="mp-hero__inner">
          <div className="mp-hero__text">
            <h1 className="mp-hero__title">
              {isOrg ? 'Encuentra talento para tu institución' : 'Encuentra tu lugar de práctica o tu empleo'}
            </h1>
            {!user && (
              <p className="mp-hero__lead">
                Conectamos a practicantes y profesionales de la educación con colegios e instituciones
              </p>
            )}
            {academicAndJobsEnabled && (
              <Link to={isOrg ? '/jobs/create' : '/jobs'} className={user ? 'mp-hero__cta' : 'mp-hero__textlink'}>
                {isOrg ? 'Publicar vacante' : 'Ver prácticas y empleos'}
              </Link>
            )}
          </div>
          {!user && (
            <div className="mp-doors">
              <Link to="/sign-up?role=STUDENT" className="mp-door mp-door--light">
                <FaUserGraduate className="mp-door__icon" aria-hidden="true" />
                <span className="mp-door__title">Busco práctica o empleo</span>
                <span className="mp-door__text">Crea tu perfil y postúlate</span>
                <span className="mp-door__go">Crear mi perfil</span>
              </Link>
              <Link to="/sign-up?role=ORGANIZATION" className="mp-door mp-door--tint">
                <FaSchool className="mp-door__icon" aria-hidden="true" />
                <span className="mp-door__title">Busco talento</span>
                <span className="mp-door__text">Publica tu oferta y elige</span>
                <span className="mp-door__go">Registrar institución</span>
              </Link>
            </div>
          )}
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
                      ? 'Área o programa'
                      : 'Cargo o área'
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
                  placeholder="Ciudad"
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
                      <option value="all_jobs">Todos los tipos</option>
                      <option value="reemplazo_urgente">Suplencia</option>
                      <option value="practica_patrocinada">Práctica con patrocinio</option>
                      <option value="practica_academica">Práctica sin patrocinio</option>
                      <option value="empleo">Empleo directo</option>
                    </>
                  )}
                  {studentShowcaseEnabled && (
                    <option value="talent">Talento</option>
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


      {!user && (
        <section className="mp-steps" aria-labelledby="mp-steps-title">
          <div className="mp-steps__inner">
            <h2 id="mp-steps-title" className="mp-heading">Cómo funciona</h2>
            <div className="mp-steps__cols">
              {STEPS.map(group => (
                <div key={group.title}>
                  <h3>{group.title}</h3>
                  <ol>{group.steps.map(step => <li key={step}>{step}</li>)}</ol>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="mp-content">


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

        {/* OPPORTUNITIES SECTION */}
        {academicAndJobsEnabled && (
        <section className="mp-section">
          <div className="mp-section__header">
            <div>
              <h2 className="mp-section__title">
                {hasSearched && activeTab === 'jobs' ? `Oportunidades: ${searchResults.length} ${searchResults.length === 1 ? 'resultado' : 'resultados'}` : 'Empleos y prácticas'}
              </h2>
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
          ) : loadError ? null : displayJobs.length > 0 ? (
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


        {/* TALENT SECTION */}
        {studentShowcaseEnabled && (
        <section className="mp-section">
          <div className="mp-section__header">
            <div>
              <h2 className="mp-section__title">
                {hasSearched && activeTab === 'talent' ? `Talento: ${searchResults.length} ${searchResults.length === 1 ? 'resultado' : 'resultados'}` : 'Talento'}
              </h2>
            </div>
          </div>

          {contentLoading && !hasSearched ? (
            <div className="mp-loading">
              <div className="mp-spinner" /><span>Cargando talento...</span>
            </div>
          ) : searchLoading && hasSearched && activeTab === 'talent' ? (
            <div className="mp-loading">
              <div className="mp-spinner" /><span>Buscando...</span>
            </div>
          ) : loadError ? null : displayTalent.length > 0 ? (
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

        {/* COMMUNITY HINT — solo visible si el módulo social está activo */}
        {socialNetworkEnabled && (
          <section className="mp-community">
            <div className="mp-community__inner">
              <div>
                <h3>Comunidad académica</h3>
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
