// src/pages/SignUp.jsx
import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { FaCheckCircle, FaEye, FaEyeSlash, FaRegCircle } from "react-icons/fa";
import { Link, useNavigate, useLocation } from 'react-router-dom';
import imageTobase64 from '../../helpers/imageTobase64';
import SummaryApi from '../../common';
import { toast } from 'react-toastify';
import CascadingSelect from '../../components/hierarchy/CascadingSelect';



const PasswordRequirement = ({ met, label }) => (
  <p className={`flex items-center ${met ? 'text-green-600' : 'text-gray-500'}`}>
    {met ? <FaCheckCircle className='mr-2 shrink-0' aria-hidden='true' /> : <FaRegCircle className='mr-2 shrink-0' aria-hidden='true' />}
    {label}
  </p>
);

export default function SignUp() {
  const navigate = useNavigate();
  
  const { search } = useLocation();

  // Obtener el role de la query string o por defecto STUDENT
  const paramRole = new URLSearchParams(search).get('role');
  const validRoles = ['STUDENT', 'FACULTY', 'ORGANIZATION'];
  const initialRole = validRoles.includes(paramRole) ? paramRole : 'STUDENT';

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState({
    minLength: false,
    hasUpper: false,
    hasLower: false,
    hasNumber: false,
    hasSpecial: false,
  });
  const [data, setData] = useState({
    name: "",
    email: "",
    tel: "",
    role: initialRole,
    password: "",
    confirmPassword: "",
    profilePic: "",
  });
  
  // Estado para jerarquía académica (STUDENT y DOCENTE)
  const [academicHierarchy, setAcademicHierarchy] = useState({
    universityId: '',
    facultyId: '',
    programId: ''
  });

  // Si la URL cambia, actualizar role
  useEffect(() => {
    const param = new URLSearchParams(search).get('role');
    if (validRoles.includes(param)) {
      setData(prev => ({ ...prev, role: param }));
    }
  }, [search]);

  // Validar la contraseña en tiempo real
  useEffect(() => {
    const { password } = data;
    setPasswordValidation({
      minLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecial: /[^A-Za-z0-9]/.test(password),
    });
  }, [data.password, data]);

  const generateSecurePassword = () => {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const specials = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    const allChars = upper + lower + numbers + specials;

    let password = '';
    password += upper[Math.floor(Math.random() * upper.length)];
    password += lower[Math.floor(Math.random() * lower.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += specials[Math.floor(Math.random() * specials.length)];

    for (let i = password.length; i < 12; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    return password.split('').sort(() => 0.5 - Math.random()).join('');
  };

  const handleSuggestPassword = () => {
    const newPassword = generateSecurePassword();
    setData(prev => ({
      ...prev,
      password: newPassword,
      confirmPassword: newPassword
    }));
    toast.success('Contraseña segura generada');
  };

  const handleOnChange = e => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const handleUploadPic = async e => {
    const file = e.target.files[0];
    if (file) {
      const imagePic = await imageTobase64(file);
      setData(prev => ({ ...prev, profilePic: imagePic }));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    const formData = {
      name: data.name,
      email: data.email,
      tel: data.tel,
      role: data.role,
      password: data.password,
      ...(data.role !== 'ORGANIZATION' && academicHierarchy.programId && {
        programId: academicHierarchy.programId,
      }),
    };

    if (data.password !== data.confirmPassword) {
      return toast.error("Las contraseñas no coinciden.");
    }

    const isPasswordValid = Object.values(passwordValidation).every(Boolean);

    if (!isPasswordValid) {
        return toast.error("La contraseña no cumple con todos los requisitos de seguridad.");
    }

    try {
      setLoading(true);
      
      const response = await axiosInstance.post(SummaryApi.signUP.url, formData);
      
      console.log('=== RESPUESTA RECIBIDA ===');
      console.log('Status:', response.status);
      console.log('Data:', response.data);
      
      // FORZAR NAVEGACIÓN INDEPENDIENTEMENTE DE LA RESPUESTA
      // Si llegamos aquí sin error, el registro fue exitoso
      if (response.status === 200 || response.status === 201) {
        console.log('=== REGISTRO EXITOSO - NAVEGANDO ===');
        
        // Limpiar todos los toasts
        toast.dismiss();
        
        // Navegar inmediatamente
        console.log('Navegando a email-verification...');
        navigate("/email-verification", {
          state: {
            email: data.email,
            name: data.name
          },
          replace: true
        });
        
        console.log('=== NAVEGACIÓN COMPLETADA ===');
        return;
      }
      
      // Si por alguna razón el status no es 200/201, mostrar error
      console.log('Status inesperado:', response.status);
      toast.error('Error inesperado en el registro');
      
    } catch (err) {
      console.log('=== ERROR EN REGISTRO ===');
      console.error('Error completo:', err);
      
      // Si el "error" es realmente un éxito (status 201)
      if (err.response?.status === 201 || err.response?.status === 200) {
        console.log('Error que es realmente éxito, navegando...');
        
        toast.dismiss();
        navigate("/email-verification", {
          state: {
            email: data.email,
            name: data.name
          },
          replace: true
        });
        return;
      }
      
      // Error real
      const errorMessage = err?.response?.data?.message || "Error en el registro. Intenta nuevamente.";
      console.log('Error real:', errorMessage);
      toast.error(errorMessage);
    } finally {
      console.log('=== FINALIZANDO REGISTRO ===');
      setLoading(false);
    }
  };

  return (
    <section id="signup" className="auth">
      <div className="auth__inner auth__inner--wide">
        <h1 className="auth__title">Crea tu cuenta</h1>
        <p className="auth__lead">
          ¿Ya tienes una? <Link to="/login" className="link">Inicia sesión</Link>
        </p>

          <form className="auth__form" onSubmit={handleSubmit}>
            {/* Foto */}
            <div className="flex items-center gap-4">
              <img
                src={data.profilePic || '/default-avatar.png'}
                alt=""
                className="w-16 h-16 rounded-lg object-cover"
              />
              <label className="button-line cursor-pointer focus-within:ring-2 focus-within:ring-ink-600">
                {data.profilePic ? 'Cambiar foto' : 'Subir foto'}
                <input type="file" accept="image/*" className="sr-only" onChange={handleUploadPic} />
              </label>
              <span className="text-sm text-gray-500">Opcional</span>
            </div>

            {/* Rol */}
            <div className="field">
              <label htmlFor="signup-role">¿Cuál es tu rol?</label>
              <select
                id="signup-role"
                name="role"
                value={data.role}
                onChange={handleOnChange}
                required
              >
                <option value="STUDENT">Egresado / estudiante</option>
                <option value="FACULTY">Docente / facultad</option>
                <option value="ORGANIZATION">Empresa / institución</option>
              </select>
              {data.role === 'FACULTY' && (
                <p className="mt-2 text-sm text-gray-600">
                  Un administrador debe aprobar tu acceso como docente o coordinador.
                </p>
              )}
            </div>

            {/* Nombre */}
            <div className="field">
              <label htmlFor="signup-name">Nombre completo</label>
              <input
                type="text"
                id="signup-name"
                name="name"
                value={data.name}
                onChange={handleOnChange}
                required
                placeholder="Juan Pérez"
              />
            </div>

            {/* Email */}
            <div className="field">
              <label htmlFor="signup-email">Correo electrónico</label>
              <input
                type="email"
                id="signup-email"
                name="email"
                value={data.email}
                onChange={handleOnChange}
                required
                placeholder="tu@email.com"
              />
            </div>
            {/* Teléfono */}
            <div className="field">
              <label htmlFor="signup-tel">Celular</label>
              <input
                type="tel"
                id="signup-tel"
                name="tel"
                value={data.tel}
                onChange={handleOnChange}
                required
                placeholder="3001234567"
              />
            </div>

            {/* Jerarquía Académica para STUDENT y FACULTY */}
            {['STUDENT', 'FACULTY'].includes(data.role) && (
              <div>
                <CascadingSelect
                  onSelectionComplete={(selection) => {
                    setAcademicHierarchy({
                      universityId: selection.universityId,
                      facultyId: selection.facultyId,
                      programId: selection.programId
                    });
                  }}
                  required={true}
                />
              </div>
            )}

            {/* Contraseña */}
            <div className="field">
              <div className="field__top">
                <label htmlFor="signup-password">Contraseña</label>
                <button type='button' onClick={handleSuggestPassword} className='link py-1'>Sugerir contraseña</button>
              </div>
              <div className="field__reveal">
                <input
                  type={showPassword ? "text" : "password"}
                  id="signup-password"
                  name="password"
                  autoComplete="new-password"
                  value={data.password}
                  onChange={handleOnChange}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setShowPassword(prev => !prev)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {data.password && (
                <div className='mt-2 text-sm'>
                  <PasswordRequirement label='Al menos 8 caracteres' met={passwordValidation.minLength} />
                  <PasswordRequirement label='Una letra mayúscula' met={passwordValidation.hasUpper} />
                  <PasswordRequirement label='Una letra minúscula' met={passwordValidation.hasLower} />
                  <PasswordRequirement label='Un número' met={passwordValidation.hasNumber} />
                  <PasswordRequirement label='Un carácter especial' met={passwordValidation.hasSpecial} />
                </div>
              )}
            </div>

            {/* Confirmar contraseña */}
            <div className="field">
              <label htmlFor="signup-confirmPassword">Confirmar contraseña</label>
              <div className="field__reveal">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="signup-confirmPassword"
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={data.confirmPassword}
                  onChange={handleOnChange}
                  required
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setShowConfirmPassword(prev => !prev)}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Botón */}
            <button disabled={loading} className='button'>
              {loading ? 'Creando cuenta' : 'Crear cuenta'}
            </button>
          </form>
      </div>
    </section>
  );
}
