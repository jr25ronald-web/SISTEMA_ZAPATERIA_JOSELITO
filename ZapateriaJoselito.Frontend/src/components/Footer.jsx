import { Link } from 'react-router-dom';

function Footer() {
    return (
        <footer className="bg-dark text-white text-center py-4 mt-5">
            <div className="container">
                <div className="row align-items-center">
                    <div className="col-md-6 text-md-start mb-3 mb-md-0">
                        <h5 className="fw-bold text-uppercase mb-1">Zapatería Joselito</h5>
                        <p className="small text-muted mb-0">
                            &copy; 2025 Todos los derechos reservados.<br/>
                            Jr. 28 de Julio N° 123, Ayacucho - Huamanga.
                        </p>
                    </div>
                    
                    <div className="col-md-6 text-md-end">
                        <p className="mb-2 fw-bold small text-secondary">ATENCIÓN AL CLIENTE</p>
                        
                        {/* ENLACE AL LIBRO DE RECLAMACIONES */}
                        <Link to="/reclamaciones" className="btn btn-outline-light btn-sm d-inline-flex align-items-center" style={{textDecoration: 'none'}}>
                            {/* Intenta cargar la imagen oficial, si falla muestra el icono SVG */}
                            <img 
                                src="https://i.imgur.com/AyMspkQ.png" 
                                alt="Libro de Reclamaciones" 
                                style={{height: '24px', marginRight: '10px', backgroundColor: 'white', padding: '2px', borderRadius: '4px'}}
                                onError={(e) => {
                                    e.target.style.display = 'none'; // Oculta la imagen rota
                                    e.target.nextSibling.style.display = 'block'; // Muestra el icono SVG
                                }}
                            />
                            
                            {/* Icono SVG de respaldo (Libro abierto) - No requiere instalación */}
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                width="20" 
                                height="20" 
                                viewBox="0 0 24 24" 
                                fill="none" 
                                stroke="currentColor" 
                                strokeWidth="2" 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                                className="me-2"
                                style={{display: 'none'}} // Oculto por defecto, aparece si falla la imagen
                            >
                                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                            </svg>
                            
                            <span className="fw-bold">Libro de Reclamaciones</span>
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;