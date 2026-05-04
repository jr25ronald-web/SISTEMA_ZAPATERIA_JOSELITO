import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';

function Registro() {
    const [form, setForm] = useState({ nombre: '', email: '', password: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleRegistro = async (e) => {
        e.preventDefault();
        try {
            // Conexión al endpoint de registro
            // Asegúrate de que el puerto (5206) sea el correcto de tu backend
            await axios.post('http://localhost:5206/api/Auth/Registrar', form);
            
            Swal.fire({
                icon: 'success',
                title: '¡Cuenta Creada!',
                text: 'Te has registrado correctamente. Ahora inicia sesión.',
                confirmButtonColor: '#000'
            });
            
            navigate('/login'); // Redirigir al login
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data || 'No se pudo completar el registro',
                confirmButtonColor: '#d33'
            });
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center mt-5 mb-5">
            <div className="card shadow-lg p-4 border-0" style={{ width: '450px', borderRadius: '15px' }}>
                <h2 className="text-center mb-4 fw-bold">Crear Cuenta</h2>
                
                <form onSubmit={handleRegistro}>
                    <div className="mb-3">
                        <label className="form-label fw-bold">Nombre Completo</label>
                        <input 
                            name="nombre" 
                            className="form-control form-control-lg" 
                            placeholder="Ej. Juan Pérez"
                            required 
                            onChange={handleChange} 
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label fw-bold">Correo Electrónico</label>
                        <input 
                            type="email" 
                            name="email" 
                            className="form-control form-control-lg" 
                            placeholder="juan@correo.com"
                            required 
                            onChange={handleChange} 
                        />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-bold">Contraseña</label>
                        <input 
                            type="password" 
                            name="password" 
                            className="form-control form-control-lg" 
                            placeholder="******"
                            required 
                            onChange={handleChange} 
                        />
                    </div>
                    <button type="submit" className="btn btn-dark w-100 btn-lg fw-bold">Registrarse</button>
                </form>
                
                <div className="text-center mt-4">
                    <span className="text-muted">¿Ya tienes cuenta? </span>
                    <Link to="/login" className="text-decoration-none fw-bold text-primary">Inicia Sesión aquí</Link>
                </div>
            </div>
        </div>
    );
}

export default Registro;