import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Context } from '../../context/index.js';
import { FaFacebook, FaGoogle } from 'react-icons/fa';
import axiosInstance from '../../utils/axiosInstance';
import SEO from '../../components/SEO';
import getBackendUrl from '../../utils/getBackendUrl';

const Login = () => {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState({
        email: "",
        password: ""
    });
    const navigate = useNavigate();
    const { user, fetchUserDetails, fetchUserAddToCart } = useContext(Context);

    // Redirigir si el usuario ya está autenticado
    useEffect(() => {
        if (user?._id) {
            const dest = user.role === 'ORGANIZATION' ? '/organization-dashboard' : '/';
            console.log('Usuario ya autenticado, redirigiendo a:', dest);
            navigate(dest, { replace: true });
        }
    }, [user, navigate]);

    const handleOnChange = (e) => {
        const { name, value } = e.target;
        setData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        console.log('=== INICIANDO LOGIN ===');
        console.log('Datos de login:', data);
        
        try {
            const response = await axiosInstance.post('/api/auth/login', data);
            
            console.log('=== RESPUESTA DE LOGIN ===');
            console.log('Status:', response.status);
            console.log('Response completa:', response);
            
            const dataApi = response.data;
            console.log('Datos de respuesta:', dataApi);
            console.log('dataApi.success:', dataApi.success, 'tipo:', typeof dataApi.success);
            console.log('dataApi.token:', dataApi.token ? 'Presente' : 'Ausente');

            if (dataApi.success) {
                console.log('=== LOGIN EXITOSO ===');
                toast.success(dataApi.message || 'Inicio de sesión exitoso');
                
                // ✅ NO guardar token en localStorage - se usa cookie httpOnly
                // El backend ya envió la cookie automáticamente
                
                console.log('Actualizando contexto de usuario...');
                await fetchUserDetails();
                
                console.log('Actualizando carrito...');
                try {
                    await fetchUserAddToCart();
                } catch (cartError) {
                    console.warn('Error actualizando carrito (no crítico):', cartError);
                    // Continuar aunque falle el carrito
                }
                
                // Detener loading ANTES de navegar
                setLoading(false);
                
                // ✅ Verificar si hay una URL guardada para redirigir después del login
                const redirectPath = sessionStorage.getItem('redirectAfterLogin');
                const roleBasedDest = dataApi.user?.role === 'ORGANIZATION' ? '/organization-dashboard' : '/';
                if (redirectPath) {
                    console.log('Redirigiendo a la página anterior:', redirectPath);
                    sessionStorage.removeItem('redirectAfterLogin');
                    navigate(redirectPath, { replace: true });
                } else {
                    console.log('Navegando a:', roleBasedDest);
                    navigate(roleBasedDest, { replace: true });
                }
                
                // Backup: forzar navegación después de un delay si algo falla
                setTimeout(() => {
                    if (window.location.pathname === '/login') {
                        console.log('Forzando navegación...');
                        window.location.href = redirectPath || '/';
                    }
                }, 2000);
            } else {
                console.log('=== LOGIN FALLIDO ===');
                console.log('Condición fallida - success:', dataApi.success, 'token:', !!dataApi.token);
                // Si la respuesta no es exitosa o no trae token, lanzamos un error
                throw new Error(dataApi.message || 'Error al iniciar sesión');
            }
        } catch (err) {
            console.log('=== ERROR EN LOGIN ===');
            console.error('Error completo:', err);
            console.error('Error response:', err.response);
            console.error('Error status:', err.response?.status);
            console.error('Error data:', err.response?.data);
            
            // Un solo lugar para manejar todos los errores (de red o de lógica de negocio)
            const errorMessage = err.response?.data?.message || err.message || 'Credenciales inválidas o error del servidor';
            console.log('Mensaje de error final:', errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Función para manejar Google OAuth — pasa por selección de rol primero
    const handleGoogleLogin = () => {
        navigate('/role-selection?provider=google');
    };

    // Función para manejar Facebook OAuth
    const handleFacebookLogin = () => {
        const backendUrl = getBackendUrl();
        window.location.href = `${backendUrl}/api/auth/facebook`;
    };

    return (
        <section id='login' className='auth'>
            <SEO
                title="Iniciar sesión"
                description="Accede a tu cuenta en Publientis. Conecta con la comunidad académica de la Facultad de Educación UdeA."
                url="https://publientis.online/login"
            />
            <div className='auth__inner'>
                <h1 className='auth__title'>Iniciar sesión</h1>
                <p className='auth__lead'>¿Aún no tienes cuenta? <Link to={"/sign-up"} className='link'>Regístrate gratis</Link></p>
                <form onSubmit={handleSubmit} className='auth__form'>
                    <div className='field'>
                        <label htmlFor='login-email'>Correo electrónico</label>
                        <input
                            type='email'
                            id='login-email'
                            name='email'
                            autoComplete='email'
                            value={data.email}
                            onChange={handleOnChange}
                            required
                        />
                    </div>
                    <div className='field'>
                        <label htmlFor='login-password'>Contraseña</label>
                        <input
                            type='password'
                            id='login-password'
                            name='password'
                            autoComplete='current-password'
                            value={data.password}
                            onChange={handleOnChange}
                            required
                        />
                        <Link to={'/forgot-password'} className='link w-fit text-sm py-1'>¿Olvidaste tu contraseña?</Link>
                    </div>
                    <button disabled={loading} className='button'>
                        {loading ? 'Iniciando sesión' : 'Iniciar sesión'}
                    </button>
                </form>
                <p className='auth__or'>o continúa con</p>
                <div className='auth__providers'>
                    <button type='button' onClick={handleGoogleLogin} className='button-line'>
                        <FaGoogle aria-hidden='true' /> Google
                    </button>
                    <button type='button' onClick={handleFacebookLogin} className='button-line'>
                        <FaFacebook aria-hidden='true' /> Facebook
                    </button>
                </div>
            </div>
        </section>
    );
}

export default Login;
