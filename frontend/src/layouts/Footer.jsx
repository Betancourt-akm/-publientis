import React from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '../components/logo/Logo';
import { WHATSAPP_SUPPORT_URL } from '../common/contact';

const COLUMNS = [
  {
    title: 'Colegios y entidades',
    links: [
      { to: '/', label: 'Buscar talento' },
      { to: '/jobs/create', label: 'Publicar una oferta' },
      { to: '/organization-dashboard', label: 'Panel de mi institución' }
    ]
  },
  {
    title: 'Practicantes y egresados',
    links: [
      { to: '/jobs', label: 'Prácticas y empleos' },
      { to: '/academic/edit-profile', label: 'Mi perfil académico' },
      { to: '/academic/create-publication', label: 'Crear publicación' }
    ]
  },
  {
    title: 'Publientis',
    links: [
      { to: '/about', label: 'Sobre nosotros' },
      { to: '/contacto', label: 'Contacto' },
      { to: '/academic/dashboard', label: 'Panel de facultad' },
      { to: '/productos', label: 'Recursos educativos' }
    ]
  }
];

const Footer = () => (
  <footer className="footer">
    <div className="footer__inner">
      <div className="footer__top">
        <div>
          <p className="footer__brand"><LogoMark size={26} /> Publientis</p>
          <p className="footer__about">
            Conectamos colegios, jardines y academias de Antioquia con practicantes y licenciados en educación.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
              ))}
              {column.title === 'Publientis' && (
                <li><a href={WHATSAPP_SUPPORT_URL} target="_blank" rel="noreferrer">WhatsApp</a></li>
              )}
            </ul>
          </nav>
        ))}
      </div>
      <p className="footer__end">© {new Date().getFullYear()} Publientis</p>
    </div>
  </footer>
);

export default Footer;
