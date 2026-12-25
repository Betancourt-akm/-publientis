import React, { useEffect, useState, useCallback } from 'react';
import {
  FaShieldAlt,
  FaCheckCircle,
  FaSearch,
  FaGraduationCap,
  FaFileContract,
  FaChild,
  FaSave
} from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import './VerificationChecklistAdmin.css';

const VerificationChecklistAdmin = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get('/api/verification/candidates', {
        params: { q: search.trim(), status: statusFilter, limit: 30 }
      });
      if (data?.success) {
        setCandidates(data.data || []);
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error?.response?.data?.message || 'No se pudieron cargar los candidatos.'
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const handleToggleLocal = (userId, field) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c._id !== userId) return c;
        const current = c.verificationChecklist || {};
        return {
          ...c,
          verificationChecklist: {
            ...current,
            [field]: !current[field]
          }
        };
      })
    );
  };

  const handleSaveCandidate = async (candidate) => {
    setSavingId(candidate._id);
    setFeedback(null);
    const cl = candidate.verificationChecklist || {};
    try {
      const { data } = await axiosInstance.put(`/api/verification/checklist/${candidate._id}`, {
        academicSupportVerified: Boolean(cl.academicSupportVerified),
        backgroundCheckVerified: Boolean(cl.backgroundCheckVerified),
        childProtectionCheckVerified: Boolean(cl.childProtectionCheckVerified)
      });
      if (data?.success) {
        setFeedback({ type: 'success', text: `${candidate.name}: ${data.message}` });
        setCandidates((prev) =>
          prev.map((c) =>
            c._id === candidate._id
              ? {
                  ...c,
                  profileStatus: data.data.profileStatus,
                  verificationChecklist: data.data.verificationChecklist
                }
              : c
          )
        );
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error?.response?.data?.message || 'No se pudo guardar el checklist.'
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="vca-page">
      <header className="vca-header">
        <div>
          <h2>
            <FaShieldAlt /> Sello de perfil verificado (Checklist documental y Legal)
          </h2>
          <p>
            Audita los 3 criterios exigidos para colegios e instituciones en Colombia. Al marcar los 3 checks,
            se activa automáticamente el <strong>Sello de perfil verificado</strong> sin exponer documentos privados.
          </p>
        </div>
      </header>

      <div className="vca-toolbar">
        <div className="vca-search">
          <FaSearch />
          <input
            type="text"
            placeholder="Buscar docente o estudiante por nombre, correo o programa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="vca-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Todos los estados</option>
          <option value="pending_verification">Pendientes de verificación</option>
          <option value="verified">Verificados</option>
          <option value="incomplete">Incompletos</option>
        </select>
      </div>

      {feedback && (
        <div className={`vca-alert vca-alert--${feedback.type}`} role="status">
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="vca-empty">Cargando candidatos...</div>
      ) : candidates.length === 0 ? (
        <div className="vca-empty">No se encontraron candidatos con los filtros seleccionados.</div>
      ) : (
        <div className="vca-list">
          {candidates.map((cand) => {
            const cl = cand.verificationChecklist || {};
            const isVerified =
              cand.profileStatus === 'verified' ||
              (cl.academicSupportVerified && cl.backgroundCheckVerified && cl.childProtectionCheckVerified);

            return (
              <article key={cand._id} className={`vca-card ${isVerified ? 'vca-card--verified' : ''}`}>
                <div className="vca-card__top">
                  <div>
                    <h3>{cand.name || 'Sin nombre'}</h3>
                    <p className="vca-card__meta">
                      {cand.email} {cand.program ? `· ${cand.program}` : ''}
                    </p>
                  </div>
                  <span className={`vca-badge ${isVerified ? 'vca-badge--verified' : 'vca-badge--pending'}`}>
                    {isVerified ? (
                      <>
                        <FaCheckCircle /> Perfil verificado
                      </>
                    ) : (
                      ['pending', 'pending_verification', undefined].includes(cand.profileStatus) ? 'Pendiente' : cand.profileStatus
                    )}
                  </span>
                </div>

                <div className="vca-checks">
                  <label className={`vca-check ${cl.academicSupportVerified ? 'vca-check--on' : ''}`}>
                    <input
                      type="checkbox"
                      checked={Boolean(cl.academicSupportVerified)}
                      onChange={() => handleToggleLocal(cand._id, 'academicSupportVerified')}
                    />
                    <FaGraduationCap />
                    <span>Soporte académico (título, acta de grado o matrícula vigente)</span>
                  </label>

                  <label className={`vca-check ${cl.backgroundCheckVerified ? 'vca-check--on' : ''}`}>
                    <input
                      type="checkbox"
                      checked={Boolean(cl.backgroundCheckVerified)}
                      onChange={() => handleToggleLocal(cand._id, 'backgroundCheckVerified')}
                    />
                    <FaFileContract />
                    <span>Antecedentes verificados (Procuraduría, Contraloría y Policía)</span>
                  </label>

                  <label className={`vca-check ${cl.childProtectionCheckVerified ? 'vca-check--on' : ''}`}>
                    <input
                      type="checkbox"
                      checked={Boolean(cl.childProtectionCheckVerified)}
                      onChange={() => handleToggleLocal(cand._id, 'childProtectionCheckVerified')}
                    />
                    <FaChild />
                    <span>Inhabilidades Ley 1918 de 2018 (delitos sexuales contra menores)</span>
                  </label>
                </div>

                <div className="vca-card__actions">
                  <button
                    type="button"
                    className="vca-save-btn"
                    onClick={() => handleSaveCandidate(cand)}
                    disabled={savingId === cand._id}
                  >
                    <FaSave /> {savingId === cand._id ? 'Guardando...' : 'Guardar verificación'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VerificationChecklistAdmin;
