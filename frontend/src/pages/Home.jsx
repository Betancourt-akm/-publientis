import React, { useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Context } from '../context';
import SEO from '../components/SEO';
import WeekTimetable from '../components/marketplace/WeekTimetable';

const AUDIENCES = [
  {
    title: 'Practicantes y egresados',
    text: 'Arman un portafolio con sus procesos de aula, descargan su CV y se postulan a prácticas, con o sin patrocinio, o a empleo directo.',
    to: '/sign-up?role=STUDENT',
    action: 'Crear mi perfil'
  },
  {
    title: 'Colegios y entidades',
    text: 'Publican vacantes, revisan evidencias antes de entrevistar y siguen cada postulación hasta la práctica o el contrato.',
    to: '/sign-up?role=ORGANIZATION',
    action: 'Registrar mi institución'
  },
  {
    title: 'Facultades',
    text: 'Verifican perfiles, aprueban ofertas y ven qué estudiantes siguen sin práctica.',
    to: '/sign-up?role=FACULTY',
    action: 'Unirme como facultad'
  }
];

const STEPS = [
  { title: 'Perfil', text: 'Cada quien se registra según su rol y completa su información académica o institucional.' },
  { title: 'Evidencias', text: 'Los practicantes suben planes de aula, proyectos y certificaciones para que los colegios los vean.' },
  { title: 'Vinculación', text: 'Las postulaciones y las invitaciones quedan en un solo lugar, con su estado siempre a la vista.' }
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
              Publientis acerca a los colegios de Antioquia y a quienes se están formando para enseñar.
              Los practicantes muestran lo que ya hacen en el aula y los colegios deciden con evidencias.
            </p>
            <div className="page__actions">
              <Link to="/jobs" className="button">Ver prácticas y empleos</Link>
              {user?._id
                ? <Link to="/" className="button-line">Explorar talento</Link>
                : <Link to="/sign-up" className="button-line">Crear cuenta</Link>}
            </div>
          </div>
          <WeekTimetable />
        </section>

        <section className="page__section">
          <h2>Quién usa Publientis</h2>
          <div className="about-rows">
            {AUDIENCES.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Link to={item.to} className="link">{item.action}</Link>
              </div>
            ))}
          </div>
        </section>

        <section className="page__section">
          <h2>Del perfil al aula</h2>
          <div className="about-rows">
            {STEPS.map((step, index) => (
              <div key={step.title}>
                <h3>{index + 1}. {step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
