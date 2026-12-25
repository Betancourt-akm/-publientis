import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import SummaryApi from '../../common';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        console.log('=== INICIANDO RECUPERACIÓN DE CONTRASEÑA ===');
        console.log('Email:', email);
        
        try {
            const response = await axiosInstance.post(SummaryApi.forgotPassword.url, { email });
            
            console.log('=== RESPUESTA RECIBIDA ===');
            console.log('Status:', response.status);
            console.log('Data:', response.data);
            
            const data = response.data;

            if (data.success) {
                toast.success(data.message);
                console.log('Email de recuperación enviado exitosamente');
            } else {
                toast.error(data.message || 'Error al enviar el email de recuperación');
                console.log('Error en respuesta:', data);
            }
        } catch (error) {
            console.error('Error en forgot password:', error);
            
            // Manejo más específico de errores
            if (error.response) {
                // El servidor respondió con un código de error
                const errorMessage = error.response.data?.message || 'Error del servidor';
                toast.error(errorMessage);
                console.error('Error del servidor:', error.response.status, error.response.data);
            } else if (error.request) {
                // La petición se hizo pero no hubo respuesta
                toast.error('No se pudo conectar con el servidor. Verifique su conexión.');
                console.error('Error de conexión:', error.request);
            } else {
                // Algo más pasó
                toast.error('Error inesperado. Inténtelo de nuevo.');
                console.error('Error:', error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <section id='forgot-password' className='auth'>
            <div className='auth__inner'>
                <h1 className='auth__title'>Recupera tu contraseña</h1>
                <p className='auth__lead'>Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.</p>
                <form onSubmit={handleSubmit} className='auth__form'>
                    <div className='field'>
                        <label htmlFor='email'>Correo electrónico</label>
                        <input
                            type='email'
                            id='email'
                            name='email'
                            autoComplete='email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>
                    <button disabled={loading} className='button'>
                        {loading ? 'Enviando' : 'Enviar enlace'}
                    </button>
                </form>
                <p className='auth__switch'><Link to={'/login'} className='link'>Volver al inicio de sesión</Link></p>
            </div>
        </section>
    );
};

export default ForgotPassword;
