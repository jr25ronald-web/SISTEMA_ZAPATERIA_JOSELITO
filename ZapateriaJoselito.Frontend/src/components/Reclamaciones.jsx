import Swal from 'sweetalert2';

function Reclamaciones() {
    const enviarReclamo = (e) => {
        e.preventDefault();
        Swal.fire('Enviado', 'Su reclamo ha sido registrado. Código: REC-2025-001', 'success');
    };

    return (
        <div className="container mt-5 mb-5">
            <h2 className="text-center mb-4">Libro de Reclamaciones</h2>
            <p className="text-center text-muted">Conforme al Código de Protección y Defensa del Consumidor</p>
            
            <div className="card shadow p-4 mx-auto" style={{maxWidth: '600px'}}>
                <form onSubmit={enviarReclamo}>
                    <div className="mb-3">
                        <label className="form-label">Nombre Completo</label>
                        <input type="text" className="form-control" required />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">DNI</label>
                        <input type="text" className="form-control" required />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Detalle del Reclamo</label>
                        <textarea className="form-control" rows="4" required></textarea>
                    </div>
                    <button type="submit" className="btn btn-dark w-100">Enviar Hoja de Reclamación</button>
                </form>
            </div>
        </div>
    );
}

export default Reclamaciones;