import { useEffect, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

function AdminProductos() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([
        { id: 1, nombre: 'Calzado Deportivo' },
        { id: 2, nombre: 'Calzado Casual' },
        { id: 3, nombre: 'Calzado Formal' }
    ]);
    const [modoEdicion, setModoEdicion] = useState(false);
    
    // Estado del formulario con los NUEVOS CAMPOS para el filtrado
    const [form, setForm] = useState({
        id: 0, 
        idCategorias: 1,
        nombre: '', 
        descripcion: '', 
        precio: '', 
        stock: '', 
        talla: '', 
        imagenUrl: '', 
        activo: true,
        // Campos nuevos
        marca: '',
        color: '',
        material: '',
        genero: 'Unisex' // Valor por defecto
    });

    // Asegúrate de que este puerto sea el correcto
    const API_URL = 'http://localhost:5206/api/Productos';

    useEffect(() => {
        cargarProductos();
        cargarCategorias();
    }, []);

    const cargarProductos = async () => {
        try {
            const res = await axios.get(API_URL);
            setProductos(res.data);
        } catch (error) {
            console.error("Error cargando productos:", error);
        }
    };

    const cargarCategorias = async () => {
        try {
            const res = await axios.get('http://localhost:5206/api/Categorias');
            if (Array.isArray(res.data) && res.data.length > 0) {
                setCategorias(res.data);
            }
        } catch (error) {
            // fallback al arreglo local
        }
    };

    const handleChange = (e) => {
        const value = e.target.name === 'idCategorias' ? Number(e.target.value) : e.target.value;
        setForm({ ...form, [e.target.name]: value });
    };

    const guardarProducto = async (e) => {
        e.preventDefault();
        try {
            if (modoEdicion) {
                await axios.put(`${API_URL}/${form.id}`, form);
                Swal.fire('Actualizado', 'Producto modificado correctamente', 'success');
            } else {
                // Remover ID para crear nuevo
                const { id, ...nuevoProd } = form;
                await axios.post(API_URL, nuevoProd);
                Swal.fire('Creado', 'Producto registrado correctamente', 'success');
            }
            cargarProductos();
            limpiarForm();
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo guardar el producto. Verifica que el backend esté corriendo.', 'error');
        }
    };

    const editar = (prod) => {
        // Aseguramos que los campos nuevos tengan valor aunque vengan nulos de la BD antigua
        setForm({
            ...prod,
            idCategorias: prod.idCategorias || 1,
            marca: prod.marca || '',
            color: prod.color || '',
            material: prod.material || '',
            genero: prod.genero || 'Unisex'
        });
        setModoEdicion(true);
    };

    const eliminar = async (id) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esto",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar'
        });

        if (result.isConfirmed) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                Swal.fire('Eliminado', 'El producto ha sido borrado.', 'success');
                cargarProductos();
            } catch (error) {
                Swal.fire('Error', 'No se pudo eliminar', 'error');
            }
        }
    };

    const limpiarForm = () => {
        setForm({ 
            id: 0, idCategorias: 1, nombre: '', descripcion: '', precio: '', stock: '', talla: '', imagenUrl: '', activo: true,
            marca: '', color: '', material: '', genero: 'Unisex'
        });
        setModoEdicion(false);
    };

    return (
        <div className="container mt-4 mb-5">
            <h2 className="text-center mb-4 fw-bold">👟 Gestión de Inventario</h2>

            <div className="row">
                {/* --- FORMULARIO --- */}
                <div className="col-md-4 mb-4">
                    <div className="card shadow-sm border-0 bg-light">
                        <div className="card-header bg-dark text-white fw-bold">
                            {modoEdicion ? 'Editar Producto' : 'Nuevo Producto'}
                        </div>
                        <div className="card-body">
                            <form onSubmit={guardarProducto}>
                                {/* Campos Básicos */}
                                <div className="mb-2">
                                    <label className="form-label small fw-bold">Nombre</label>
                                    <input name="nombre" className="form-control form-control-sm" value={form.nombre} onChange={handleChange} required />
                                </div>
                                <div className="mb-2">
                                    <label className="form-label small fw-bold">Categoría</label>
                                    <select name="idCategorias" className="form-select form-select-sm" value={form.idCategorias} onChange={handleChange} required>
                                        {categorias.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="row mb-2">
                                    <div className="col-6">
                                        <label className="form-label small fw-bold">Precio (S/)</label>
                                        <input type="number" name="precio" className="form-control form-control-sm" value={form.precio} onChange={handleChange} required />
                                    </div>
                                    <div className="col-6">
                                        <label className="form-label small fw-bold">Stock</label>
                                        <input type="number" name="stock" className="form-control form-control-sm" value={form.stock} onChange={handleChange} required />
                                    </div>
                                </div>

                                {/* --- NUEVOS CAMPOS PARA FILTROS --- */}
                                <div className="row mb-2">
                                    <div className="col-6">
                                        <label className="form-label small fw-bold text-primary">Género</label>
                                        <select name="genero" className="form-select form-select-sm" value={form.genero} onChange={handleChange}>
                                            <option value="Unisex">Unisex</option>
                                            <option value="Hombre">Hombre</option>
                                            <option value="Mujer">Mujer</option>
                                            <option value="Niño">Niño</option>
                                        </select>
                                    </div>
                                    <div className="col-6">
                                        <label className="form-label small fw-bold text-primary">Marca</label>
                                        <input name="marca" className="form-control form-control-sm" placeholder="Ej. Nike" value={form.marca} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="row mb-2">
                                    <div className="col-6">
                                        <label className="form-label small fw-bold text-primary">Color</label>
                                        <input name="color" className="form-control form-control-sm" placeholder="Ej. Negro" value={form.color} onChange={handleChange} />
                                    </div>
                                    <div className="col-6">
                                        <label className="form-label small fw-bold text-primary">Material</label>
                                        <input name="material" className="form-control form-control-sm" placeholder="Ej. Cuero" value={form.material} onChange={handleChange} />
                                    </div>
                                </div>
                                {/* ---------------------------------- */}

                                <div className="mb-2">
                                    <label className="form-label small fw-bold">Talla</label>
                                    <input name="talla" className="form-control form-control-sm" placeholder="Ej. 38, 40-42" value={form.talla} onChange={handleChange} required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label small fw-bold">Imagen URL</label>
                                    <input name="imagenUrl" className="form-control form-control-sm" value={form.imagenUrl} onChange={handleChange} />
                                </div>
                                
                                <div className="d-grid gap-2">
                                    <button type="submit" className={`btn ${modoEdicion ? 'btn-warning' : 'btn-primary'}`}>
                                        {modoEdicion ? 'Actualizar Producto' : 'Guardar Producto'}
                                    </button>
                                    {modoEdicion && (
                                        <button type="button" className="btn btn-secondary btn-sm" onClick={limpiarForm}>Cancelar</button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* --- TABLA DE PRODUCTOS --- */}
                <div className="col-md-8">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-0">
                            <div className="table-responsive" style={{ maxHeight: '600px' }}>
                                <table className="table table-hover mb-0 align-middle small">
                                    <thead className="table-secondary sticky-top">
                                        <tr>
                                            <th>Imagen</th>
                                            <th>Producto</th>
                                            <th>Detalles (Filtros)</th>
                                            <th>Precio</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productos.map(p => (
                                            <tr key={p.id}>
                                                <td>
                                                    <img src={p.imagenUrl} alt="zap" style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px'}} />
                                                </td>
                                                <td>
                                                    <span className="fw-bold d-block text-truncate" style={{maxWidth: '150px'}}>{p.nombre}</span>
                                                    <span className={`badge ${p.stock < 5 ? 'bg-danger' : 'bg-success'}`}>Stock: {p.stock}</span>
                                                </td>
                                                <td>
                                                    {/* Mostrar los nuevos campos */}
                                                    <div className="d-flex flex-wrap gap-1">
                                                        <span className="badge bg-light text-dark border">{p.marca || '-'}</span>
                                                        <span className="badge bg-light text-dark border">{p.genero || '-'}</span>
                                                        <span className="badge bg-light text-dark border">{p.color || '-'}</span>
                                                    </div>
                                                </td>
                                                <td className="fw-bold text-primary">S/ {p.precio.toFixed(2)}</td>
                                                <td>
                                                    <button className="btn btn-sm btn-outline-warning me-1 p-1" onClick={() => editar(p)} title="Editar">
                                                        ✏️
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-danger p-1" onClick={() => eliminar(p.id)} title="Eliminar">
                                                        🗑️
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminProductos;