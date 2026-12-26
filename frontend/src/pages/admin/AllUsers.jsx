import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import SummaryApi from '../../common/index';
import { toast } from 'react-toastify';
import moment from 'moment';
import { MdModeEdit } from "react-icons/md";
import ChangeUserRole from '../../components/rol/ChangeUserRole';

const ROLE_LABELS = {
  STUDENT: 'Egresado o estudiante',
  ORGANIZATION: 'Institución',
  FACULTY: 'Facultad',
  DOCENTE: 'Docente',
  ADMIN: 'Administrador',
  OWNER: 'Propietario',
  GENERAL: 'General',
  VISITOR: 'Visitante'
};

const AllUsers = () => {
    const [allUser, setAllUsers] = useState([]);
    const [openUpdateRole, setOpenUpdateRole] = useState(false);
    const [updateUserDetails, setUpdateUserDetails] = useState({
        email: "",
        name: "",
        tel: "",
        role: "",
        _id: ""
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAllUsers = async () => {
        setLoading(true); // Indicador de carga
        setError(null);   // Reinicia el error antes de hacer la solicitud

        try {
            const response = await axiosInstance.get(SummaryApi.allUser.url);
            const dataResponse = response.data;

            if (dataResponse.success) {
                setAllUsers(dataResponse.data);
            } else {
                throw new Error(dataResponse.message || 'Error al cargar los usuarios.');
            }
        } catch (err) {
            console.error(err); // Puedes usar console.error para ver más detalles en la consola
            setError(err.message || 'Error fetching users'); // Guarda el mensaje de error
            toast.error(err.message || 'Error fetching users'); // Muestra un mensaje de error
        } finally {
            setLoading(false); // Termina el estado de carga
        }
    }

    useEffect(() => {
        fetchAllUsers();
    }, []);

    return (
        <div className='bg-white border border-gray-200 rounded-xl overflow-x-auto'>
            {loading ? (
                <p className='p-6 text-gray-600'>Cargando usuarios</p>
            ) : error ? (
                <p className='p-6 text-red-600'>{error}</p> // Muestra el mensaje de error en rojo
            ) : (
                <table className='users-table'>
                    <thead>
                        <tr>
                            <th>N.º</th>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Celular</th>
                            <th>Rol</th>
                            <th>Registro</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {allUser.map((el, index) => (
                            <tr key={el._id}>
                                <td>{index + 1}</td>
                                <td>{el?.name}</td>
                                <td>{el?.email}</td>
                                <td>{el?.tel}</td>
                                <td>
                                    {ROLE_LABELS[el?.role] || el?.role}
                                    {el?.role === 'VISITOR' && el?.metadata?.requestedRole && (
                                        <span className='block text-xs text-amber-700'>Solicita {ROLE_LABELS[el.metadata.requestedRole] || el.metadata.requestedRole}</span>
                                    )}
                                </td>
                                <td>{moment(el?.createdAt).format('DD/MM/YYYY')}</td>
                                <td>
                                    <button
                                        className='w-10 h-10 grid place-items-center rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50'
                                        aria-label={`Cambiar rol de ${el?.name}`}
                                        onClick={() => {
                                            setUpdateUserDetails(el);
                                            setOpenUpdateRole(true);
                                        }}
                                    >
                                        <MdModeEdit />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {openUpdateRole && (
                <ChangeUserRole
                    onClose={() => setOpenUpdateRole(false)}
                    name={updateUserDetails.name}
                    email={updateUserDetails.email}
                    tel={updateUserDetails.tel}
                    role={updateUserDetails.role}
                    userId={updateUserDetails._id}
                    callFunc={fetchAllUsers}
                />
            )}
        </div>
    );
}

export default AllUsers;
