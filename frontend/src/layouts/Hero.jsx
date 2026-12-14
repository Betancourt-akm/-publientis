// src/layouts/Hero.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaGraduationCap, FaBriefcase, FaSearch, FaCheckCircle, FaFileAlt, FaBuilding } from 'react-icons/fa';
import { FiArrowRight } from 'react-icons/fi';
import './Hero.css';

const Hero = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.append('q', query.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <section className="publientis-hero">
      <div className="publientis-hero__container">
        <div className="publientis-hero__badge">
          <FaGraduationCap />
          <span>Conexión académica, prácticas y empleabilidad</span>
        </div>

        <h1 className="publientis-hero__title">
          Conecta el talento estudiantil con <span>prácticas y empleo real</span>
        </h1>

        <p className="publientis-hero__subtitle">
          Publientis enlaza a estudiantes y egresados con empresas y entidades para prácticas académicas
          (con o sin patrocinio económico) y vinculación laboral directa, respaldados por portafolios y evidencias reales.
        </p>

        <div className="publientis-hero__highlights">
          <span><FaCheckCircle /> Prácticas con o sin patrocinio</span>
          <span><FaFileAlt /> Procesos, evidencias y CV integrado</span>
          <span><FaBuilding /> Empresas y convenios verificados</span>
        </div>

        <div className="publientis-hero__actions">
          <Link to="/jobs" className="publientis-hero__btn publientis-hero__btn--primary">
            <FaBriefcase />
            Explorar prácticas y vacantes
            <FiArrowRight />
          </Link>
          <Link to="/sign-up" className="publientis-hero__btn publientis-hero__btn--secondary">
            <FaGraduationCap />
            Crear perfil o publicar vacante
            <FiArrowRight />
          </Link>
        </div>

        <div className="publientis-hero__search">
          <input
            type="text"
            className="publientis-hero__input"
            placeholder="Buscar prácticas, empleos, programa académico o habilidad..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button type="button" onClick={handleSearch} className="publientis-hero__search-btn">
            <FaSearch />
            Buscar
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
