import { useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

// --- IMPORTACIÓN DE COMPONENTES PÚBLICOS ---
import Catalogo from './components/Catalogo';
import Carrito from './components/Carrito';
import Login from './components/Login';
import Registro from './components/Registro';
import Reclamaciones from './components/Reclamaciones';
import Contacto from './components/Contacto'; 
import Footer from './components/Footer';

// --- IMPORTACIÓN DE COMPONENTES ADMINISTRATIVOS ---
import AdminDashboard from './components/AdminDashboard';
import AdminProductos from './components/AdminProductos';
import AdminInventario from './components/AdminInventario';
import AdminVentas from './components/AdminVentas';
import AdminPedidos from './components/AdminPedidos'; // <--- IMPORTANTE: Módulo Logístico
import AdminUsuarios from './components/AdminUsuarios';
import { esRolAdmin, normalizarRolSesion } from './utils/roles';

// --- COMPONENTE BOTÓN WHATSAPP FLOTANTE ---
const WhatsAppButton = () => (
  <a 
    href="https://wa.me/51966123456?text=Hola%20Zapatería%20Joselito,%20quisiera%20información%20sobre%20un%20calzado."
    target="_blank"
    rel="noopener noreferrer"
    style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      backgroundColor: '#25D366',
      color: 'white',
      borderRadius: '50%',
      width: '60px',
      height: '60px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '30px',
      boxShadow: '2px 2px 10px rgba(0,0,0,0.2)',
      zIndex: 1000,
      textDecoration: 'none',
      transition: 'transform 0.3s'
    }}
    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
    title="Chatea con nosotros"
  >
    {/* Icono SVG de WhatsApp limpio */}
    <svg xmlns="http://www.w3.org/2000/svg" width="35" height="35" fill="currentColor" viewBox="0 0 16 16">
      <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592z"/>
    </svg>
  </a>
);

function mergearLineaCarrito(prev, producto, qty) {
  const idx = prev.findIndex((x) => x.id === producto.id);
  if (idx >= 0) {
    const actual = prev[idx];
    const nextCant = (actual.cantidad || 1) + qty;
    if (nextCant > producto.stock) {
      return {
        cart: prev,
        error: `Solo hay ${producto.stock} unidad(es) de este modelo. Ya tienes ${actual.cantidad || 1} en el carrito.`
      };
    }
    const copy = [...prev];
    copy[idx] = { ...actual, cantidad: nextCant };
    return { cart: copy };
  }
  if (qty > producto.stock) {
    return {
      cart: prev,
      error: `Solo hay ${producto.stock} unidad(es) disponibles.`
    };
  }
  return { cart: [...prev, { ...producto, cantidad: qty }] };
}

function App() {
  const navigate = useNavigate();
  const [carrito, setCarrito] = useState([]);
  
  // --- MANEJO DE SESIÓN (OBJETO USUARIO COMPLETO) ---
  const [usuario, setUsuario] = useState(() => {
    const saved = localStorage.getItem('usuarioSesion');
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    const norm = normalizarRolSesion(parsed);
    if (norm && norm.rol !== parsed.rol) {
      localStorage.setItem('usuarioSesion', JSON.stringify(norm));
    }
    return norm;
  }); 

  const esAdmin = esRolAdmin(usuario?.rol);
  
  const unidadesEnCarrito = carrito.reduce((s, i) => s + (i.cantidad || 1), 0);

  // --- FUNCIONES DEL CARRITO ---
  const agregarCarrito = (producto, cantidad = 1) => {
    if (!usuario) {
      Swal.fire({
        icon: 'warning',
        title: 'Inicia sesión',
        text: 'Debes iniciar sesión para añadir productos al carrito.',
        showCancelButton: true,
        confirmButtonText: 'Ir a iniciar sesión',
        cancelButtonText: 'Cerrar'
      }).then((r) => {
        if (r.isConfirmed) navigate('/login');
      });
      return;
    }

    const qty = Math.max(1, Math.floor(Number(cantidad) || 1));

    setCarrito((prev) => {
      const r = mergearLineaCarrito(prev, producto, qty);
      if (r.error) {
        queueMicrotask(() =>
          Swal.fire({ icon: 'warning', title: 'Stock insuficiente', text: r.error })
        );
        return prev;
      }
      queueMicrotask(() =>
        Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Agregado al carrito',
          showConfirmButton: false,
          timer: 1000,
          toast: true
        })
      );
      return r.cart;
    });
  };

  const eliminarDelCarrito = (i) => { 
    const n = [...carrito]; 
    n.splice(i, 1); 
    setCarrito(n); 
  };
  
  const vaciarCarrito = () => setCarrito([]);

  // --- FUNCIONES DE SESIÓN ---
  const iniciarSesion = (datosUsuario) => {
    const normalizado = normalizarRolSesion(datosUsuario);
    setUsuario(normalizado);
    localStorage.setItem('usuarioSesion', JSON.stringify(normalizado));
  };

  const actualizarSesion = (datosUsuario) => {
    const normalizado = normalizarRolSesion(datosUsuario);
    setUsuario(normalizado);
    localStorage.setItem('usuarioSesion', JSON.stringify(normalizado));
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem('usuarioSesion');
    Swal.fire({ 
      title: 'Sesión Cerrada', 
      icon: 'info', 
      timer: 1500, 
      showConfirmButton: false 
    });
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      
      {/* BARRA DE NAVEGACIÓN */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4 sticky-top shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold text-uppercase d-flex align-items-center" to="/">
             👞 Zapatería Joselito
          </Link>
          
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarMain">
            {/* Enlaces Públicos */}
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/">Inicio</Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/contacto">Nosotros</Link>
                </li>
            </ul>

            {/* Menú Derecho (Admin + Usuario + Carrito) */}
            <div className="d-flex align-items-center ms-auto mt-3 mt-lg-0">
                
                {/* Saludo al Usuario */}
                {usuario && <span className="text-white me-3 small fw-bold">Hola, {usuario.nombre}</span>}

                {/* MENÚ DE ADMINISTRADOR (Solo visible para Rol Admin) */}
                {esAdmin && (
                    <div className="d-flex flex-wrap gap-1 me-2 justify-content-end">
                        <Link className="btn btn-sm btn-warning fw-bold" to="/admin/dashboard" title="Panel Principal">🔥 Dashboard</Link>
                        <Link className="btn btn-sm btn-outline-light" to="/admin/productos" title="Gestionar Productos">👟 Productos</Link>
                        <Link className="btn btn-sm btn-outline-light" to="/admin/inventario" title="Inventario">📦 Inventario</Link>
                        <Link className="btn btn-sm btn-outline-light" to="/admin/pedidos" title="Gestión de Envíos">🚚 Envíos</Link>
                        <Link className="btn btn-sm btn-outline-info" to="/admin/ventas" title="Ver Reportes">📊 Ventas</Link>
                        <Link className="btn btn-sm btn-outline-light" to="/admin/usuarios" title="Usuarios">👤 Usuarios</Link>
                    </div>
                )}

                {/* BOTONES DE SESIÓN */}
                {usuario ? (
                    <button className="btn btn-sm btn-danger me-2" onClick={cerrarSesion}>Salir</button>
                ) : (
                    <Link className="btn btn-sm btn-outline-secondary me-2" to="/login">Ingresar</Link>
                )}

                {/* BOTÓN CARRITO */}
                <Link className="btn btn-outline-light position-relative" to="/carrito">
                    🛒 <span className="d-none d-md-inline">Carrito</span>
                    {unidadesEnCarrito > 0 && (
                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                            {unidadesEnCarrito}
                        </span>
                    )}
                </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* RUTAS DE LA APLICACIÓN */}
      <div className="flex-grow-1">
        <Routes>
            {/* Rutas Públicas */}
            <Route path="/" element={<Catalogo agregarCarrito={agregarCarrito} usuario={usuario} />} />
            <Route path="/carrito" element={<Carrito carrito={carrito} eliminarDelCarrito={eliminarDelCarrito} vaciarCarrito={vaciarCarrito} />} />
            <Route path="/reclamaciones" element={<Reclamaciones />} />
            <Route path="/contacto" element={<Contacto />} />
            
            {/* Rutas de Autenticación */}
            <Route path="/login" element={<Login onLogin={iniciarSesion} />} />
            <Route path="/registro" element={<Registro />} />

            {/* Rutas Protegidas (Solo Admin) */}
            <Route path="/admin/dashboard" element={esAdmin ? <AdminDashboard /> : <Navigate to="/login" />} />
            <Route path="/admin/ventas" element={esAdmin ? <AdminVentas /> : <Navigate to="/login" />} />
            <Route path="/admin/inventario" element={esAdmin ? <AdminInventario /> : <Navigate to="/login" />} />
            <Route path="/admin/productos" element={esAdmin ? <AdminProductos /> : <Navigate to="/login" />} />
            <Route path="/admin/pedidos" element={esAdmin ? <AdminPedidos /> : <Navigate to="/login" />} /> {/* Ruta Logística */}
            <Route path="/admin/usuarios" element={esAdmin ? <AdminUsuarios usuarioSesion={usuario} onSesionActualizada={actualizarSesion} /> : <Navigate to="/login" />} />
            
            {/* Redirección por defecto admin */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" />} />
        </Routes>
      </div>

      {/* EXTRAS */}
      <WhatsAppButton />
      <Footer />
    </div>
  );
}

export default App;