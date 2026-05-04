import Swal from 'sweetalert2';

const Contacto = () => {
  const enviarMensaje = (e) => {
    e.preventDefault();
    Swal.fire({
        title: 'Mensaje Enviado',
        text: 'El equipo de Joselito se pondrá en contacto contigo.',
        icon: 'success',
        confirmButtonColor: '#000'
    });
  };

  return (
    <div>
        {/* HEADER INSTITUCIONAL */}
        <div className="bg-light py-5 mb-5">
            <div className="container text-center">
                <h1 className="display-4 fw-bold text-dark">Sobre Nosotros</h1>
                <p className="lead text-muted mx-auto" style={{maxWidth: '700px'}}>
                    Somos una empresa ayacuchana dedicada a brindar calzado de calidad, confort y estilo para toda la familia.
                </p>
            </div>
        </div>

        <div className="container mb-5">
            {/* MISIÓN Y VISIÓN (Clave para Tesis) */}
            <div className="row g-4 text-center mb-5">
                <div className="col-md-6">
                    <div className="card h-100 border-0 shadow-sm p-4">
                        <div className="display-4 text-primary mb-3">🎯</div>
                        <h3 className="fw-bold">Nuestra Misión</h3>
                        <p className="text-muted">
                            Ofrecer calzado de alta durabilidad y diseño exclusivo, garantizando la satisfacción de nuestros clientes en Ayacucho mediante una atención personalizada y un servicio de excelencia.
                        </p>
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="card h-100 border-0 shadow-sm p-4">
                        <div className="display-4 text-success mb-3">🚀</div>
                        <h3 className="fw-bold">Nuestra Visión</h3>
                        <p className="text-muted">
                            Ser la zapatería líder en la región sur del Perú para el 2028, reconocidos por nuestra innovación en ventas digitales y compromiso con la calidad del calzado nacional.
                        </p>
                    </div>
                </div>
            </div>

            <hr className="my-5" />

            {/* SECCIÓN DE CONTACTO ORIGINAL */}
            <div className="row g-5">
                <div className="col-md-6">
                    <h3 className="h4 fw-bold mb-4">📍 Visítanos en Ayacucho</h3>
                    <ul className="list-unstyled mb-4">
                        <li className="mb-3 d-flex align-items-center">
                            <span className="badge bg-dark rounded-circle me-3 p-2">🏢</span>
                            Jr. 28 de Julio N° 123, Huamanga
                        </li>
                        <li className="mb-3 d-flex align-items-center">
                            <span className="badge bg-dark rounded-circle me-3 p-2">📞</span>
                            +51 966 123 456
                        </li>
                        <li className="mb-3 d-flex align-items-center">
                            <span className="badge bg-dark rounded-circle me-3 p-2">✉️</span>
                            ventas@zapateriajoselito.com
                        </li>
                    </ul>
                    <div className="rounded overflow-hidden shadow-sm" style={{height: '300px'}}>
                        <iframe 
                            title="Mapa Ayacucho"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3884.148556246293!2d-74.22589562419266!3d-13.153063587179128!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91127d86544b5095%3A0x8020688823915c3c!2sPlaza%20de%20Armas%20de%20Ayacucho!5e0!3m2!1ses!2spe!4v1710369924354!5m2!1ses!2spe" 
                            width="100%" height="100%" style={{border:0}} allowFullScreen="" loading="lazy" 
                        ></iframe>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card border-0 shadow h-100 p-4 bg-white">
                        <h3 className="h4 fw-bold mb-4">Escríbenos</h3>
                        <form onSubmit={enviarMensaje}>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Nombre Completo</label>
                                <input type="text" required className="form-control" placeholder="Ej. Juan Pérez" />
                            </div>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Correo</label>
                                <input type="email" required className="form-control" placeholder="juan@correo.com" />
                            </div>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">Mensaje</label>
                                <textarea required rows="4" className="form-control" placeholder="¿Consultas sobre tallas o envíos?"></textarea>
                            </div>
                            <button type="submit" className="btn btn-dark w-100 py-2 fw-bold">ENVIAR</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Contacto;