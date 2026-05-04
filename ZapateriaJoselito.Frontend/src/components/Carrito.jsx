import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // Importación correcta para la tabla

function Carrito({ carrito, eliminarDelCarrito, vaciarCarrito }) {
    const navigate = useNavigate();
    const lineTotal = (item) => item.precio * (item.cantidad || 1);
    const total = carrito.reduce((sum, item) => sum + lineTotal(item), 0);
    const [metodosPago, setMetodosPago] = useState([
        { id: 1, nombre: 'Yape' },
        { id: 2, nombre: 'Plin' },
        { id: 3, nombre: 'Transferencia Bancaria' },
        { id: 4, nombre: 'Efectivo' },
        { id: 5, nombre: 'Tarjeta de Débito' },
        { id: 6, nombre: 'Tarjeta de Crédito' }
    ]);

    useEffect(() => {
        axios.get('http://localhost:5206/api/MetodosPago')
            .then((res) => {
                if (Array.isArray(res.data) && res.data.length > 0) {
                    setMetodosPago(res.data);
                }
            })
            .catch(() => {
                // Si no existe endpoint, mantenemos fallback local con IDs de la BD.
            });
    }, []);

    // --- FUNCIÓN GENERADORA DE PDF ---
    const generarBoleta = (clienteNombre, direccion, metodoPago, itemsCompra, totalVenta) => {
        const doc = new jsPDF();

        // 1. Encabezado
        doc.setFontSize(22);
        doc.setTextColor(40);
        doc.text("ZAPATERÍA JOSELITO", 105, 20, null, null, "center");
        
        doc.setFontSize(10);
        doc.text("RUC: 20601234567 | Jr. 28 de Julio N° 123, Ayacucho", 105, 26, null, null, "center");
        doc.text("Cel: 966-123-456 | Email: ventas@joselito.com", 105, 31, null, null, "center");
        
        doc.line(15, 35, 195, 35);

        // 2. Datos del Cliente y Envío
        doc.setFontSize(12);
        doc.text(`Cliente: ${clienteNombre}`, 15, 45);
        doc.text(`Dirección de Entrega: ${direccion}`, 15, 51); // <--- NUEVO CAMPO EN PDF
        doc.text(`Fecha: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 15, 57);
        doc.text(`Método de Pago: ${metodoPago}`, 15, 63);

        // 3. Tabla de Productos
        const columnas = ["Cant.", "Producto", "Talla", "Precio Unit.", "Subtotal"];
        const filas = itemsCompra.map(item => {
            const cant = item.cantidad || 1;
            const sub = cant * item.precio;
            return [
                cant,
                item.nombre,
                item.talla,
                `S/ ${item.precio.toFixed(2)}`,
                `S/ ${sub.toFixed(2)}`
            ];
        });

        autoTable(doc, {
            startY: 70,
            head: [columnas],
            body: filas,
            theme: 'grid',
            headStyles: { fillColor: [33, 37, 41] },
        });

        // 4. Totales
        const finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 10 : 120;
        
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(`TOTAL A PAGAR: S/ ${totalVenta.toFixed(2)}`, 195, finalY, null, null, "right");

        // 5. Pie
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("¡Gracias por su preferencia!", 105, finalY + 20, null, null, "center");
        doc.text("Su pedido será enviado a la dirección indicada.", 105, finalY + 25, null, null, "center");

        doc.save(`Boleta_Joselito_${Date.now()}.pdf`);
    };

    const procesarPago = async () => {
        if (carrito.length === 0) return;

        // PASO A: Pedir datos (Incluyendo Dirección)
        const { value: formValues } = await Swal.fire({
            title: 'Datos de Envío',
            html:
                '<div class="text-start">' +
                    '<label class="form-label small fw-bold">Nombre Completo</label>' +
                    '<input id="swal-input1" class="form-control mb-2" placeholder="Ej. Juan Pérez">' +
                    
                    '<label class="form-label small fw-bold">Dirección de Entrega</label>' +
                    '<input id="swal-direccion" class="form-control mb-2" placeholder="Calle, N°, Referencia">' +
                    
                    '<label class="form-label small fw-bold">Método de Pago</label>' +
                    '<select id="swal-input2" class="form-select">' +
                        metodosPago.map(mp => `<option value="${mp.id}">${mp.nombre}</option>`).join('') +
                    '</select>' +
                '</div>',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Continuar al Pago',
            preConfirm: () => {
                const nombre = document.getElementById('swal-input1').value;
                const direccion = document.getElementById('swal-direccion').value;
                const metodoId = Number(document.getElementById('swal-input2').value);
                const metodoNombre = metodosPago.find(mp => mp.id === metodoId)?.nombre || 'Efectivo';

                if (!nombre || !direccion) {
                    Swal.showValidationMessage('Por favor ingresa tu nombre y dirección');
                }

                return { cliente: nombre, direccion: direccion, metodoId, metodoNombre };
            }
        });

        if (!formValues) return;

        // PASO B: Simulación QR (Si aplica)
        if (formValues.metodoNombre !== 'Efectivo') {
            const isYape = formValues.metodoNombre === 'Yape';
            const imgQR = isYape 
                ? 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Yape_text_app_icon.png/640px-Yape_text_app_icon.png' 
                : 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Plin_logo.png/600px-Plin_logo.png';

            const { value: codigo } = await Swal.fire({
                title: `Pagar con ${formValues.metodoNombre}`,
                html: `
                    <p>Escanea y paga <strong>S/ ${total.toFixed(2)}</strong></p>
                    <img src="${imgQR}" style="width: 100px; margin: 10px auto; display: block; border-radius: 10px;">
                    <input id="operacion" class="form-control mt-3" placeholder="Ingresa N° de Operación">
                `,
                confirmButtonText: 'Confirmar Pago',
                preConfirm: () => {
                    const op = document.getElementById('operacion').value;
                    if(!op) Swal.showValidationMessage('Ingresa el código de operación');
                    return op;
                }
            });
            
            if (!codigo) return; 
        }

        // PASO C: Enviar al Backend
        const sesion = JSON.parse(localStorage.getItem('usuarioSesion') || 'null');
        if (!sesion?.id) {
            Swal.fire('Inicia sesión', 'Debes iniciar sesión para registrar la venta.', 'warning');
            return;
        }

        const ventaData = {
            idUsuarios: sesion.id,
            idMetodosPago: formValues.metodoId,
            direccionEnvio: formValues.direccion,
            estadoPedido: 'Pendiente',
            items: carrito.map(prod => ({
                productoId: prod.id,
                cantidad: prod.cantidad || 1,
                precioUnitario: prod.precio
            }))
        };

        Swal.fire({ title: 'Procesando Pedido...', didOpen: () => Swal.showLoading() });

        try {
            await axios.post('http://localhost:5206/api/Ventas', ventaData);
            
            // Generar PDF
            generarBoleta(formValues.cliente, formValues.direccion, formValues.metodoNombre, carrito, total);

            await Swal.fire({
                icon: 'success',
                title: '¡Pedido Confirmado!',
                text: 'Se ha descargado tu boleta. Pronto enviaremos tu pedido.',
                confirmButtonColor: '#198754'
            });

            if(vaciarCarrito) vaciarCarrito(); 
            navigate('/'); 

        } catch (error) {
            console.error("Error detallado:", error);
            let mensajeError = 'No se pudo conectar con el servidor.';
            
            if (error.response) {
                mensajeError = typeof error.response.data === 'string' 
                    ? error.response.data 
                    : (error.response.data.mensaje || JSON.stringify(error.response.data));
            } else if (error.request) {
                mensajeError = 'El servidor no responde. Verifica el puerto 5206.';
            }

            Swal.fire({
                icon: 'error',
                title: 'Error en la compra',
                text: mensajeError
            });
        }
    };

    return (
        <div className="container mt-5 mb-5">
            <h2 className="text-center mb-4 fw-bold text-uppercase">Tu Carrito de Compras</h2>
            
            {carrito.length === 0 ? (
                <div className="text-center py-5">
                    <h3>🛒 Tu carrito está vacío</h3>
                    <Link to="/" className="btn btn-dark mt-3">Ir al Catálogo</Link>
                </div>
            ) : (
                <div className="row">
                    <div className="col-lg-8">
                        <ul className="list-group shadow-sm mb-4">
                            {carrito.map((item, index) => (
                                <li key={index} className="list-group-item d-flex justify-content-between align-items-center p-3">
                                    <div className="d-flex align-items-center">
                                        <img src={item.imagenUrl} alt={item.nombre} style={{width: '60px', height: '60px', objectFit: 'cover', borderRadius: '5px', marginRight: '15px'}} />
                                        <div>
                                            <h6 className="mb-0 fw-bold">{item.nombre}</h6>
                                            <small className="text-muted">
                                                Talla: {item.talla || '—'} · Color: {item.color || '—'} · Cant.:{' '}
                                                {item.cantidad || 1}
                                            </small>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center">
                                        <span className="fw-bold me-3 text-end">
                                            S/ {lineTotal(item).toFixed(2)}
                                            <span className="d-block small text-muted fw-normal">
                                                S/ {item.precio.toFixed(2)} c/u
                                            </span>
                                        </span>
                                        <button className="btn btn-outline-danger btn-sm" onClick={() => eliminarDelCarrito(index)}>X</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="col-lg-4">
                        <div className="card shadow-sm bg-light border-0">
                            <div className="card-body p-4">
                                <h5 className="card-title fw-bold mb-4">Resumen del Pedido</h5>
                                <div className="d-flex justify-content-between mb-2">
                                    <span>Subtotal:</span>
                                    <span>S/ {total.toFixed(2)}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-2 text-success">
                                    <span>Envío:</span>
                                    <span>Gratis</span>
                                </div>
                                <hr />
                                <div className="d-flex justify-content-between mb-4">
                                    <span className="h4 fw-bold">Total:</span>
                                    <span className="h4 fw-bold text-primary">S/ {total.toFixed(2)}</span>
                                </div>
                                <button className="btn btn-success w-100 py-3 fw-bold" onClick={procesarPago}>
                                    CONTINUAR COMPRA
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Carrito;