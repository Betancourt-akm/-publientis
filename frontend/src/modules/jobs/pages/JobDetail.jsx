import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  FaBriefcase, FaMapMarkerAlt, FaClock, FaBuilding, FaMoneyBillWave,
  FaGraduationCap, FaLaptopHouse, FaUsers, FaEye, FaPaperPlane,
  FaArrowLeft, FaCheckCircle, FaCalendarAlt, FaFilePdf, FaLayerGroup, FaUser
} from 'react-icons/fa';
import { useSelector } from 'react-redux';
import axiosInstance from '../../../utils/axiosInstance';
import jobService from '../services/jobService';
import applicationService from '../services/applicationService';
import SEO from '../../../components/common/SEO';
import ActionGate from '../../../components/engagement/ActionGate';
import './JobDetail.css';

const TYPE_LABELS = {
  practica: 'Práctica Profesional',
  empleo: 'Empleo',
  voluntariado: 'Voluntariado',
  investigacion: 'Investigación'
};

const MODALITY_LABELS = {
  presencial: 'Presencial',
  remoto: 'Remoto',
  hibrido: 'Híbrido'
};

const COMPENSATION_LABELS = {
  remunerada: 'Remunerada',
  no_remunerada: 'No remunerada',
  por_definir: 'Por definir'
};

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state?.user?.user);
  const canApply = !user || ['STUDENT', 'USER'].includes(user?.role);
  const isOrganizationUser = ['ORGANIZATION'].includes(user?.role);
  const isApprovalUser = ['FACULTY', 'DOCENTE', 'ADMIN', 'OWNER'].includes(user?.role);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [screeningAnswers, setScreeningAnswers] = useState({});
  const [applyFeedback, setApplyFeedback] = useState(null);
  const [showcasePreview, setShowcasePreview] = useState({
    loading: false,
    hasCv: false,
    processes: [],
    totalProcesses: 0
  });

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const result = await jobService.getOfferById(id);
        if (result.success) {
          setJob(result.data);
        }
      } catch (error) {
        console.error('Error fetching job:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  // Cargar vista previa de CV y procesos estudiantiles cuando el usuario abre el formulario de postulación
  useEffect(() => {
    if (!showApplyForm || !user?._id || !canApply) return;
    let mounted = true;
    const loadShowcase = async () => {
      setShowcasePreview((prev) => ({ ...prev, loading: true }));
      const [portfolioRes, pubsRes] = await Promise.allSettled([
        axiosInstance.get('/api/portfolio/my-portfolio'),
        axiosInstance.get(`/api/academic/publications/user/${user._id}`)
      ]);

      if (!mounted) return;
      const portfolio = portfolioRes.status === 'fulfilled' ? portfolioRes.value?.data?.data : null;
      const pubs =
        pubsRes.status === 'fulfilled'
          ? pubsRes.value?.data?.data || pubsRes.value?.data?.publications || []
          : [];

      const pubTitles = (Array.isArray(pubs) ? pubs : []).map((p) => ({
        id: p._id,
        title: p.title || 'Proceso académico publicado'
      }));
      const portfolioItems = [
        ...(portfolio?.proyectos || []),
        ...(portfolio?.planesAula || []),
        ...(portfolio?.certificados || [])
      ].map((item, idx) => ({
        id: item._id || `pf-${idx}`,
        title: item.name || item.title || 'Evidencia de portafolio'
      }));

      const combined = [...pubTitles, ...portfolioItems];
      setShowcasePreview({
        loading: false,
        hasCv: Boolean(portfolio?.cv?.url),
        processes: combined.slice(0, 3),
        totalProcesses: combined.length
      });
    };

    loadShowcase();
    return () => {
      mounted = false;
    };
  }, [showApplyForm, user?._id, canApply]);

  const handleOpenApplyForm = () => {
    setApplyFeedback(null);
    setShowApplyForm(true);
  };

  const handleApply = async () => {
    setApplyFeedback(null);
    const offerQuestions = Array.isArray(job?.screeningQuestions) ? job.screeningQuestions : [];

    for (const q of offerQuestions) {
      if (q.required && !(screeningAnswers[q.question] || '').trim()) {
        setApplyFeedback({
          type: 'error',
          text: `Por favor responde la pregunta obligatoria: "${q.question}"`
        });
        return;
      }
    }

    const formattedAnswers = offerQuestions.map((q) => ({
      question: q.question,
      answer: (screeningAnswers[q.question] || '').trim()
    }));

    setApplying(true);
    try {
      const result = await applicationService.apply({
        jobOfferId: id,
        coverLetter,
        screeningAnswers: formattedAnswers
      });
      if (result.success) {
        setApplied(true);
        setShowApplyForm(false);
        setApplyFeedback({
          type: 'success',
          text: '¡Postulación enviada con tu perfil, CV y procesos estudiantiles!'
        });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Error al enviar postulación';
      setApplyFeedback({ type: 'error', text: msg });
    } finally {
      setApplying(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No especificada';
    return new Date(dateStr).toLocaleDateString('es-CO', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="job-detail__loading">
        <div className="job-detail__spinner"></div>
        <p>Cargando oferta...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="job-detail__not-found">
        <h2>Oferta no encontrada</h2>
        <button onClick={() => navigate('/jobs')}>Ver todas las ofertas</button>
      </div>
    );
  }

  return (
    <div className="job-detail">
      <SEO
        title={`${job.title} - Oferta Laboral`}
        description={job.description?.substring(0, 160)}
      />

      <button className="job-detail__back" onClick={() => navigate('/jobs')}>
        <FaArrowLeft /> Volver a ofertas
      </button>

      <div className="job-detail__layout">
        {/* Contenido principal */}
        <main className="job-detail__main">
          <div className="job-detail__badges">
            <span className={`job-detail__type job-detail__type--${job.type}`}>
              {TYPE_LABELS[job.type]}
            </span>
            <span className="job-detail__modality">
              {job.modality === 'remoto' ? <FaLaptopHouse /> : <FaMapMarkerAlt />}
              {MODALITY_LABELS[job.modality]}
            </span>
          </div>

          <h1 className="job-detail__title">{job.title}</h1>

          <div className="job-detail__meta">
            <span>
              <FaBuilding />{' '}
              {job.organization?._id ? (
                <Link to={`/empresa/${job.organization._id}`} className="job-detail__track-link" style={{ display: 'inline', marginTop: 0 }}>
                  {job.organization.name}
                </Link>
              ) : (
                job.organization?.name
              )}
            </span>
            {job.location?.city && (
              <span><FaMapMarkerAlt /> {job.location.city}{job.location.state ? `, ${job.location.state}` : ''}</span>
            )}
            <span><FaEye /> {job.viewCount} visualizaciones</span>
            <span><FaUsers /> {job.applicationCount} postulaciones</span>
          </div>

          <section className="job-detail__section">
            <h2>Descripción</h2>
            <div className="job-detail__description">
              {job.description?.split('\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          {job.requirements?.length > 0 && (
            <section className="job-detail__section">
              <h2>Requisitos</h2>
              <ul className="job-detail__requirements">
                {job.requirements.map((req, i) => (
                  <li key={i}><FaCheckCircle className="job-detail__check" /> {req}</li>
                ))}
              </ul>
            </section>
          )}

          {job.targetFaculties?.length > 0 && (
            <section className="job-detail__section">
              <h2><FaGraduationCap /> Facultades</h2>
              <div className="job-detail__faculties">
                {job.targetFaculties.map(f => (
                  <span key={f} className="job-detail__faculty-tag">{f}</span>
                ))}
              </div>
            </section>
          )}

          {job.tags?.length > 0 && (
            <section className="job-detail__section">
              <h2>Tags</h2>
              <div className="job-detail__tags">
                {job.tags.map(tag => (
                  <span key={tag} className="job-detail__tag">#{tag}</span>
                ))}
              </div>
            </section>
          )}
        </main>

        {/* Sidebar */}
        <aside className="job-detail__sidebar">
          <div className="job-detail__info-card">
            <h3>Detalles</h3>

            <div className="job-detail__info-row">
              <span className="job-detail__info-label"><FaMoneyBillWave /> Compensación</span>
              <span className="job-detail__info-value">
                {COMPENSATION_LABELS[job.compensation?.type]}
                {job.compensation?.type === 'remunerada' && job.compensation?.amount > 0 && (
                  <strong> — ${job.compensation.amount.toLocaleString('es-CO')} {job.compensation.currency}</strong>
                )}
              </span>
            </div>

            <div className="job-detail__info-row">
              <span className="job-detail__info-label"><FaUsers /> Vacantes</span>
              <span className="job-detail__info-value">{job.slots}</span>
            </div>

            {job.duration?.value > 0 && (
              <div className="job-detail__info-row">
                <span className="job-detail__info-label"><FaClock /> Duración</span>
                <span className="job-detail__info-value">{job.duration.value} {job.duration.unit}</span>
              </div>
            )}

            {job.startDate && (
              <div className="job-detail__info-row">
                <span className="job-detail__info-label"><FaCalendarAlt /> Inicio</span>
                <span className="job-detail__info-value">{formatDate(job.startDate)}</span>
              </div>
            )}

            {job.applicationDeadline && (
              <div className="job-detail__info-row">
                <span className="job-detail__info-label"><FaClock /> Fecha límite</span>
                <span className="job-detail__info-value job-detail__info-value--deadline">
                  {formatDate(job.applicationDeadline)}
                </span>
              </div>
            )}
          </div>

          {/* Botón de postulación */}
          {!canApply ? (
            <div className="job-detail__applied">
              {isOrganizationUser
                ? 'Las organizaciones no pueden postularse a ofertas'
                : isApprovalUser
                  ? 'Este perfil tiene acceso de revisión y administración, no de postulación'
                  : 'Tu rol actual no puede postularse a esta oferta'}
            </div>
          ) : applied ? (
            <div className="job-detail__applied">
              <FaCheckCircle /> Ya te postulaste a esta oferta
              <Link to="/jobs/my-applications" className="job-detail__track-link">
                Ver estado de mi postulación
              </Link>
            </div>
          ) : showApplyForm ? (
            <div className="job-detail__apply-form">
              <h3>Postulación rápida</h3>

              {/* Vista previa del respaldo automático */}
              <div className="job-detail__showcase-box">
                <div className="job-detail__showcase-title">
                  <FaLayerGroup /> Se adjunta automáticamente:
                </div>
                <ul className="job-detail__showcase-list">
                  <li>
                    <FaUser /> Perfil académico de Publientis
                  </li>
                  <li>
                    <FaFilePdf />{' '}
                    {showcasePreview.hasCv
                      ? 'Tu CV en PDF del portafolio'
                      : 'CV generado automáticamente desde tu perfil'}
                  </li>
                  <li>
                    <FaGraduationCap />{' '}
                    {showcasePreview.loading
                      ? 'Cargando tus procesos...'
                      : showcasePreview.totalProcesses > 0
                      ? `${showcasePreview.totalProcesses} proceso(s) / evidencia(s) documentada(s)`
                      : 'Sin procesos publicados aún'}
                  </li>
                  {Number(user?.practiceHours || 0) > 0 && (
                    <li>
                      <FaClock /> {user.practiceHours} horas de práctica / intervención en aula demostrables
                    </li>
                  )}
                </ul>
                {showcasePreview.processes.length > 0 ? (
                  <div className="job-detail__showcase-chips">
                    {showcasePreview.processes.map((proc) => (
                      <span key={proc.id} className="job-detail__showcase-chip">
                        {proc.title}
                      </span>
                    ))}
                  </div>
                ) : !showcasePreview.loading && (
                  <p className="job-detail__showcase-tip">
                    Tip: subir al menos 1 proceso en{' '}
                    <Link to="/perfil/portafolio">Mi portafolio</Link> aumenta tu visibilidad ante empresas.
                  </p>
                )}
              </div>

              {/* Preguntas filtro opcionales de la oferta */}
              {Array.isArray(job.screeningQuestions) && job.screeningQuestions.length > 0 && (
                <div className="job-detail__screening">
                  <h4>Preguntas de la empresa</h4>
                  {job.screeningQuestions.map((q, idx) => (
                    <div key={idx} className="job-detail__screening-item">
                      <label>
                        {q.question} {q.required && <span className="job-detail__req">*</span>}
                      </label>
                      <input
                        type="text"
                        value={screeningAnswers[q.question] || ''}
                        onChange={(e) =>
                          setScreeningAnswers((prev) => ({
                            ...prev,
                            [q.question]: e.target.value
                          }))
                        }
                        placeholder="Escribe tu respuesta breve..."
                        maxLength={1000}
                      />
                    </div>
                  ))}
                </div>
              )}

              <textarea
                placeholder="Mensaje breve opcional — destaca un proyecto o proceso relevante para esta oportunidad..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={4}
                maxLength={3000}
                className="job-detail__cover-letter"
              />

              {applyFeedback && (
                <div className={`job-detail__feedback job-detail__feedback--${applyFeedback.type}`} role="alert">
                  {applyFeedback.text}
                </div>
              )}

              <div className="job-detail__apply-actions">
                <ActionGate
                  action="apply_job"
                  onProceed={handleApply}
                >
                  <button
                    type="button"
                    className="apply-button"
                    disabled={applying || applied}
                  >
                    <FaPaperPlane />
                    {applying ? 'Enviando...' : 'Confirmar postulación'}
                  </button>
                </ActionGate>
                <button
                  type="button"
                  className="job-detail__cancel-btn"
                  onClick={() => setShowApplyForm(false)}
                  disabled={applying}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <ActionGate
              action="apply_job"
              onProceed={handleOpenApplyForm}
            >
              <button
                type="button"
                className="job-detail__apply-btn job-detail__apply-btn--full"
              >
                <FaPaperPlane /> Postularme con mi perfil y procesos
              </button>
            </ActionGate>
          )}
        </aside>
      </div>
    </div>
  );
};

export default JobDetail;
