import { useEffect, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:5206/api/Usuarios';

function AdminUsuarios({ usuarioSesion, onSesionActualizada }) {
    const [usuarios, setUsuarios] = useState([]);
    const [editando, setEditando] = useState(null);
    const [form, setForm] = useState({
        nombre: '',
        email: '',
        rol: 'Cliente',
        nuevaPassword: ''
    });

    const cargar = async () => {
        try {
            const res = await axios.get(API_URL);
            setUsuarios(res.data);
        } catch (e) {
            console.error(e);
            Swal.fire('Error', 'No se pudieron cargar los usuarios.', 'error');
        }
    };

    useEffect(() => {
        cargar();
    }, []);

    const abrirEditar = (u) => {
        setEditando(u.id);
        setForm({
            nombre: u.nombre,
            email: u.email,
            rol: u.rol === 'Admin' ? 'Admin' : 'Cliente',
            nuevaPassword: ''
        });
    };

    const cancelar = () => {
        setEditando(null);
        setForm({ nombre: '', email: '', rol: 'Cliente', nuevaPassword: '' });
    };

    const guardar = async (id) => {
        try {
            const payload = {
                nombre: form.nombre,
                email: form.email,
                rol: form.rol,
                nuevaPassword: form.nuevaPassword.trim() || null
            };
            await axios.put(`${API_URL}/${id}`, payload);
            Swal.fire('Listo', 'Usuario actualizado', 'success');
            if (usuarioSesion?.id === id) {
                onSesionActualizada?.({
                    ...usuarioSesion,
                    nombre: form.nombre.trim(),
                    email: form.email.trim(),
                    rol: form.rol === 'Admin' ? 'Admin' : 'Cliente'
                });
            }
            cancelar();
            cargar();
        } catch (e) {
            const msg = e.response?.data || 'No se pudo guardar';
            Swal.fire('Error', typeof msg === 'string' ? msg : 'Error al guardar', 'error');
        }
    };

    return (
        <div className="container mt-4 mb-5">
            <h2 className="fw-bold mb-3">👤 Usuarios del sistema</h2>
            <p className="text-muted">Cambia roles (Admin / Cliente), correo o asigna una nueva contraseña.</p>

            <div className="card shadow-sm border-0">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-secondary">
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th style={{ width: '220px' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((u) => (
                                <tr key={u.id}>
                                    <td className="fw-bold">#{u.id}</td>
                                    <td>
                                        {editando === u.id ? (
                                            <input
                                                className="form-control form-control-sm"
                                                value={form.nombre}
                                                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                            />
                                        ) : (
                                            u.nombre
                                        )}
                                    </td>
                                    <td>
                                        {editando === u.id ? (
                                            <input
                                                type="email"
                                                className="form-control form-control-sm"
                                                value={form.email}
                                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                            />
                                        ) : (
                                            u.email
                                        )}
                                    </td>
                                    <td>
                                        {editando === u.id ? (
                                            <select
                                                className="form-select form-select-sm"
                                                value={form.rol}
                                                onChange={(e) => setForm({ ...form, rol: e.target.value })}
                                            >
                                                <option value="Cliente">Cliente</option>
                                                <option value="Admin">Admin</option>
                                            </select>
                                        ) : (
                                            <span className={`badge ${u.rol === 'Admin' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                                                {u.rol}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {editando === u.id ? (
                                            <div className="d-flex flex-column gap-1">
                                                <input
                                                    type="password"
                                                    className="form-control form-control-sm"
                                                    placeholder="Nueva clave (opcional)"
                                                    value={form.nuevaPassword}
                                                    onChange={(e) => setForm({ ...form, nuevaPassword: e.target.value })}
                                                />
                                                <div className="btn-group btn-group-sm">
                                                    <button type="button" className="btn btn-success" onClick={() => guardar(u.id)}>
                                                        Guardar
                                                    </button>
                                                    <button type="button" className="btn btn-outline-secondary" onClick={cancelar}>
                                                        Cancelar
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(u)}>
                                                Editar
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default AdminUsuarios;
