import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { esRolAdmin } from '../utils/roles';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Petición al Backend Real
            // Asegúrate que el puerto (5206) coincida con tu backend
            const res = await axios.post('http://localhost:5206/api/Auth/Login', {
                email: email,
                password: password
            });

            // El backend responde con los datos del usuario (ID, Nombre, Rol)
            const usuarioData = res.data;
            
            // Enviamos los datos a App.jsx para guardar la sesión
            onLogin(usuarioData);

            Swal.fire({
                icon: 'success',
                title: `¡Bienvenido, ${usuarioData.nombre}!`,
                showConfirmButton: false,
                timer: 1500
            });

            // Redirección INTELIGENTE según ROL
            if (esRolAdmin(usuarioData.rol)) {
                navigate('/admin/dashboard');
            } else {
                navigate('/'); // Cliente va a la tienda
            }

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Acceso Denegado',
                text: error.response?.data || 'Correo o contraseña incorrectos',
                confirmButtonColor: '#d33'
            });
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center mt-5 mb-5" style={{minHeight: '60vh'}}>
            <div className="card shadow-lg p-5 border-0" style={{ width: '400px', borderRadius: '15px' }}>
                <div className="text-center mb-4">
                    <h2 className="fw-bold">Iniciar Sesión</h2>
                    <p className="text-muted">Ingresa tus credenciales para continuar</p>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label fw-bold">Correo</label>
                        <input 
                            type="email" 
                            className="form-control form-control-lg" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                            placeholder="nombre@email.com"
                        />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-bold">Contraseña</label>
                        <input 
                            type="password" 
                            className="form-control form-control-lg" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            required 
                            placeholder="******"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 btn-lg fw-bold">Ingresar</button>
                </form>
                
                <hr className="my-4"/>
                
                <div className="text-center">
                    <p className="mb-0">¿Eres nuevo en Joselito?</p>
                    <Link to="/registro" className="btn btn-outline-dark w-100 mt-2">Crear Cuenta Gratis</Link>
                </div>
            </div>
        </div>
    );
}

export default Login;