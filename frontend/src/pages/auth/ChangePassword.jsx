import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-toastify';
import SummaryApi from '../../common';
import { useSelector } from 'react-redux';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const ChangePassword = () => {
    const [data, setData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [showPasswords, setShowPasswords] = useState({});
    const [loading, setLoading] = useState(false);
    const user = useSelector(state => state.user.user);

    const handleOnChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const toggleShowPassword = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (data.newPassword !== data.confirmPassword) {
            toast.error('Las nuevas contraseñas no coinciden.');
            return;
        }
        if (data.newPassword.length < 6) {
            toast.error('La nueva contraseña debe tener al menos 6 caracteres.');
            return;
        }

        setLoading(true);
        const payload = {
            userId: user?._id,
            currentPassword: data.currentPassword,
            newPassword: data.newPassword,
            confirmPassword: data.confirmPassword
        };

        try {
            const response = await axiosInstance.post(SummaryApi.changePassword.url, payload);

            const result = response.data;

            if (result.success) {
                toast.success(result.message);
                setData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error('Ocurrió un error al cambiar la contraseña.');
        } finally {
            setLoading(false);
        }
    };

    const passwordFields = [
        { label: 'Contraseña actual', name: 'currentPassword' },
        { label: 'Nueva contraseña', name: 'newPassword' },
        { label: 'Confirmar nueva contraseña', name: 'confirmPassword' },
    ];

    return (
        <section className='auth'>
            <div className='auth__inner'>
                <h1 className='auth__title'>Cambiar contraseña</h1>
                <form onSubmit={handleSubmit} className='auth__form'>
                    {passwordFields.map(field => (
                        <div key={field.name} className='field'>
                            <label htmlFor={field.name}>{field.label}</label>
                            <div className='field__reveal'>
                                <input
                                    type={showPasswords[field.name] ? 'text' : 'password'}
                                    id={field.name}
                                    name={field.name}
                                    autoComplete={field.name === 'currentPassword' ? 'current-password' : 'new-password'}
                                    value={data[field.name]}
                                    onChange={handleOnChange}
                                    required
                                    disabled={loading}
                                />
                                <button type='button' aria-label={showPasswords[field.name] ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => toggleShowPassword(field.name)}>
                                    {showPasswords[field.name] ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>
                    ))}
                    <button type='submit' disabled={loading} className='button'>
                        {loading ? 'Guardando' : 'Guardar contraseña'}
                    </button>
                </form>
            </div>
        </section>
    );
};

export default ChangePassword;
