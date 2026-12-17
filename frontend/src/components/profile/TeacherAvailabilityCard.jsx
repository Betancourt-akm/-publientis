import React, { useState, useEffect } from 'react';
import { FaBolt, FaChalkboardTeacher, FaClock, FaCheckCircle, FaSave, FaGraduationCap } from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import { CAREER_STAGE_OPTIONS, EDU_UNIVERSITY_OPTIONS } from '../../common/eduTaxonomy';
import './TeacherAvailabilityCard.css';

const TeacherAvailabilityCard = ({ user, onUpdated }) => {
  const [availability, setAvailability] = useState({
    availableForSubstitutions: Boolean(user?.availability?.availableForSubstitutions),
    availableForTutoring: Boolean(user?.availability?.availableForTutoring),
    availableForHourly: Boolean(user?.availability?.availableForHourly),
    scheduleNotes: user?.availability?.scheduleNotes || ''
  });
  const [careerStage, setCareerStage] = useState(user?.careerStage || '');
  const [originUniversity, setOriginUniversity] = useState(user?.originUniversity || '');
  const [practiceHours, setPracticeHours] = useState(user?.practiceHours ?? 0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (user?.availability) {
      setAvailability({
        availableForSubstitutions: Boolean(user.availability.availableForSubstitutions),
        availableForTutoring: Boolean(user.availability.availableForTutoring),
        availableForHourly: Boolean(user.availability.availableForHourly),
        scheduleNotes: user.availability.scheduleNotes || ''
      });
    }
    if (typeof user?.careerStage === 'string') setCareerStage(user.careerStage);
    if (typeof user?.originUniversity === 'string') setOriginUniversity(user.originUniversity);
    if (user?.practiceHours !== undefined && user?.practiceHours !== null) {
      setPracticeHours(user.practiceHours);
    }
  }, [user?.availability, user?.careerStage, user?.originUniversity, user?.practiceHours]);

  if (!user || !['STUDENT', 'USER', 'DOCENTE'].includes(user.role)) {
    return null;
  }

  const persistAvailability = async (nextState, nextStage = careerStage, nextHours = practiceHours) => {
    setSaving(true);
    setFeedback(null);
    try {
      const { data } = await axiosInstance.put('/api/profile/availability', {
        ...nextState,
        careerStage: nextStage,
        originUniversity,
        practiceHours: Number(nextHours) || 0
      });
      if (data?.success) {
        setFeedback({ type: 'success', text: 'Etapa, horas de práctica y disponibilidad actualizadas.' });
        if (onUpdated) onUpdated(data.data);
      } else {
        setFeedback({ type: 'error', text: data?.message || 'No se pudo guardar.' });
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error?.response?.data?.message || 'Error al guardar disponibilidad.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (field) => {
    const next = { ...availability, [field]: !availability[field] };
    setAvailability(next);
    persistAvailability(next);
  };

  const handleSaveNotes = (e) => {
    e.preventDefault();
    persistAvailability(availability);
  };

  return (
    <section className="tac-card" aria-label="Disponibilidad docente recurrente">
      <div className="tac-header">
        <div>
          <h3 className="tac-title">
            <FaBolt className="tac-title__icon" /> Disponibilidad Docente Recurrente
          </h3>
          <p className="tac-subtitle">
            Activa en 1 clic si estás disponible para suplencias docentes, tutorías o horas cátedra. Los colegios podrán filtrarte en la vitrina.
          </p>
        </div>
      </div>

      <div className="tac-toggles">
        <label className={`tac-option ${availability.availableForSubstitutions ? 'tac-option--on' : ''}`}>
          <input
            type="checkbox"
            checked={availability.availableForSubstitutions}
            onChange={() => handleToggle('availableForSubstitutions')}
            disabled={saving}
          />
          <FaBolt className="tac-option__icon" />
          <div>
            <strong>Disponible para suplencias académicas / cobertura por días</strong>
            <small>Cobertura docente inmediata (24h) en colegios e institutos</small>
          </div>
        </label>

        <label className={`tac-option ${availability.availableForTutoring ? 'tac-option--on' : ''}`}>
          <input
            type="checkbox"
            checked={availability.availableForTutoring}
            onChange={() => handleToggle('availableForTutoring')}
            disabled={saving}
          />
          <FaChalkboardTeacher className="tac-option__icon" />
          <div>
            <strong>Tutorías / clases particulares</strong>
            <small>Refuerzos académicos presenciales o virtuales</small>
          </div>
        </label>

        <label className={`tac-option ${availability.availableForHourly ? 'tac-option--on' : ''}`}>
          <input
            type="checkbox"
            checked={availability.availableForHourly}
            onChange={() => handleToggle('availableForHourly')}
            disabled={saving}
          />
          <FaClock className="tac-option__icon" />
          <div>
            <strong>Horas cátedra / media jornada</strong>
            <small>Vinculación parcial por horas o bloques semanales</small>
          </div>
        </label>
      </div>

      <div className="tac-stage-grid">
        <div className="tac-field">
          <label htmlFor="tac-origin-university">
            <FaGraduationCap /> Universidad de origen (Antioquia)
          </label>
          <select
            id="tac-origin-university"
            className="tac-select"
            value={originUniversity}
            onChange={(e) => setOriginUniversity(e.target.value)}
            disabled={saving}
          >
            <option value="">Selecciona tu universidad</option>
            {EDU_UNIVERSITY_OPTIONS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </div>

        <div className="tac-field">
          <label htmlFor="tac-career-stage">
            <FaGraduationCap /> Etapa formativa / laboral
          </label>
          <select
            id="tac-career-stage"
            className="tac-select"
            value={careerStage}
            onChange={(e) => setCareerStage(e.target.value)}
            disabled={saving}
          >
            <option value="">Selecciona tu etapa</option>
            {CAREER_STAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="tac-field">
          <label htmlFor="tac-practice-hours">
            <FaClock /> Horas de práctica / intervención en aula
          </label>
          <input
            id="tac-practice-hours"
            type="number"
            min={0}
            max={5000}
            step={10}
            className="tac-notes-input"
            value={practiceHours}
            onChange={(e) => setPracticeHours(e.target.value)}
            placeholder="Ej: 180"
            disabled={saving}
          />
          <small className="tac-field-hint">
            Se adjuntan automáticamente como experiencia demostrable en tus postulaciones.
          </small>
        </div>
      </div>

      <form className="tac-notes-form" onSubmit={handleSaveNotes}>
        <input
          type="text"
          className="tac-notes-input"
          placeholder="Nota de horario (ej. Tardes y sábados / Disponibilidad inmediata)"
          value={availability.scheduleNotes}
          onChange={(e) => setAvailability((prev) => ({ ...prev, scheduleNotes: e.target.value }))}
          maxLength={240}
        />
        <button type="submit" className="tac-save-btn" disabled={saving}>
          <FaSave /> {saving ? 'Guardando...' : 'Guardar etapa, horas y nota'}
        </button>
      </form>

      {feedback && (
        <div className={`tac-feedback tac-feedback--${feedback.type}`} role="status">
          {feedback.type === 'success' && <FaCheckCircle />}
          <span>{feedback.text}</span>
        </div>
      )}
    </section>
  );
};

export default TeacherAvailabilityCard;
