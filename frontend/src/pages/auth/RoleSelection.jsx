import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';
import getBackendUrl from '../../utils/getBackendUrl';

const ROLES = [
  {
    id: 'STUDENT',
    label: 'Egresado / estudiante',
    description: 'Busco empleo, prácticas profesionales o quiero publicar mi perfil de talento',
  },
  {
    id: 'ORGANIZATION',
    label: 'Empresa / institución educativa',
    description: 'Publico vacantes, busco talento universitario o centro de prácticas',
  },
  {
    id: 'FACULTY',
    label: 'Docente / personal de facultad',
    description: 'Gestiono seguimiento de egresados, prácticas y matchmaking académico. Requiere aprobación de un administrador',
  },
];

const RoleSelection = () => {
  const [selectedRole, setSelectedRole] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const provider = searchParams.get('provider') || 'google';

  const handleContinue = () => {
    if (!selectedRole) return;
    const backendUrl = getBackendUrl();
    window.location.href = `${backendUrl}/api/auth/${provider}?role=${selectedRole}`;
  };

  return (
    <section className="auth">
      <div className="auth__inner auth__inner--wide">
        <h1 className="auth__title">¿Cómo vas a usar Publientis?</h1>
        <p className="auth__lead">Tu rol define qué ves al entrar.</p>

        <div className="roles">
          {ROLES.map(({ id, label, description }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedRole(id)}
              aria-pressed={selectedRole === id}
            >
              <span>
                <strong>{label}</strong>
                <span>{description}</span>
              </span>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => navigate('/login')} className="button-line">
            Volver
          </button>
          <button type="button" onClick={handleContinue} disabled={!selectedRole} className="button">
            <FaGoogle aria-hidden="true" /> Continuar
          </button>
        </div>
      </div>
    </section>
  );
};

export default RoleSelection;
