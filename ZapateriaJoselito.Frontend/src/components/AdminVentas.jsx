import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

// Registrar componentes de gráficos
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

function AdminVentas() {
    const [ventas, setVentas] = useState([]);
    
    // Estados para los datos de los gráficos
    const [chartDataBarras, setChartDataBarras] = useState(null);
    const [chartDataPastel, setChartDataPastel] = useState(null);

    useEffect(() => {
        axios.get('http://localhost:5206/api/Ventas')
            .then(response => {
                setVentas(response.data);
                prepararGraficos(response.data);
            })
            .catch(error => console.error("Error al cargar ventas", error));
    }, []);

    // --- LÓGICA PARA PROCESAR DATOS Y CREAR GRÁFICOS ---
    const prepararGraficos = (datosVentas) => {
        if (datosVentas.length === 0) return;

        // 1. PREPARAR GRÁFICO DE BARRAS (Ventas por Fecha)
        // Agrupar ventas por fecha (DD/MM/YYYY)
        const ventasPorFecha = {};
        datosVentas.forEach(v => {
            const fecha = new Date(v.fecha).toLocaleDateString();
            ventasPorFecha[fecha] = (ventasPorFecha[fecha] || 0) + v.montoTotal;
        });

        setChartDataBarras({
            labels: Object.keys(ventasPorFecha), // Las fechas
            datasets: [
                {
                    label: 'Ingresos por Día (S/)',
                    data: Object.values(ventasPorFecha), // Los montos
                    backgroundColor: 'rgba(53, 162, 235, 0.5)',
                    borderColor: 'rgb(53, 162, 235)',
                    borderWidth: 1,
                },
            ],
        });

        // 2. PREPARAR GRÁFICO DE PASTEL (Top Productos)
        const conteoProductos = {};
        datosVentas.forEach(v => {
            v.detalles.forEach(d => {
                const nombreProd = d.producto ? d.producto.nombre : 'Desconocido';
                conteoProductos[nombreProd] = (conteoProductos[nombreProd] || 0) + (d.cantidad || 0);
            });
        });

        setChartDataPastel({
            labels: Object.keys(conteoProductos),
            datasets: [
                {
                    label: 'Unidades Vendidas',
                    data: Object.values(conteoProductos),
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.6)',
                        'rgba(54, 162, 235, 0.6)',
                        'rgba(255, 206, 86, 0.6)',
                        'rgba(75, 192, 192, 0.6)',
                        'rgba(153, 102, 255, 0.6)',
                    ],
                    borderWidth: 1,
                },
            ],
        });
    };

    // --- EXPORTAR A EXCEL (CSV) ---
    const exportarExcel = () => {
        if (ventas.length === 0) { alert("Sin datos"); return; }
        
        let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; 
        csvContent += "ID Venta;Fecha;Cliente;Metodo Pago;Detalle;Total (S/)\n"; 

        ventas.forEach(venta => {
            const fecha = new Date(venta.fecha).toLocaleString();
            const cliente = venta.usuario?.nombre || `Usuario #${venta.idUsuarios}`;
            const metodo = venta.metodoPago?.nombre || `Metodo #${venta.idMetodosPago}`;
            const productos = venta.detalles.map(d => d.producto?.nombre || 'Borrado').join(" | ");
            const fila = `${venta.id};${fecha};"${cliente}";"${metodo}";"${productos}";${venta.montoTotal.toFixed(2).replace('.', ',')}`;
            csvContent += fila + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Reporte_Gerencial_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="container mt-5 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="text-primary fw-bold mb-0">📊 Reporte Gerencial de Ventas</h2>
                    <p className="text-muted">Análisis visual para toma de decisiones</p>
                </div>
                <button className="btn btn-success shadow-sm" onClick={exportarExcel}>
                    📥 Descargar Data (Excel)
                </button>
            </div>
            
            {ventas.length === 0 ? (
                <div className="alert alert-info text-center">Registra ventas para ver los gráficos.</div>
            ) : (
                <>
                    {/* SECCIÓN DE GRÁFICOS */}
                    <div className="row mb-5">
                        <div className="col-md-8 mb-4">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-header bg-white fw-bold">Tendencia de Ventas (Diaria)</div>
                                <div className="card-body">
                                    {chartDataBarras && <Bar options={{ responsive: true }} data={chartDataBarras} />}
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-header bg-white fw-bold">Productos Más Vendidos</div>
                                <div className="card-body d-flex justify-content-center">
                                    <div style={{ width: '100%', maxWidth: '300px' }}>
                                        {chartDataPastel && <Pie data={chartDataPastel} />}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* TABLA DE DETALLE */}
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-dark text-white fw-bold">
                            📋 Detalle Transaccional
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table table-striped table-hover mb-0 align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>ID</th>
                                            <th>Fecha</th>
                                            <th>Cliente</th>
                                            <th>Productos</th>
                                            <th className="text-end">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ventas.map(venta => (
                                            <tr key={venta.id}>
                                                <td className="fw-bold">#{venta.id}</td>
                                                <td>{new Date(venta.fecha).toLocaleDateString()} <small className="text-muted">{new Date(venta.fecha).toLocaleTimeString()}</small></td>
                                                <td>{venta.usuario?.nombre || `Usuario #${venta.idUsuarios}`}</td>
                                                <td className="small text-muted">
                                                    {venta.detalles.map(d => `${d.producto?.nombre || 'Producto'} x${d.cantidad}`).join(", ")}
                                                </td>
                                                <td className="fw-bold text-end text-success">S/ {venta.montoTotal.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default AdminVentas;