import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Context } from '../../context';
import { FaStar, FaBookmark, FaTimes, FaCheckCircle } from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import { CAREER_STAGE_SHORT, EDU_UNIVERSITY_SHORT } from '../../common/eduTaxonomy';
import './TalentoCard.css';

const TalentoCard = ({ talent, onAction, jobOfferId }) => {
  const navigate = useNavigate();
  const { user } = useContext(Context);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showOfferPicker, setShowOfferPicker] = useState(false);
  const [myOffers, setMyOffers] = useState([]);
  const [offersLoaded, setOffersLoaded] = useState(false);

  useEffect(() => {
    if (user?.role === 'ORGANIZATION') {
      axiosInstance.get(`/api/favorites/check/${talent._id}`)
        .then(({ data }) => setIsSaved(data.isSaved))
        .catch(() => {});
    }
  }, [talent._id, user]);

  const goToProfile = () => {
    navigate(`/academic/profile/${talent._id}`);
  };

  const loadMyOffers = async () => {
    if (offersLoaded) return;
    try {
      const { data } = await axiosInstance.get('/api/jobs/my/offers', { params: { limit: 50 } });
      const offers = data.offers || data.data || [];
      setMyOffers(offers.filter(o => o.status === 'activa'));
      setOffersLoaded(true);
    } catch (err) {
      console.error('Error cargando ofertas:', err);
    }
  };

  const handleSave = async (e, selectedOfferId = null) => {
    e.stopPropagation();
    if (isSaved || saving) return;
    setSaving(true);
    try {
      const payload = { candidateId: talent._id };
      if (selectedOfferId || jobOfferId) {
        payload.jobOfferId = selectedOfferId || jobOfferId;
      }
      await axiosInstance.post('/api/favorites/save', payload);
      setIsSaved(true);
      setShowOfferPicker(false);
      if (onAction) onAction('saved', talent);
    } catch (err) {
      console.error('Error guardando candidato:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleBookmarkClick = async (e) => {
    e.stopPropagation();
    if (isSaved || saving) return;
    if (jobOfferId) {
      handleSave(e, jobOfferId);
    } else {
      await loadMyOffers();
      setShowOfferPicker(true);
    }
  };

  const rating = talent.evaluations?.averageRating?.toFixed(1);
  const evalCount = talent.evaluations?.count || 0;
  const emphasis = talent.emphasis || talent.pedagogicalEmphasis || talent.tags || [];
  const cl = talent.verificationChecklist || {};
  const hasFullChecklist = Boolean(
    cl.academicSupportVerified && cl.backgroundCheckVerified && cl.childProtectionCheckVerified
  );
  const isVerified = talent.profileStatus === 'verified' || hasFullChecklist;
  const avail = talent.availability || {};
  const availBadges = [
    avail.availableForSubstitutions && 'Suplencias 24h',
    avail.availableForTutoring && 'Tutorías',
    avail.availableForHourly && 'Horas cátedra'
  ].filter(Boolean);
  const verifiedItems = [
    cl.academicSupportVerified && 'Soporte académico',
    cl.backgroundCheckVerified && 'Antecedentes',
    cl.childProtectionCheckVerified && 'Ley 1918'
  ].filter(Boolean);
  const stageLabel = CAREER_STAGE_SHORT[talent.careerStage] || '';
  const uniBadge = EDU_UNIVERSITY_SHORT[talent.originUniversity] || '';
  const practiceHours = Number(talent.practiceHours || 0);

  const headline = talent.headline || talent.academicProgramRef?.name || talent.educationSummary?.field ||
    talent.educationSummary?.degree || 'Programa sin especificar';
  const school = uniBadge || talent.facultyRef?.name || talent.legacyFaculty || talent.educationSummary?.institution;
  const evidence = [
    talent.portfolioFileCount > 0 && `${talent.portfolioFileCount} ${talent.portfolioFileCount === 1 ? 'archivo' : 'archivos'}`,
    talent.experienceCount > 0 && `${talent.experienceCount} ${talent.experienceCount === 1 ? 'experiencia' : 'experiencias'}`
  ].filter(Boolean).join(', ');
  const facts = [
    school && ['Universidad', school],
    stageLabel && ['Etapa', stageLabel],
    practiceHours > 0 && ['Horas en aula', practiceHours],
    emphasis.length > 0 && ['Énfasis', emphasis.slice(0, 3).join(', ') + (emphasis.length > 3 ? ` y ${emphasis.length - 3} más` : '')],
    evidence && ['Portafolio', evidence]
  ].filter(Boolean);

  return (
    <article onClick={goToProfile} className="tc">
      <div className="tc__head">
        <img
          src={talent.profilePic || '/default-avatar.png'}
          alt=""
          className="tc__photo"
          onError={(e) => {
            if (!e.target.src.endsWith('/default-avatar.png')) e.target.src = '/default-avatar.png';
          }}
        />
        <div className="min-w-0">
          <h3 className="tc__name">{talent.name}</h3>
          <p className="tc__headline">{headline}</p>
        </div>
        {rating && (
          <span className="tc__rating" title={`${evalCount} evaluaciones`}>
            <FaStar aria-hidden="true" /> <strong>{rating}</strong> ({evalCount})
          </span>
        )}
      </div>

      {isVerified && (
        <p className="tc__verified">
          <FaCheckCircle aria-hidden="true" />
          <span>Perfil verificado{verifiedItems.length > 0 && `: ${verifiedItems.join(', ').toLowerCase().replace('ley', 'Ley')}`}</span>
        </p>
      )}

      <dl className="tc__facts">
        {availBadges.length > 0 && (
          <div>
            <dt>Disponible para</dt>
            <dd><span className="tc__avail">{availBadges.join(', ')}</span></dd>
          </div>
        )}
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="tc__foot">
        <button type="button" onClick={(e) => { e.stopPropagation(); goToProfile(); }} className="tc__view">
          Ver perfil
        </button>
        {user?.role === 'ORGANIZATION' && (
          <button
            type="button"
            onClick={handleBookmarkClick}
            disabled={saving || isSaved}
            className={`tc__save ${isSaved ? 'tc__save--on' : ''}`}
            title={isSaved ? 'Guardado' : 'Guardar candidato'}
            aria-label={isSaved ? 'Candidato guardado' : 'Guardar candidato'}
          >
            <FaBookmark />
          </button>
        )}
      </div>

      {/* Offer Picker Modal */}
      {showOfferPicker && (
        <div
          className="absolute inset-0 z-50 bg-white rounded-xl flex flex-col p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-900">Guardar para</h4>
            <button onClick={(e) => { e.stopPropagation(); setShowOfferPicker(false); }} className="p-2 text-gray-500 hover:text-gray-700" aria-label="Cerrar">
              <FaTimes />
            </button>
          </div>

          <button
            onClick={(e) => handleSave(e, null)}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 mb-2 transition-colors"
          >
            General (sin oferta)
          </button>

          {myOffers.length > 0 ? (
            <div className="flex-1 overflow-y-auto space-y-1">
              {myOffers.map(offer => (
                <button
                  key={offer._id}
                  onClick={(e) => handleSave(e, offer._id)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs text-gray-700 hover:bg-gray-100 border border-gray-100 transition-colors"
                >
                  <span className="font-medium">{offer.title}</span>
                  {offer.modality && <span className="ml-1 text-gray-400">({offer.modality})</span>}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 text-center py-2">No tienes ofertas activas</p>
          )}
        </div>
      )}
    </article>
  );
};

export default TalentoCard;
