import React, { useState } from "react";
import { toast } from 'react-toastify';
import axiosInstance from "../utils/axiosInstance";
import SummaryApi from "../common"; 

const FormContact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    userType: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { url, method } = SummaryApi.formSubmit; 
      const response = await axiosInstance({
        url,
        method,
        data: formData,
      });

      console.log("Respuesta del servidor:", response.data);
      toast.success("Mensaje enviado. Te contactaremos pronto.");
      setFormData({ 
        name: "", 
        email: "", 
        phone: "",
        subject: "", 
        message: "",
        userType: ""
      });
    } catch (error) {
      console.error("Error al enviar el formulario:", error);
      toast.error("Error al enviar el mensaje. Intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="contact-userType">
          Soy
        </label>
        <select
          id="contact-userType"
          name="userType"
          value={formData.userType}
          onChange={handleChange}
          required
        >
          <option value="">Selecciona una opción</option>
          <option value="student">Estudiante / egresado</option>
          <option value="organization">Empresa / entidad</option>
          <option value="faculty">Docente / coordinación académica</option>
          <option value="other">Otro</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="contact-name">
          Nombre completo
        </label>
        <input
          type="text"
          id="contact-name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Tu nombre completo"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="contact-email">
          Correo electrónico
        </label>
        <input
          type="email"
          id="contact-email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="tu@email.com"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="contact-phone">
          Teléfono
        </label>
        <input
          type="tel"
          id="contact-phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+57 300 123 4567"
        />
      </div>

      <div className="field">
        <label htmlFor="contact-subject">
          Asunto
        </label>
        <select
          id="contact-subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          required
        >
          <option value="">Selecciona un asunto</option>
          <option value="info-general">Información general</option>
          <option value="como-funciona">¿Cómo funciona la plataforma?</option>
          <option value="practicas-empleo">Prácticas académicas o vacantes</option>
          <option value="problema-tecnico">Problema técnico</option>
          <option value="sugerencia">Sugerencia o mejora</option>
          <option value="otro">Otro</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="contact-message">
          Mensaje
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={formData.message}
          onChange={handleChange}
          placeholder="Cuéntanos en qué podemos ayudarte"
          required
        ></textarea>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="button"
      >
        {isSubmitting ? 'Enviando' : 'Enviar mensaje'}
      </button>
    </form>
  );
};

export default FormContact;
