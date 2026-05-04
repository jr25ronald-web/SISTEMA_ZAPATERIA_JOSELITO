import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function claveGrupoProducto(p) {
    const n = (p.nombre || '').trim().toLowerCase();
    const m = (p.marca || '').trim().toLowerCase();
    return `${n}::${m}`;
}

function agruparEnFamilias(lista) {
    const map = new Map();
    for (const p of lista) {
        if (p.activo === false) continue;
        const k = claveGrupoProducto(p);
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(p);
    }
    return Array.from(map.entries()).map(([key, variantes]) => {
        const precios = variantes.map((v) => v.precio);
        const conStock = variantes.filter((v) => v.stock > 0);
        const portada = conStock[0] || variantes[0];
        return {
            key,
            variantes,
            nombre: variantes[0].nombre,
            marca: variantes[0].marca,
            descripcion: variantes[0].descripcion,
            genero: variantes[0].genero,
            imagenUrl: portada?.imagenUrl,
            precioMin: Math.min(...precios),
            precioMax: Math.max(...precios),
            hayStock: variantes.some((v) => v.stock > 0)
        };
    });
}

function ordenarTallas(tallas) {
    return [...new Set(tallas)].sort((a, b) => {
        const na = parseFloat(String(a).replace(',', '.'));
        const nb = parseFloat(String(b).replace(',', '.'));
        if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
        return String(a).localeCompare(String(b), 'es');
    });
}

function Catalogo({ agregarCarrito, usuario }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [busqueda, setBusqueda] = useState('');
    const [filtros, setFiltros] = useState({
        genero: 'Todos',
        marca: 'Todas',
        color: 'Todos',
        orden: 'defecto'
    });
    const [opciones, setOpciones] = useState({ marcas: [], colores: [] });

    const [indiceActual, setIndiceActual] = useState(0);

    const [detalleGrupo, setDetalleGrupo] = useState(null);
    const [tallaSel, setTallaSel] = useState('');
    const [colorSel, setColorSel] = useState('');
    const [cantidad, setCantidad] = useState(1);

    const slides = [
        { id: 1, img: 'https://images.unsplash.com/photo-1556774687-0e2fdd0116c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1332&q=80', titulo: 'Zapatería Joselito', desc: 'Calidad y estilo a tus pies desde Ayacucho.' },
        { id: 2, img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=1332&q=80', titulo: 'Nueva Colección 2025', desc: 'Descubre los modelos exclusivos de temporada.' },
        { id: 3, img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1332&q=80', titulo: 'Ofertas Escolares', desc: 'Los mejores precios para el regreso a clases.' }
    ];

    useEffect(() => {
        const intervalo = setInterval(() => {
            setIndiceActual((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
        }, 5000);
        return () => clearInterval(intervalo);
    }, [slides.length]);

    const siguienteImagen = () => setIndiceActual((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    const anteriorImagen = () => setIndiceActual((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

    useEffect(() => {
        axios
            .get('http://localhost:5206/api/Productos')
            .then((response) => {
                const data = response.data;
                setProductos(data);
                const marcasUnicas = [...new Set(data.map((p) => p.marca).filter(Boolean))];
                const coloresUnicos = [...new Set(data.map((p) => p.color).filter(Boolean))];
                setOpciones({ marcas: marcasUnicas, colores: coloresUnicos });
                setTimeout(() => setCargando(false), 500);
            })
            .catch((error) => {
                console.error('Error:', error);
                setCargando(false);
            });
    }, []);

    const productosFiltrados = productos
        .filter((p) => {
            if (busqueda && !p.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
            if (filtros.genero !== 'Todos' && p.genero !== filtros.genero) return false;
            if (filtros.marca !== 'Todas' && p.marca !== filtros.marca) return false;
            if (filtros.color !== 'Todos' && p.color !== filtros.color) return false;
            return true;
        })
        .sort((a, b) => {
            if (filtros.orden === 'barato') return a.precio - b.precio;
            if (filtros.orden === 'caro') return b.precio - a.precio;
            return 0;
        });

    const gruposCatalogo = useMemo(() => agruparEnFamilias(productosFiltrados), [productosFiltrados]);

    const handleFiltroChange = (e) => {
        setFiltros({ ...filtros, [e.target.name]: e.target.value });
    };

    const abrirDetalle = (grupo) => {
        setDetalleGrupo(grupo);
    };

    const cerrarDetalle = () => {
        setDetalleGrupo(null);
        setTallaSel('');
        setColorSel('');
        setCantidad(1);
    };

    useEffect(() => {
        if (!detalleGrupo) return;
        const { variantes } = detalleGrupo;
        const conStock = variantes.filter((v) => v.stock > 0);
        const pool = conStock.length ? conStock : variantes;
        const v0 = pool[0];
        if (!v0) return;
        setTallaSel(v0.talla ?? '');
        setColorSel(v0.color ?? '');
        setCantidad(1);
    }, [detalleGrupo]);

    const varianteSeleccionada = useMemo(() => {
        if (!detalleGrupo) return null;
        const t = String(tallaSel ?? '');
        const c = String(colorSel ?? '');
        const exacta = detalleGrupo.variantes.find(
            (v) => String(v.talla ?? '') === t && String(v.color ?? '') === c
        );
        if (exacta) return exacta;
        return detalleGrupo.variantes.find((v) => String(v.talla ?? '') === t) || null;
    }, [detalleGrupo, tallaSel, colorSel]);

    const tallasOpciones = useMemo(() => {
        if (!detalleGrupo) return [];
        return ordenarTallas(detalleGrupo.variantes.map((v) => v.talla ?? ''));
    }, [detalleGrupo]);

    const coloresParaTalla = useMemo(() => {
        if (!detalleGrupo) return [];
        const t = String(tallaSel ?? '');
        const subset = detalleGrupo.variantes.filter((v) => String(v.talla ?? '') === t);
        const cols = [...new Set(subset.map((v) => v.color ?? ''))];
        return cols.sort((a, b) => String(a).localeCompare(String(b), 'es'));
    }, [detalleGrupo, tallaSel]);

    const handleTallaChange = (e) => {
        const t = e.target.value;
        setTallaSel(t);
        if (!detalleGrupo) return;
        const subset = detalleGrupo.variantes.filter((v) => String(v.talla ?? '') === String(t));
        const cols = [...new Set(subset.map((v) => v.color ?? ''))];
        const conStockPrimero =
            cols.find((c) => subset.some((v) => String(v.color ?? '') === String(c) && v.stock > 0)) ?? cols[0];
        setColorSel(conStockPrimero ?? '');
    };

    const maxCantidad = varianteSeleccionada ? varianteSeleccionada.stock : 0;

    useEffect(() => {
        if (!varianteSeleccionada) return;
        const s = varianteSeleccionada.stock;
        if (s <= 0) {
            setCantidad(0);
            return;
        }
        setCantidad((q) => Math.min(Math.max(1, q || 1), s));
    }, [varianteSeleccionada]);

    const handleAnadirAlCarrito = () => {
        if (!varianteSeleccionada || varianteSeleccionada.stock <= 0) return;
        const q = Math.min(Math.max(1, Math.floor(Number(cantidad) || 1)), varianteSeleccionada.stock);
        if (q < 1) return;
        agregarCarrito(varianteSeleccionada, q);
        cerrarDetalle();
    };

    const etiquetaTalla = (t) => (t === '' || t == null ? '—' : String(t));
    const etiquetaColor = (c) => (c === '' || c == null ? 'Único' : String(c));

    return (
        <div>
            <div className="carousel slide mb-5" style={{ position: 'relative', overflow: 'hidden' }}>
                <div className="carousel-inner" style={{ height: '400px' }}>
                    {slides.map((slide, index) => (
                        <div
                            key={slide.id}
                            className={`carousel-item ${index === indiceActual ? 'active' : ''}`}
                            style={{ height: '100%', transition: 'opacity 0.5s ease-in-out' }}
                        >
                            <img
                                src={slide.img}
                                className="d-block w-100"
                                style={{ objectFit: 'cover', height: '100%' }}
                                alt={slide.titulo}
                            />
                            <div className="carousel-caption d-none d-md-block bg-dark bg-opacity-50 rounded p-3">
                                <h2 className="display-4 fw-bold">{slide.titulo}</h2>
                                <p className="lead">{slide.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <button className="carousel-control-prev" type="button" onClick={anteriorImagen} style={{ zIndex: 10 }}>
                    <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                </button>
                <button className="carousel-control-next" type="button" onClick={siguienteImagen} style={{ zIndex: 10 }}>
                    <span className="carousel-control-next-icon" aria-hidden="true"></span>
                </button>
            </div>

            <div className="container mb-5">
                <div className="card p-3 shadow-sm border-0" style={{ marginTop: '-80px', zIndex: 20, position: 'relative' }}>
                    <div className="row g-2 align-items-center">
                        <div className="col-md-12 col-lg-4">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0">🔍</span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 ps-0"
                                    placeholder="Buscar zapato..."
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-6 col-md-3 col-lg-2">
                            <select name="genero" className="form-select form-select-sm" onChange={handleFiltroChange}>
                                <option value="Todos">Género: Todos</option>
                                <option value="Hombre">Hombre</option>
                                <option value="Mujer">Mujer</option>
                                <option value="Niño">Niño</option>
                                <option value="Unisex">Unisex</option>
                            </select>
                        </div>
                        <div className="col-6 col-md-3 col-lg-2">
                            <select name="marca" className="form-select form-select-sm" onChange={handleFiltroChange}>
                                <option value="Todas">Marca: Todas</option>
                                {opciones.marcas.map((m) => (
                                    <option key={m} value={m}>
                                        {m}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-6 col-md-3 col-lg-2">
                            <select name="color" className="form-select form-select-sm" onChange={handleFiltroChange}>
                                <option value="Todos">Color: Todos</option>
                                {opciones.colores.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-6 col-md-3 col-lg-2">
                            <select
                                name="orden"
                                className="form-select form-select-sm border-primary fw-bold text-primary"
                                onChange={handleFiltroChange}
                            >
                                <option value="defecto">Ordenar: Relevancia</option>
                                <option value="barato">Precio: Bajo a Alto</option>
                                <option value="caro">Precio: Alto a Bajo</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                <div className="d-flex justify-content-between align-items-center mb-4 ps-3 border-start border-5 border-primary">
                    <h3 className="mb-0 text-dark">Catálogo Disponible</h3>
                    <span className="text-muted small">Mostrando {gruposCatalogo.length} modelos</span>
                </div>

                {cargando ? (
                    <div className="row">
                        {[1, 2, 3, 4].map((n) => (
                            <div className="col-md-3 mb-4" key={n}>
                                <div className="card h-100 border-0" aria-hidden="true">
                                    <div className="card-img-top bg-secondary bg-opacity-10" style={{ height: '220px' }}></div>
                                    <div className="card-body">
                                        <h5 className="card-title placeholder-glow">
                                            <span className="placeholder col-6 bg-secondary"></span>
                                        </h5>
                                        <p className="card-text placeholder-glow">
                                            <span className="placeholder col-7 bg-secondary"></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : gruposCatalogo.length === 0 ? (
                    <div className="text-center py-5 bg-light rounded">
                        <h3 className="text-muted">No encontramos resultados 😢</h3>
                        <button className="btn btn-outline-dark mt-2" onClick={() => window.location.reload()}>
                            Limpiar Filtros
                        </button>
                    </div>
                ) : (
                    <div className="row">
                        {gruposCatalogo.map((grupo) => {
                            const precioTxt =
                                grupo.precioMin === grupo.precioMax
                                    ? `S/ ${grupo.precioMin.toFixed(2)}`
                                    : `Desde S/ ${grupo.precioMin.toFixed(2)}`;
                            return (
                                <div className="col-md-4 col-lg-3 mb-4" key={grupo.key}>
                                    <div
                                        className="card h-100 shadow-sm border-0 hover-zoom"
                                        role="button"
                                        tabIndex={0}
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => abrirDetalle(grupo)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                abrirDetalle(grupo);
                                            }
                                        }}
                                    >
                                        <div className="position-relative">
                                            <img
                                                src={grupo.imagenUrl || 'https://via.placeholder.com/300'}
                                                className="card-img-top"
                                                alt={grupo.nombre}
                                                style={{ height: '220px', objectFit: 'cover' }}
                                            />
                                            {grupo.marca && (
                                                <span className="position-absolute top-0 start-0 badge bg-dark m-2 opacity-75">
                                                    {grupo.marca}
                                                </span>
                                            )}
                                            {!grupo.hayStock && (
                                                <span className="position-absolute top-0 end-0 badge bg-danger m-2">Agotado</span>
                                            )}
                                        </div>
                                        <div className="card-body d-flex flex-column p-3">
                                            <h6 className="card-title fw-bold text-dark mb-1 text-truncate">{grupo.nombre}</h6>
                                            <small className="text-muted mb-2 d-block">{grupo.genero || 'Unisex'}</small>
                                            <div className="mt-auto d-flex justify-content-between align-items-center">
                                                <div>
                                                    <span className="h5 mb-0 text-primary fw-bold">{precioTxt}</span>
                                                    <div className="small mt-1" style={{ fontSize: '0.75rem' }}>
                                                        {grupo.variantes.length > 1 ? (
                                                            <span className="text-info">{grupo.variantes.length} opciones</span>
                                                        ) : grupo.hayStock ? (
                                                            <span className="text-success">Disponible</span>
                                                        ) : (
                                                            <span className="text-danger fw-bold">AGOTADO</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="badge bg-dark">Elegir talla / color</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {detalleGrupo && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ background: 'rgba(0,0,0,0.5)' }}
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) cerrarDetalle();
                    }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold mb-0">{detalleGrupo.nombre}</h5>
                                    {detalleGrupo.marca && <small className="text-muted">{detalleGrupo.marca}</small>}
                                </div>
                                <button type="button" className="btn-close" aria-label="Cerrar" onClick={cerrarDetalle}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-3">
                                    <div className="col-md-5">
                                        <img
                                            src={
                                                varianteSeleccionada?.imagenUrl ||
                                                detalleGrupo.imagenUrl ||
                                                'https://via.placeholder.com/400'
                                            }
                                            alt={detalleGrupo.nombre}
                                            className="img-fluid rounded shadow-sm w-100"
                                            style={{ objectFit: 'cover', maxHeight: '320px' }}
                                        />
                                    </div>
                                    <div className="col-md-7">
                                        {detalleGrupo.descripcion && (
                                            <p className="text-muted small">{detalleGrupo.descripcion}</p>
                                        )}
                                        {varianteSeleccionada && (
                                            <p className="h4 text-primary fw-bold mb-3">
                                                S/ {varianteSeleccionada.precio.toFixed(2)}
                                            </p>
                                        )}

                                        <div className="mb-3">
                                            <label className="form-label fw-bold small">Talla</label>
                                            <select
                                                className="form-select"
                                                value={tallaSel}
                                                onChange={handleTallaChange}
                                                disabled={!tallasOpciones.length}
                                            >
                                                {tallasOpciones.map((t) => {
                                                    const hay = detalleGrupo.variantes.some(
                                                        (v) => String(v.talla ?? '') === String(t) && v.stock > 0
                                                    );
                                                    return (
                                                        <option key={`t-${t}`} value={t}>
                                                            {etiquetaTalla(t)} {!hay ? ' (agotada)' : ''}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold small">Color</label>
                                            <select
                                                className="form-select"
                                                value={colorSel}
                                                onChange={(e) => setColorSel(e.target.value)}
                                                disabled={!coloresParaTalla.length}
                                            >
                                                {coloresParaTalla.map((c) => {
                                                    const hay = detalleGrupo.variantes.some(
                                                        (v) =>
                                                            String(v.talla ?? '') === String(tallaSel) &&
                                                            String(v.color ?? '') === String(c) &&
                                                            v.stock > 0
                                                    );
                                                    return (
                                                        <option key={`c-${c}`} value={c}>
                                                            {etiquetaColor(c)} {!hay ? ' (agotado)' : ''}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold small">Cantidad</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                min={maxCantidad > 0 ? 1 : 0}
                                                max={maxCantidad > 0 ? maxCantidad : 0}
                                                value={cantidad}
                                                onChange={(e) => setCantidad(Number(e.target.value))}
                                                disabled={!varianteSeleccionada || maxCantidad <= 0}
                                            />
                                            <small className="text-muted">
                                                Stock disponible:{' '}
                                                <strong>{varianteSeleccionada ? varianteSeleccionada.stock : 0}</strong>
                                            </small>
                                        </div>

                                        {!usuario && (
                                            <div className="alert alert-warning py-2 small mb-0">
                                                <Link to="/login" className="alert-link fw-bold">
                                                    Inicia sesión
                                                </Link>{' '}
                                                para añadir productos al carrito.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer flex-wrap gap-2">
                                <button type="button" className="btn btn-outline-secondary" onClick={cerrarDetalle}>
                                    Cerrar
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-success fw-bold"
                                    disabled={
                                        !usuario ||
                                        !varianteSeleccionada ||
                                        varianteSeleccionada.stock <= 0 ||
                                        cantidad < 1 ||
                                        cantidad > maxCantidad
                                    }
                                    onClick={handleAnadirAlCarrito}
                                >
                                    Añadir al carrito
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Catalogo;
