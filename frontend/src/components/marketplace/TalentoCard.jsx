import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Context } from '../../context';
import {
  FaUniversity, FaStar, FaFileAlt, FaBriefcase, FaThumbsUp,
  FaBookmark, FaCheckCircle, FaSuitcase, FaTimes, FaBolt, FaShieldAlt
} from 'react-icons/fa';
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
      const { data } = await axiosInstance.get('/api/jobs/my-offers', { params: { limit: 50 } });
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

  return (
    <div
      onClick={goToProfile}
      className="relative bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-4 flex items-start gap-3">
        <div className="relative shrink-0">
          <img
            src={talent.profilePic || '/default-avatar.png'}
            alt={talent.name}
            className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow"
            onError={e => { e.target.src = '/default-avatar.png'; }}
          />
          {isVerified && (
            <span className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5">
              <FaCheckCircle className="text-xs" />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight truncate">{talent.name}</h3>
          {isVerified && (
            <span
              className="tc-verified-seal"
              title={
                verifiedItems.length > 0
                  ? `Validado: ${verifiedItems.join(' · ')}`
                  : 'Perfil académico verificado en Publientis'
              }
            >
              <FaShieldAlt /> Perfil Verificado
            </span>
          )}
          {verifiedItems.length > 0 && (
            <div className="tc-verified-checks">
              {verifiedItems.map((item) => (
                <span key={item} className="tc-verified-pill">{item}</span>
              ))}
            </div>
          )}
          {(uniBadge || stageLabel || practiceHours > 0) && (
            <div className="tc-stage-row">
              {uniBadge && <span className="tc-stage-pill">{uniBadge}</span>}
              {stageLabel && <span className="tc-stage-pill">{stageLabel}</span>}
              {practiceHours > 0 && (
                <span className="tc-hours-pill">{practiceHours}h en aula</span>
              )}
            </div>
          )}
          {availBadges.length > 0 && (
            <div className="tc-avail-row">
              {availBadges.map((b) => (
                <span key={b} className="tc-avail-pill">
                  <FaBolt /> {b}
                </span>
              ))}
            </div>
          )}
        </div>

        {rating && (
          <div className="text-right shrink-0">
            <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
              <FaStar className="text-xs" />{rating}
            </div>
            <div className="text-xs text-gray-400">({evalCount})</div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="px-4 py-3 flex-1 flex flex-col gap-2">
        {/* Programa */}
        <div className="flex items-start gap-2">
          <FaUniversity className="text-indigo-400 text-xs mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-800 leading-tight line-clamp-2">
              {talent.headline ||
               talent.academicProgramRef?.name ||
               talent.educationSummary?.field ||
               talent.educationSummary?.degree ||
               'Programa no especificado'}
            </p>
            {(talent.facultyRef?.name || talent.legacyFaculty || talent.educationSummary?.institution) && (
              <p className="text-xs text-gray-500 truncate">
                {talent.facultyRef?.name || talent.legacyFaculty || talent.educationSummary?.institution}
              </p>
            )}
          </div>
        </div>

        {/* Énfasis */}
        {emphasis.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {emphasis.slice(0, 3).map((em, i) => (
              <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">
                {em}
              </span>
            ))}
            {emphasis.length > 3 && (
              <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                +{emphasis.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-50 mt-auto">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <FaFileAlt className="text-gray-400" />
            <span>{talent.portfolioFileCount || 0} archivos</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <FaSuitcase className="text-gray-400" />
            <span>{talent.experienceCount || 0} experiencias</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <FaThumbsUp className="text-gray-400" />
            <span>{talent.socialScore || 0} pts</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4 flex gap-2">
        <button
          onClick={goToProfile}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded-lg transition-colors"
        >
          Ver Perfil
        </button>
        {user?.role === 'ORGANIZATION' && (
          <button
            onClick={handleBookmarkClick}
            disabled={saving || isSaved}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              isSaved
                ? 'bg-green-50 border-green-300 text-green-700'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
            title={isSaved ? 'Guardado' : 'Guardar candidato'}
          >
            <FaBookmark className={isSaved ? 'text-green-500' : ''} />
          </button>
        )}
      </div>

      {talent.socialScore >= 75 && (
        <div className="absolute top-2 right-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
          Destacado
        </div>
      )}

      {/* Offer Picker Modal */}
      {showOfferPicker && (
        <div
          className="absolute inset-0 z-50 bg-white/95 rounded-xl flex flex-col p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-900">Guardar para...</h4>
            <button onClick={(e) => { e.stopPropagation(); setShowOfferPicker(false); }} className="text-gray-400 hover:text-gray-700">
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
    </div>
  );
};

export default TalentoCard;
