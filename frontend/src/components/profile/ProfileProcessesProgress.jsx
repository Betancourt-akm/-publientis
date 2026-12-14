import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaCheckCircle,
  FaRegCircle,
  FaChartLine,
  FaArrowRight,
  FaLayerGroup
} from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import './ProfileProcessesProgress.css';

const ProfileProcessesProgress = ({ user, portfolio: externalPortfolio = null }) => {
  const [portfolio, setPortfolio] = useState(externalPortfolio);
  const [publicationsCount, setPublicationsCount] = useState(0);

  useEffect(() => {
    if (externalPortfolio) {
      setPortfolio(externalPortfolio);
    }
  }, [externalPortfolio]);

  useEffect(() => {
    if (!user?._id) return;
    let mounted = true;

    const loadData = async () => {
      const requests = [
        axiosInstance.get(`/api/academic/publications/user/${user._id}`)
      ];
      if (!externalPortfolio) {
        requests.push(axiosInstance.get('/api/portfolio/my-portfolio'));
      }

      const [pubsRes, portfolioRes] = await Promise.allSettled(requests);
      if (!mounted) return;

      if (pubsRes?.status === 'fulfilled') {
        const list = pubsRes.value?.data?.data || pubsRes.value?.data?.publications || [];
        setPublicationsCount(Array.isArray(list) ? list.length : 0);
      }

      if (!externalPortfolio && portfolioRes?.status === 'fulfilled') {
        setPortfolio(portfolioRes.value?.data?.data || null);
      }
    };

    loadData();
    return () => {
      mounted = false;
    };
  }, [user?._id, externalPortfolio]);

  if (!user || !['STUDENT', 'USER'].includes(user.role)) {
    return null;
  }

  const hasBasicInfo = Boolean(user.name && user.email && (user.profilePic || user.phone || user.tel));
  const hasAcademicInfo = Boolean(user.program || user.academicProgramRef || user.faculty);
  const hasCv = Boolean(
    portfolio?.cv && (typeof portfolio.cv === 'string' || portfolio.cv?.url)
  );
  const portfolioProcessesCount =
    (portfolio?.proyectos?.length || 0) +
    (portfolio?.planesAula?.length || 0) +
    (portfolio?.certificados?.length || 0);
  const totalProcesses = publicationsCount + portfolioProcessesCount;
  const hasProcesses = totalProcesses >= 1;

  const items = [
    {
      key: 'basic',
      label: 'Datos personales y foto',
      weight: 20,
      done: hasBasicInfo,
      to: '/perfil'
    },
    {
      key: 'academic',
      label: 'Programa y perfil académico',
      weight: 20,
      done: hasAcademicInfo,
      to: '/academic/edit-profile'
    },
    {
      key: 'cv',
      label: 'Hoja de vida (CV)',
      weight: 25,
      done: hasCv,
      to: '/perfil/portafolio'
    },
    {
      key: 'processes',
      label: 'Al menos 1 proceso o evidencia documentada',
      weight: 35,
      done: hasProcesses,
      to: '/perfil/portafolio',
      highlight: true
    }
  ];

  const score = items.reduce((acc, item) => acc + (item.done ? item.weight : 0), 0);
  const nextStep = items.find((item) => !item.done);

  return (
    <section className="ppp-card" aria-label="Completitud de perfil y procesos">
      <div className="ppp-header">
        <div className="ppp-title-wrap">
          <FaChartLine className="ppp-icon" />
          <div>
            <h3 className="ppp-title">Completitud de Perfil y Procesos</h3>
            <p className="ppp-subtitle">
              {hasProcesses
                ? `Tienes ${totalProcesses} proceso(s) o evidencia(s) visible(s) para empresas y entidades.`
                : 'Documentar al menos 1 proceso real o proyecto suma +35% y multiplica tu visibilidad ante empresas.'}
            </p>
          </div>
        </div>
        <div className={`ppp-score ${score >= 80 ? 'ppp-score--high' : score >= 50 ? 'ppp-score--mid' : 'ppp-score--low'}`}>
          {score}%
        </div>
      </div>

      <div className="ppp-bar-track" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
        <div className="ppp-bar-fill" style={{ width: `${score}%` }} />
      </div>

      <div className="ppp-checklist">
        {items.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={`ppp-item ${item.done ? 'ppp-item--done' : ''} ${item.highlight && !item.done ? 'ppp-item--priority' : ''}`}
          >
            {item.done ? <FaCheckCircle className="ppp-item__check" /> : <FaRegCircle className="ppp-item__pending" />}
            <span>{item.label}</span>
            <small>+{item.weight}%</small>
          </Link>
        ))}
      </div>

      {nextStep ? (
        <div className="ppp-cta-row">
          <span className="ppp-cta-hint">
            <FaLayerGroup /> Siguiente paso recomendado: <strong>{nextStep.label}</strong>
          </span>
          <Link to={nextStep.to} className="ppp-cta-btn">
            Completar ahora <FaArrowRight />
          </Link>
        </div>
      ) : (
        <div className="ppp-cta-row ppp-cta-row--done">
          <span className="ppp-cta-hint">
            <FaCheckCircle /> ¡Perfil y procesos al 100%! Estás listo para postularte en 1 clic.
          </span>
          <Link to="/jobs" className="ppp-cta-btn">
            Ver prácticas y empleos <FaArrowRight />
          </Link>
        </div>
      )}
    </section>
  );
};

export default ProfileProcessesProgress;
