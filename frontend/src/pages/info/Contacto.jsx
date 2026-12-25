// src/pages/Contacto.jsx
import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import FormContact from '../../form/FormContact';
import { WHATSAPP_SUPPORT_URL } from '../../common/contact';

const Contacto = () => (
  <div className="page contact">
    <div>
      <h1>Contacto</h1>

      <div className="contact__ways">
        <div>
          <h2 className="!text-xl">WhatsApp</h2>
          <a href={WHATSAPP_SUPPORT_URL} target="_blank" rel="noreferrer" className="button">
            <FaWhatsapp aria-hidden="true" /> Escribir
          </a>
        </div>
        <div>
          <h2 className="!text-xl">Correo</h2>
          <a href="mailto:contacto@publientis.online" className="link">contacto@publientis.online</a>
        </div>
      </div>
    </div>

    <div className="contact__form">
      <h2>Envíanos un mensaje</h2>
      <FormContact />
    </div>
  </div>
);

export default Contacto;
