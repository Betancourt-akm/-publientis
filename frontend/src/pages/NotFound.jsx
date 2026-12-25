import { Link } from 'react-router-dom';
import './NotFound.css'; // Import the CSS file
import { useContext } from 'react';
import { Context } from '../context';

const NotFound = () => {
    const { user } = useContext(Context);
    
    return (
        <div className="not-found-container">
            <div className="not-found-box">
                <p className="not-found-code">Error 404</p>
                <h1>Esta página no está en el horario</h1>
                <p>La dirección no existe o cambió. Desde aquí puedes volver al inicio o ver las oportunidades abiertas.</p>
                
                <div className="not-found-actions">
                    <Link to="/" className="action-button home-button">
                        Ir al inicio
                    </Link>
                    
                    {user ? (
                        <Link to="/perfil" className="action-button profile-button">
                            Mi perfil
                        </Link>
                    ) : (
                        <Link to="/login" className="action-button login-button">
                            Iniciar sesión
                        </Link>
                    )}
                    
                    <Link to="/jobs" className="action-button jobs-button">
                        Ver oportunidades
                    </Link>
                </div>
                
                <div className="support-info">
                    <p>¿Necesitas ayuda? <a href="/contacto">Contáctanos</a></p>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
