import { useEffect, useState } from 'react';
import axios from 'axios';

function AdminInventario() {
    const [productos, setProductos] = useState([]);

    // Cargar los productos al entrar a la pantalla
    useEffect(() => {
        fetchProductos();
    }, []);

    const fetchProductos = () => {
        // Asegúrate de que el puerto (5206) sea el correcto
        axios.get('http://localhost:5206/api/Productos')
            .then(response => {
                setProductos(response.data);
            })
            .catch(error => {
                console.error("Error al cargar inventario", error);
            });
    };

    return (
        <div className="container mt-5">
            <h2 className="text-center mb-4 text-dark fw-bold">📦 Control de Inventario</h2>
            
            <div className="table-responsive">
                <table className="table table-hover table-bordered align-middle shadow-sm">
                    <thead className="table-dark text-center">
                        <tr>
                            <th>ID</th>
                            <th>Imagen</th>
                            <th>Producto</th>
                            <th>Talla</th>
                            <th>Precio Unit.</th>
                            <th>Stock Actual</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productos.map(prod => (
                            <tr key={prod.id}>
                                <td className="text-center">{prod.id}</td>
                                <td className="text-center">
                                    <img src={prod.imagenUrl} alt="zapato" style={{width: '50px', borderRadius: '5px'}} />
                                </td>
                                <td>{prod.nombre}</td>
                                <td className="text-center">{prod.talla}</td>
                                <td className="text-center">S/ {prod.precio.toFixed(2)}</td>
                                
                                {/* Lógica Visual para el Stock */}
                                <td className="text-center fw-bold" style={{fontSize: '1.1rem'}}>
                                    {prod.stock <= 5 ? (
                                        <span className="text-danger">
                                            {prod.stock} (Bajo)
                                        </span>
                                    ) : (
                                        <span className="text-success">
                                            {prod.stock} Unid.
                                        </span>
                                    )}
                                </td>

                                <td className="text-center">
                                    {prod.stock > 0 ? (
                                        <span className="badge bg-success">Disponible</span>
                                    ) : (
                                        <span className="badge bg-danger">Agotado</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminInventario;