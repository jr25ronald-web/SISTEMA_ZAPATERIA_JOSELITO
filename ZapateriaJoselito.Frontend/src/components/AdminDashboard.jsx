import { useEffect, useState } from 'react';
import axios from 'axios';

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalVentas: 0,
        gananciaTotal: 0,
        totalPedidos: 0,
        productosBajoStock: 0
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            // 1. Obtener todas las ventas
            const resVentas = await axios.get('http://localhost:5206/api/Ventas');
            const ventas = resVentas.data;

            // 2. Obtener productos para revisar stock
            const resProd = await axios.get('http://localhost:5206/api/Productos');
            const productos = resProd.data;

            // 3. Calcular Estadísticas
            const ganancia = ventas.reduce((sum, v) => sum + v.montoTotal, 0);
            const bajoStock = productos.filter(p => p.stock < 5).length;

            setStats({
                totalVentas: ventas.length,
                gananciaTotal: ganancia,
                productosBajoStock: bajoStock,
                totalProductos: productos.length
            });

        } catch (error) {
            console.error("Error cargando dashboard", error);
        }
    };

    return (
        <div className="container mt-5">
            <h2 className="mb-4 fw-bold text-dark">📊 Panel de Control Gerencial</h2>
            <p className="text-muted">Resumen en tiempo real del estado de la Zapatería Joselito.</p>

            {/* TARJETAS DE RESUMEN (KPIs) */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-white bg-primary shadow border-0 h-100">
                        <div className="card-body text-center">
                            <h1 className="display-4 fw-bold">{stats.totalVentas}</h1>
                            <h5 className="card-title">Ventas Realizadas</h5>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-success shadow border-0 h-100">
                        <div className="card-body text-center">
                            <h1 className="display-4 fw-bold">S/ {stats.gananciaTotal.toFixed(2)}</h1>
                            <h5 className="card-title">Ingresos Totales</h5>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-dark bg-warning shadow border-0 h-100">
                        <div className="card-body text-center">
                            <h1 className="display-4 fw-bold">{stats.productosBajoStock}</h1>
                            <h5 className="card-title">Alertas de Stock</h5>
                            <small>Productos con menos de 5 unid.</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-info shadow border-0 h-100">
                        <div className="card-body text-center">
                            <h1 className="display-4 fw-bold">{stats.totalProductos}</h1>
                            <h5 className="card-title">Productos Activos</h5>
                        </div>
                    </div>
                </div>
            </div>

            {/* ACCESOS RÁPIDOS */}
            <h4 className="mt-5 mb-3">Accesos Rápidos</h4>
            <div className="row g-3">
                <div className="col-md-4">
                    <a href="/admin/productos" className="btn btn-outline-dark w-100 py-4">
                        <span style={{fontSize: '2rem'}}>👟</span><br/>
                        Gestionar Productos
                    </a>
                </div>
                <div className="col-md-4">
                    <a href="/admin/ventas" className="btn btn-outline-dark w-100 py-4">
                        <span style={{fontSize: '2rem'}}>📋</span><br/>
                        Ver Detalle de Ventas
                    </a>
                </div>
                <div className="col-md-4">
                    <a href="/admin/inventario" className="btn btn-outline-dark w-100 py-4">
                        <span style={{fontSize: '2rem'}}>📦</span><br/>
                        Auditoría de Inventario
                    </a>
                </div>
                <div className="col-md-4">
                    <a href="/admin/pedidos" className="btn btn-outline-dark w-100 py-4">
                        <span style={{fontSize: '2rem'}}>🚚</span><br/>
                        Gestión de envíos
                    </a>
                </div>
                <div className="col-md-4">
                    <a href="/admin/usuarios" className="btn btn-outline-dark w-100 py-4">
                        <span style={{fontSize: '2rem'}}>👤</span><br/>
                        Usuarios y roles
                    </a>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;