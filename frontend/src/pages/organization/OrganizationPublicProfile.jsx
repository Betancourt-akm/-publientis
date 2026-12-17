import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  FaBuilding,
  FaCheckCircle,
  FaHandshake,
  FaMapMarkerAlt,
  FaGlobe,
  FaStar,
  FaBriefcase,
  FaArrowLeft,
  FaRedo,
  FaUserGraduate
} from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import VacanteCard from '../../components/marketplace/VacanteCard';
import SEO from '../../components/common/SEO';
import './OrganizationPublicProfile.css';

const OrganizationPublicProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await axiosInstance.get(`/api/marketplace/organizations/${id}`);
      if (res.data?.success) {
        setData(res.data.data);
      } else {
        setErrorMsg(res.data?.message || 'No se pudo cargar la ficha de la empresa.');
      }
    } catch (error) {
      setErrorMsg(
        error?.response?.data?.message ||
          'No se pudo cargar la información pública de esta empresa.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return (
      <div className="org-public__state">
        <div className="org-public__spinner" />
        <p>Cargando perfil de la empresa...</p>
      </div>
    );
  }

  if (errorMsg || !data?.organization) {
    return (
      <div className="org-public__state">
        <h2>No encontramos esta empresa o entidad</h2>
        <p>{errorMsg || 'Verifica el enlace o vuelve al tablero de prácticas y empleos.'}</p>
        <div className="org-public__state-actions">
          <button type="button" className="org-public__btn org-public__btn--primary" onClick={fetchProfile}>
            <FaRedo /> Reintentar
          </button>
          <Link to="/jobs" className="org-public__btn org-public__btn--secondary">
            <FaArrowLeft /> Volver a prácticas y empleos
          </Link>
        </div>
      </div>
    );
  }

  const { organization, activeOffers = [], ratingSummary = {}, reviews = [] } = data;
  const hasRatings = Number(ratingSummary.count || 0) > 0;

  return (
    <div className="org-public">
      <SEO
        title={`${organization.name} — Empresa en Publientis`}
        description={organization.description?.substring(0, 155)}
      />

      <button type="button" className="org-public__back" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Volver
      </button>

      {/* Hero de Empresa */}
      <header className="org-public__hero">
        <div className="org-public__avatar">
          {organization.profilePic ? (
            <img src={organization.profilePic} alt={organization.name} />
          ) : (
            <FaBuilding />
          )}
        </div>

        <div className="org-public__info">
          <div className="org-public__badges">
            {organization.isVerified && (
              <span className="org-public__badge org-public__badge--verified">
                <FaCheckCircle /> Empresa verificada
              </span>
            )}
            {organization.hasAgreement && (
              <span className="org-public__badge org-public__badge--agreement">
                <FaHandshake /> Convenio académico
              </span>
            )}
            <span className="org-public__badge org-public__badge--sector">
              {organization.organizationTypeLabel || organization.sector}
            </span>
          </div>

          <h1 className="org-public__name">{organization.name}</h1>
          <p className="org-public__desc">{organization.description}</p>

          <div className="org-public__meta">
            {organization.location && (
              <span>
                <FaMapMarkerAlt /> {organization.location}
              </span>
            )}
            {organization.website && (
              <a
                href={
                  organization.website.startsWith('http')
                    ? organization.website
                    : `https://${organization.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaGlobe /> Sitio web
              </a>
            )}
            <span>
              <FaBriefcase /> {activeOffers.length} oportunidad{activeOffers.length !== 1 ? 'es' : ''} activa{activeOffers.length !== 1 ? 's' : ''}
            </span>
          </div>

          {organization.agreementUniversities?.length > 0 && (
            <p className="org-public__agreements">
              Convenios registrados: <strong>{organization.agreementUniversities.join(', ')}</strong>
            </p>
          )}
        </div>

        {/* Resumen de valoraciones */}
        <aside className="org-public__rating-box">
          <div className="org-public__rating-score">
            <FaStar />
            <span>{hasRatings ? Number(ratingSummary.overall || 0).toFixed(1) : 'N/A'}</span>
          </div>
          <p className="org-public__rating-label">
            {hasRatings
              ? `Basado en ${ratingSummary.count} evaluación${ratingSummary.count !== 1 ? 'es' : ''} post-práctica`
              : 'Sin evaluaciones públicas aún'}
          </p>
          {hasRatings && (
            <div className="org-public__rating-metrics">
              <div>
                <small>Acompañamiento</small>
                <strong>{Number(ratingSummary.support || 0).toFixed(1)}/5</strong>
              </div>
              <div>
                <small>Recomiendan</small>
                <strong>{Math.round(Number(ratingSummary.recommendationRate || 0))}%</strong>
              </div>
            </div>
          )}
        </aside>
      </header>

      {/* Vacantes y prácticas activas */}
      <section className="org-public__section">
        <div className="org-public__section-head">
          <h2>
            <FaBriefcase /> Prácticas y empleos activos
          </h2>
          <Link to="/jobs" className="org-public__all-link">
            Explorar todas las oportunidades
          </Link>
        </div>

        {activeOffers.length === 0 ? (
          <div className="org-public__empty">
            Esta empresa no tiene prácticas o vacantes activas en este momento.
          </div>
        ) : (
          <div className="org-public__offers-grid">
            {activeOffers.map((offer) => (
              <VacanteCard key={offer._id} vacancy={offer} />
            ))}
          </div>
        )}
      </section>

      {/* Reseñas públicas post-práctica */}
      <section className="org-public__section">
        <div className="org-public__section-head">
          <h2>
            <FaStar /> Experiencias y evaluaciones de estudiantes
          </h2>
        </div>

        {reviews.length === 0 ? (
          <div className="org-public__empty">
            Aún no hay evaluaciones públicas registradas por practicantes o egresados.
          </div>
        ) : (
          <div className="org-public__reviews-grid">
            {reviews.map((rev) => (
              <article key={rev._id} className="org-public__review-card">
                <div className="org-public__review-top">
                  <div className="org-public__reviewer">
                    <FaUserGraduate />
                    <div>
                      <strong>{rev.evaluator?.name || 'Estudiante verificado'}</strong>
                      {rev.evaluator?.program && <small>{rev.evaluator.program}</small>}
                    </div>
                  </div>
                  <span className="org-public__review-stars">
                    <FaStar /> {Number(rev.ratings?.overall || 0).toFixed(1)}
                  </span>
                </div>
                {rev.strengths && (
                  <p className="org-public__review-strengths">
                    <strong>Lo destacado:</strong> {rev.strengths}
                  </p>
                )}
                {rev.comments && <p className="org-public__review-comment">{rev.comments}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default OrganizationPublicProfile;
