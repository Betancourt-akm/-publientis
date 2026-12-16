import React, { useState, useEffect } from 'react';
import { FaBolt, FaChalkboardTeacher, FaClock, FaCheckCircle, FaSave } from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import './TeacherAvailabilityCard.css';

const TeacherAvailabilityCard = ({ user, onUpdated }) => {
  const [availability, setAvailability] = useState({
    availableForSubstitutions: Boolean(user?.availability?.availableForSubstitutions),
    availableForTutoring: Boolean(user?.availability?.availableForTutoring),
    availableForHourly: Boolean(user?.availability?.availableForHourly),
    scheduleNotes: user?.availability?.scheduleNotes || ''
  });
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
  }, [user?.availability]);

  if (!user || !['STUDENT', 'USER', 'DOCENTE'].includes(user.role)) {
    return null;
  }

  const persistAvailability = async (nextState) => {
    setSaving(true);
    setFeedback(null);
    try {
      const { data } = await axiosInstance.put('/api/profile/availability', nextState);
      if (data?.success) {
        setFeedback({ type: 'success', text: 'Disponibilidad actualizada y visible para colegios.' });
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
            Activa en 1 clic si puedes cubrir reemplazos por días, tutorías o horas cátedra. Los colegios podrán filtrarte en la vitrina.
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
            <strong>Reemplazos por días / incapacidades</strong>
            <small>Disponible para reemplazos urgentes (24h) en colegios e institutos</small>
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
          <FaSave /> {saving ? 'Guardando...' : 'Guardar nota'}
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
