import React, { useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Context } from '../context';
import SEO from '../components/SEO';
import WeekTimetable from '../components/marketplace/WeekTimetable';

const AUDIENCES = [
  {
    title: 'Practicantes y egresados',
    to: '/sign-up?role=STUDENT',
    action: 'Crear mi perfil'
  },
  {
    title: 'Colegios y entidades',
    to: '/sign-up?role=ORGANIZATION',
    action: 'Registrar mi institución'
  },
  {
    title: 'Facultades',
    to: '/sign-up?role=FACULTY',
    action: 'Unirme como facultad'
  }
];

export default function Home() {
  const { user } = useContext(Context);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'ORGANIZATION') {
      navigate('/organization-dashboard', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="bg-white">
      <SEO
        title="Sobre Publientis"
        description="Publientis conecta practicantes y egresados de cualquier carrera universitaria con empresas e instituciones. Crea tu perfil profesional y encuentra oportunidades de práctica o empleo."
        keywords="prácticas profesionales universitarias Colombia, vinculación laboral egresados, bolsa de empleo universitarios, red social académica, portafolio profesional universitario"
        url="https://publientis.online/about"
      />
      <div className="page">
        <section className="about-hero">
          <div>
            <h1>Que ningún grupo se quede sin profe</h1>
            <p className="page__lead">
              Unimos a los colegios de Antioquia con quienes se forman para enseñar.
            </p>
            <div className="page__actions">
              <Link to="/jobs" className="button">Ver empleos</Link>
              {user?._id
                ? <Link to="/" className="button-line">Explorar talento</Link>
                : <Link to="/sign-up" className="button-line">Crear cuenta</Link>}
            </div>
          </div>
          <WeekTimetable />
        </section>

        <section className="page__section">
          <h2>Empieza aquí</h2>
          <div className="about-rows">
            {AUDIENCES.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <Link to={item.to} className="link">{item.action}</Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
