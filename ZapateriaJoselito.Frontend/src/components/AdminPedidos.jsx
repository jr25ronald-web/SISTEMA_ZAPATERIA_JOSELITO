import { useEffect, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

function AdminPedidos() {
    const [ventas, setVentas] = useState([]);
    const [filtroEstado, setFiltroEstado] = useState('Todos');

    const API_URL = 'http://localhost:5206/api/Ventas';

    useEffect(() => { cargarPedidos(); }, []);

    const cargarPedidos = async () => {
        try {
            const res = await axios.get(API_URL);
            setVentas(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const cambiarEstado = async (id, nuevoEstado) => {
        try {
            await axios.put(`${API_URL}/${id}/estado`, { nuevoEstado });
            Swal.fire('Actualizado', `Pedido marcado como ${nuevoEstado}`, 'success');
            cargarPedidos();
        } catch (error) {
            Swal.fire('Error', 'No se pudo actualizar', 'error');
        }
    };

    const verDetalle = (venta) => {
        const cliente = venta.usuario?.nombre || `Usuario #${venta.idUsuarios}`;
        const metodo = venta.metodoPago?.nombre || `Metodo #${venta.idMetodosPago}`;
        const productosHtml = venta.detalles.map(d => `<li>${d.producto?.nombre || 'Producto'} x${d.cantidad}</li>`).join('');
        Swal.fire({
            title: `Pedido #${venta.id}`,
            html: `
                <div class="text-start">
                    <p><strong>Cliente:</strong> ${cliente}</p>
                    <p><strong>Método de pago:</strong> ${metodo}</p>
                    <p><strong>Dirección:</strong> ${venta.direccionEnvio}</p>
                    <p><strong>Estado:</strong> <span class="badge bg-info">${venta.estadoPedido}</span></p>
                    <hr/>
                    <strong>Productos:</strong>
                    <ul>${productosHtml}</ul>
                </div>
            `
        });
    };

    // Función para reporte de entregas (Excel CSV)
    const descargarReporteEntregas = () => {
        const entregados = ventas.filter(v => v.estadoPedido === 'Entregado');
        if (entregados.length === 0) { Swal.fire('Aviso', 'No hay pedidos entregados para reportar', 'info'); return; }

        let csv = "ID;Fecha;Cliente;MetodoPago;Direccion;Total\n";
        entregados.forEach(v => {
            const cliente = v.usuario?.nombre || `Usuario #${v.idUsuarios}`;
            const metodo = v.metodoPago?.nombre || `Metodo #${v.idMetodosPago}`;
            csv += `${v.id};${new Date(v.fecha).toLocaleDateString()};${cliente};${metodo};"${v.direccionEnvio}";${v.montoTotal}\n`;
        });

        const link = document.createElement("a");
        link.href = "data:text/csv;charset=utf-8,\uFEFF" + encodeURI(csv);
        link.download = "Reporte_Entregas_Joselito.csv";
        link.click();
    };

    // Filtro visual
    const ventasFiltradas = filtroEstado === 'Todos' 
        ? ventas 
        : ventas.filter(v => v.estadoPedido === filtroEstado);

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">🚚 Gestión de Envíos</h2>
                <button className="btn btn-success" onClick={descargarReporteEntregas}>📥 Reporte Entregas</button>
            </div>

            {/* Filtros */}
            <div className="btn-group mb-3">
                <button className={`btn ${filtroEstado === 'Todos' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => setFiltroEstado('Todos')}>Todos</button>
                <button className={`btn ${filtroEstado === 'Pendiente' ? 'btn-warning' : 'btn-outline-warning'}`} onClick={() => setFiltroEstado('Pendiente')}>Pendientes</button>
                <button className={`btn ${filtroEstado === 'Enviado' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFiltroEstado('Enviado')}>Enviados</button>
                <button className={`btn ${filtroEstado === 'Entregado' ? 'btn-success' : 'btn-outline-success'}`} onClick={() => setFiltroEstado('Entregado')}>Entregados</button>
            </div>

            <div className="card shadow border-0">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-secondary">
                            <tr>
                                <th>ID</th>
                                <th>Fecha</th>
                                <th>Cliente / Dirección</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ventasFiltradas.map(v => (
                                <tr key={v.id}>
                                    <td className="fw-bold">#{v.id}</td>
                                    <td>{new Date(v.fecha).toLocaleDateString()}</td>
                                    <td>
                                        <div className="fw-bold">{v.usuario?.nombre || `Usuario #${v.idUsuarios}`}</div>
                                        <small className="text-muted"><i className="bi bi-geo-alt"></i> {v.direccionEnvio}</small>
                                    </td>
                                    <td>
                                        <span className={`badge ${
                                            v.estadoPedido === 'Pendiente' ? 'bg-warning text-dark' : 
                                            v.estadoPedido === 'Enviado' ? 'bg-primary' : 'bg-success'
                                        }`}>
                                            {v.estadoPedido}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn btn-sm btn-light border me-1" onClick={() => verDetalle(v)} title="Ver Detalle">👁️</button>
                                        
                                        {/* Botones de flujo logístico */}
                                        {v.estadoPedido === 'Pendiente' && (
                                            <button className="btn btn-sm btn-primary" onClick={() => cambiarEstado(v.id, 'Enviado')}>Marca Enviado ✈️</button>
                                        )}
                                        {v.estadoPedido === 'Enviado' && (
                                            <button className="btn btn-sm btn-success" onClick={() => cambiarEstado(v.id, 'Entregado')}>Confirmar Entrega ✅</button>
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

export default AdminPedidos;