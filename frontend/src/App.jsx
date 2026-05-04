import React, { useState, useEffect, useCallback } from 'react';
import './styles/globals.css';
import './components/templates/KSMC_PageLayout.css';
import './components/pages/KSMC_PersonasPage.css';
import './components/pages/KSMC_PrestamosPage.css';
import './components/pages/KSMC_CuotasPage.css';
import './components/pages/KSMC_PagosPage.css';
import './components/pages/KSMC_MovimientosPage.css';
import './components/pages/KSMC_GastosPage.css';
import './components/pages/KSMC_ReportesPage.css';

const KSMC_API = '/api';
const KSMC_MODULOS = [
  { key: 'personas', label: 'Personas' },
  { key: 'prestamos', label: 'Prestamos' },
  { key: 'cuotas', label: 'Cuotas' },
  { key: 'pagos', label: 'Pagos' },
  { key: 'movimientos', label: 'Movimientos' },
  { key: 'gastos', label: 'Gastos' },
  { key: 'reportes', label: 'Reportes' }
];

async function KSMC_get(KSMC_url) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`);
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_post(KSMC_url, KSMC_data) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(KSMC_data)
  });
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_put(KSMC_url, KSMC_data) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(KSMC_data)
  });
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_del(KSMC_url) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, { method: 'DELETE' });
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

function Sidebar({ KSMC_modulo, KSMC_alCambiar }) {
  return (
    <aside className="KSMC_PageLayout__sidebar">
      <div className="KSMC_PageLayout__logo">
        <h1>KSMC</h1>
        <span>Gestion de Creditos</span>
      </div>
      <nav className="KSMC_PageLayout__nav">
        {KSMC_MODULOS.map((mod) => (
          <a
            key={mod.key}
            href="#"
            className={`KSMC_PageLayout__nav-item ${KSMC_modulo === mod.key ? 'KSMC_PageLayout__nav-item--activo' : ''}`}
            onClick={(e) => { e.preventDefault(); KSMC_alCambiar(mod.key); }}
          >
            {mod.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

function PersonasPage() {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_form, KSMC_setForm] = useState({ identificacion: '', nombres: '', direccion: '', telefono: '', calificacion: '', rol: '', observacion: '' });
  const [KSMC_showForm, KSMC_setShowForm] = useState(false);
  const [KSMC_msg, KSMC_setMsg] = useState(null);
  const [KSMC_search, KSMC_setSearch] = useState('');
  const [KSMC_editId, KSMC_setEditId] = useState(null);

  const KSMC_load = useCallback(async () => {
    try {
      const d = await KSMC_get('/KSMC-personas');
      KSMC_setData(d);
    } catch (e) {
      KSMC_setMsg({ tipo: 'error', texto: e.message });
    } finally {
      KSMC_setLoading(false);
    }
  }, []);

  useEffect(() => { KSMC_load(); }, [KSMC_load]);

  const KSMC_submit = async (e) => {
    e.preventDefault();
    if (!KSMC_form.identificacion || !KSMC_form.nombres || !KSMC_form.telefono || !KSMC_form.rol) {
      KSMC_setMsg({ tipo: 'error', texto: 'Campos obligatorios: identificacion, nombres, telefono, rol' });
      setTimeout(() => KSMC_setMsg(null), 3000);
      return;
    }
    try {
      if (KSMC_editId) {
        await KSMC_put(`/KSMC-personas/${KSMC_editId}`, KSMC_form);
        KSMC_setMsg({ tipo: 'exito', texto: 'Persona actualizada' });
      } else {
        await KSMC_post('/KSMC-personas', KSMC_form);
        KSMC_setMsg({ tipo: 'exito', texto: 'Persona creada' });
      }
      KSMC_setForm({ identificacion: '', nombres: '', direccion: '', telefono: '', calificacion: '', rol: '', observacion: '' });
      KSMC_setShowForm(false);
      KSMC_setEditId(null);
      KSMC_load();
    } catch (e) {
      KSMC_setMsg({ tipo: 'error', texto: e.message });
    }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const KSMC_edit = (persona) => {
    KSMC_setForm({
      identificacion: persona.identificacion,
      nombres: persona.nombres,
      direccion: persona.direccion || '',
      telefono: persona.telefono,
      calificacion: persona.calificacion || '',
      rol: persona.rol,
      observacion: persona.observacion || ''
    });
    KSMC_setEditId(persona.id_persona);
    KSMC_setShowForm(true);
  };

  const KSMC_delete = async (id) => {
    if (!window.confirm('Eliminar persona?')) return;
    try {
      await KSMC_del(`/KSMC-personas/${id}`);
      KSMC_setMsg({ tipo: 'exito', texto: 'Persona eliminada' });
      KSMC_load();
    } catch (e) {
      KSMC_setMsg({ tipo: 'error', texto: e.message });
    }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const KSMC_filtered = KSMC_data.filter(p =>
    p.nombres.toLowerCase().includes(KSMC_search.toLowerCase()) ||
    p.identificacion.includes(KSMC_search)
  );

  const KSMC_change = (e) => KSMC_setForm({ ...KSMC_form, [e.target.name]: e.target.value });

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando personas...</div>;

  return (
    <div className="KSMC_PersonasPage">
      <div className="KSMC_PersonasPage__encabezado">
        <h1 className="KSMC_PersonasPage__titulo">Gestion de Personas</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setShowForm(!KSMC_showForm)}>
          + Nueva Persona
        </button>
      </div>

      {KSMC_msg && <div className={`KSMC_PersonasPage__mensaje KSMC_PersonasPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}

      {KSMC_showForm && (
        <div className="KSMC_PrestamosPage__form-container">
          <h2 className="KSMC_PersonasPage__subtitulo">{KSMC_editId ? 'Editar Persona' : 'Nueva Persona'}</h2>
          <form className="KSMC_PrestamosForm" onSubmit={KSMC_submit}>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Identificacion <span className="KSMC_Label__requerido">*</span></label>
                <input name="identificacion" value={KSMC_form.identificacion} onChange={KSMC_change} className="KSMC_Input" placeholder="Identificacion" required />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Nombres <span className="KSMC_Label__requerido">*</span></label>
                <input name="nombres" value={KSMC_form.nombres} onChange={KSMC_change} className="KSMC_Input" placeholder="Nombres" required />
              </div>
            </div>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Direccion</label>
                <input name="direccion" value={KSMC_form.direccion} onChange={KSMC_change} className="KSMC_Input" placeholder="Direccion" />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Telefono <span className="KSMC_Label__requerido">*</span></label>
                <input name="telefono" value={KSMC_form.telefono} onChange={KSMC_change} className="KSMC_Input" placeholder="Telefono" required />
              </div>
            </div>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Calificacion</label>
                <input name="calificacion" value={KSMC_form.calificacion} onChange={KSMC_change} className="KSMC_Input" placeholder="Calificacion" />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Rol <span className="KSMC_Label__requerido">*</span></label>
                <select name="rol" value={KSMC_form.rol} onChange={KSMC_change} className="KSMC_Select" required>
                  <option value="">Seleccionar rol</option>
                  <option value="Administrador">Administrador</option>
                  <option value="Cliente">Cliente</option>
                  <option value="Cobrador">Cobrador</option>
                </select>
              </div>
            </div>
            <div className="KSMC_PrestamosForm__grupo">
              <label className="KSMC_Label">Observacion</label>
              <input name="observacion" value={KSMC_form.observacion} onChange={KSMC_change} className="KSMC_Input" placeholder="Observacion" />
            </div>
            <div className="KSMC_PrestamosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => { KSMC_setShowForm(false); KSMC_setEditId(null); KSMC_setForm({ identificacion: '', nombres: '', direccion: '', telefono: '', calificacion: '', rol: '', observacion: '' }); }}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">{KSMC_editId ? 'Actualizar Persona' : 'Crear Persona'}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ marginBottom: '24px', maxWidth: '400px' }}>
        <input className="KSMC_Input" placeholder="Buscar..." value={KSMC_search} onChange={(e) => KSMC_setSearch(e.target.value)} />
      </div>

      <div className="KSMC_PrestamosTable__container">
        <table className="KSMC_PrestamosTable">
          <thead>
            <tr><th>ID</th><th>Identificacion</th><th>Nombres</th><th>Telefono</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {KSMC_filtered.map((p) => (
              <tr key={p.id_persona}>
                <td>{p.id_persona}</td>
                <td>{p.identificacion}</td>
                <td>{p.nombres}</td>
                <td>{p.telefono}</td>
                <td><span className={`KSMC_PrestamosTable__rol KSMC_PrestamosTable__rol--${p.rol.toLowerCase()}`}>{p.rol}</span></td>
                <td>{p.estado}</td>
                <td>
                  <button className="KSMC_Button KSMC_Button--advertencia KSMC_Button--pequeno" onClick={() => KSMC_edit(p)} style={{ marginRight: '4px' }}>Editar</button>
                  <button className="KSMC_Button KSMC_Button--peligro KSMC_Button--pequeno" onClick={() => KSMC_delete(p.id_persona)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PrestamosPage() {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_form, KSMC_setForm] = useState({ persona: '', fiador: '', valor_prestado: '', interes: '', tiempo: '', tipo: 'mensual', fecha_prestamo: new Date().toISOString().split('T')[0] });
  const [KSMC_showForm, KSMC_setShowForm] = useState(false);
  const [KSMC_msg, KSMC_setMsg] = useState(null);
  const [KSMC_personas, KSMC_setPersonas] = useState([]);
  const [KSMC_busqueda, KSMC_setBusqueda] = useState('');

  useEffect(() => {
    Promise.all([KSMC_get('/KSMC-prestamos'), KSMC_get('/KSMC-personas')])
      .then(([p, pers]) => { KSMC_setData(p); KSMC_setPersonas(pers.filter(x => x.rol === 'Cliente')); })
      .catch(() => {})
      .finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_change = (e) => KSMC_setForm({ ...KSMC_form, [e.target.name]: e.target.value });

  const KSMC_submit = async (e) => {
    e.preventDefault();
    if (parseFloat(KSMC_form.valor_prestado) <= 0) {
      KSMC_setMsg({ tipo: 'error', texto: 'El monto debe ser mayor a 0' });
      setTimeout(() => KSMC_setMsg(null), 3000);
      return;
    }
    if (parseFloat(KSMC_form.interes) < 0 || parseFloat(KSMC_form.interes) > 100) {
      KSMC_setMsg({ tipo: 'error', texto: 'El interes debe estar entre 0% y 100%' });
      setTimeout(() => KSMC_setMsg(null), 3000);
      return;
    }
    if (parseInt(KSMC_form.tiempo) <= 0) {
      KSMC_setMsg({ tipo: 'error', texto: 'El plazo debe ser mayor a 0' });
      setTimeout(() => KSMC_setMsg(null), 3000);
      return;
    }
    try {
      await KSMC_post('/KSMC-prestamos', {
        persona: parseInt(KSMC_form.persona),
        fiador: KSMC_form.fiador ? parseInt(KSMC_form.fiador) : null,
        valor_prestado: parseFloat(KSMC_form.valor_prestado),
        interes: parseFloat(KSMC_form.interes),
        tiempo: parseInt(KSMC_form.tiempo),
        tipo: KSMC_form.tipo,
        fecha_prestamo: KSMC_form.fecha_prestamo
      });
      KSMC_setMsg({ tipo: 'exito', texto: 'Prestamo creado' });
      KSMC_setShowForm(false);
      const [p, pers] = await Promise.all([KSMC_get('/KSMC-prestamos'), KSMC_get('/KSMC-personas')]);
      KSMC_setData(p); KSMC_setPersonas(pers.filter(x => x.rol === 'Cliente'));
    } catch (err) {
      KSMC_setMsg({ tipo: 'error', texto: err.message });
    }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const KSMC_vf = () => {
    const v = parseFloat(KSMC_form.valor_prestado) || 0;
    const i = parseFloat(KSMC_form.interes) || 0;
    return (v * (1 + i / 100)).toFixed(2);
  };

  const KSMC_vc = () => {
    const vf = parseFloat(KSMC_vf());
    const t = parseInt(KSMC_form.tiempo) || 1;
    return (vf / t).toFixed(2);
  };

  const KSMC_cambiarEstado = async (id, estado) => {
    try {
      await KSMC_put(`/KSMC-prestamos/${id}/estado`, { KSMC_estado: estado });
      KSMC_setMsg({ tipo: 'exito', texto: `Estado: ${estado}` });
      const [p, pers] = await Promise.all([KSMC_get('/KSMC-prestamos'), KSMC_get('/KSMC-personas')]);
      KSMC_setData(p); KSMC_setPersonas(pers.filter(x => x.rol === 'Cliente'));
    } catch (err) {
      KSMC_setMsg({ tipo: 'error', texto: err.message });
    }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;

  const KSMC_filtrados = KSMC_data.filter(p =>
    p.nombre_persona.toLowerCase().includes(KSMC_busqueda.toLowerCase()) ||
    (p.nombre_fiador && p.nombre_fiador.toLowerCase().includes(KSMC_busqueda.toLowerCase()))
  );

  return (
    <div className="KSMC_PrestamosPage">
      <div className="KSMC_PrestamosPage__encabezado">
        <h1 className="KSMC_PrestamosPage__titulo">Gestion de Prestamos</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setShowForm(!KSMC_showForm)}>+ Nuevo Prestamo</button>
      </div>
      {KSMC_msg && <div className={`KSMC_PrestamosPage__mensaje KSMC_PrestamosPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      <div style={{ marginBottom: '20px', maxWidth: '350px' }}>
        <input className="KSMC_Input" placeholder="Buscar por nombre de cliente o fiador..." value={KSMC_busqueda} onChange={(e) => KSMC_setBusqueda(e.target.value)} />
      </div>
      {KSMC_showForm && (
        <div className="KSMC_PrestamosPage__form-container">
          <form className="KSMC_PrestamosForm" onSubmit={KSMC_submit}>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Cliente <span className="KSMC_Label__requerido">*</span></label>
                <select name="persona" value={KSMC_form.persona} onChange={KSMC_change} className="KSMC_Select" required>
                  <option value="">Seleccionar</option>
                  {KSMC_personas.map(p => <option key={p.id_persona} value={p.id_persona}>{p.nombres}</option>)}
                </select>
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Fiador</label>
                <select name="fiador" value={KSMC_form.fiador} onChange={KSMC_change} className="KSMC_Select">
                  <option value="">Sin fiador</option>
                  {KSMC_personas.map(p => <option key={p.id_persona} value={p.id_persona}>{p.nombres}</option>)}
                </select>
              </div>
            </div>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Monto <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" step="0.01" name="valor_prestado" value={KSMC_form.valor_prestado} onChange={KSMC_change} className="KSMC_Input" required />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Interes % <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" step="0.01" name="interes" value={KSMC_form.interes} onChange={KSMC_change} className="KSMC_Input" required />
              </div>
            </div>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Plazo <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" name="tiempo" value={KSMC_form.tiempo} onChange={KSMC_change} className="KSMC_Input" required />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Tipo</label>
                <select name="tipo" value={KSMC_form.tipo} onChange={KSMC_change} className="KSMC_Select">
                  <option value="mensual">Mensual</option>
                  <option value="quincenal">Quincenal</option>
                  <option value="semanal">Semanal</option>
                  <option value="diario">Diario</option>
                </select>
              </div>
            </div>
            <div className="KSMC_PrestamosForm__resumen">
              <p><strong>Valor Futuro:</strong> ${KSMC_vf()}</p>
              <p><strong>Valor Cuota:</strong> ${KSMC_vc()}</p>
            </div>
            <div className="KSMC_PrestamosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setShowForm(false)}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Crear</button>
            </div>
          </form>
        </div>
      )}
      <div className="KSMC_PrestamosTable__container">
        <table className="KSMC_PrestamosTable">
          <thead><tr><th>ID</th><th>Cliente</th><th>Monto</th><th>Interes</th><th>Plazo</th><th>Tipo</th><th>Valor Futuro</th><th>Fiador</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {KSMC_filtrados.map(p => (
              <tr key={p.id_prestamo}>
                <td>{p.id_prestamo}</td><td>{p.nombre_persona}</td><td>${parseFloat(p.valor_prestado).toFixed(2)}</td>
                <td>{p.interes}%</td><td>{p.tiempo}</td><td>{p.tipo}</td><td>${parseFloat(p.valor_futuro).toFixed(2)}</td>
                <td>{p.nombre_fiador || '-'}</td>
                <td><span className={`KSMC_PrestamosTable__estado KSMC_PrestamosTable__estado--${p.estado.replace(' ','-')}`}>{p.estado}</span></td>
                <td>
                  {p.estado === 'activo' && <><button className="KSMC_Button KSMC_Button--exito KSMC_Button--pequeno" onClick={() => KSMC_cambiarEstado(p.id_prestamo, 'finalizado')} style={{ marginRight: '4px' }}>Finalizar</button><button className="KSMC_Button KSMC_Button--peligro KSMC_Button--pequeno" onClick={() => KSMC_cambiarEstado(p.id_prestamo, 'en mora')}>En Mora</button></>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CuotasPage() {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_msg, KSMC_setMsg] = useState(null);
  const [KSMC_busqueda, KSMC_setBusqueda] = useState('');

  useEffect(() => {
    KSMC_get('/KSMC-cuotas').then(d => KSMC_setData(d)).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_pagar = async (id) => {
    const cuota = KSMC_data.find(c => c.id_cuota === id);
    if (!cuota) { KSMC_setMsg({ tipo: 'error', texto: 'Cuota no encontrada' }); setTimeout(() => KSMC_setMsg(null), 3000); return; }
    if (cuota.estado === 'pagada') { KSMC_setMsg({ tipo: 'error', texto: 'Esta cuota ya esta pagada' }); setTimeout(() => KSMC_setMsg(null), 3000); return; }
    if (!window.confirm(`Pagar cuota #${cuota.nro_cuota} por $${parseFloat(cuota.valor).toFixed(2)}?`)) return;
    try {
      await KSMC_post(`/KSMC-cuotas/${id}/pagar`);
      KSMC_setMsg({ tipo: 'exito', texto: `Cuota #${cuota.nro_cuota} pagada exitosamente` });
      const d = await KSMC_get('/KSMC-cuotas');
      KSMC_setData(d);
    } catch (e) { KSMC_setMsg({ tipo: 'error', texto: e.message }); }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;

  const pendientes = KSMC_data.filter(c => c.estado === 'pendiente').length;
  const pagadas = KSMC_data.filter(c => c.estado === 'pagada').length;
  const vencidas = KSMC_data.filter(c => c.estado === 'vencida').length;

  const KSMC_filtrados = KSMC_data.filter(c =>
    c.nombre_persona.toLowerCase().includes(KSMC_busqueda.toLowerCase())
  );

  return (
    <div className="KSMC_CuotasPage">
      <h1 className="KSMC_CuotasPage__titulo">Gestion de Cuotas</h1>
      {KSMC_msg && <div className={`KSMC_CuotasPage__mensaje KSMC_CuotasPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      <div style={{ marginBottom: '20px', maxWidth: '350px' }}>
        <input className="KSMC_Input" placeholder="Buscar por nombre de persona..." value={KSMC_busqueda} onChange={(e) => KSMC_setBusqueda(e.target.value)} />
      </div>
      <div className="KSMC_CuotasPage__resumen">
        <div className="KSMC_CuotasPage__card KSMC_CuotasPage__card--pendiente"><span className="KSMC_CuotasPage__card-numero">{pendientes}</span><span className="KSMC_CuotasPage__card-label">Pendientes</span></div>
        <div className="KSMC_CuotasPage__card KSMC_CuotasPage__card--pagada"><span className="KSMC_CuotasPage__card-numero">{pagadas}</span><span className="KSMC_CuotasPage__card-label">Pagadas</span></div>
        <div className="KSMC_CuotasPage__card KSMC_CuotasPage__card--vencida"><span className="KSMC_CuotasPage__card-numero">{vencidas}</span><span className="KSMC_CuotasPage__card-label">Vencidas</span></div>
      </div>
      <div className="KSMC_CuotasTable__container">
        <table className="KSMC_CuotasTable">
          <thead><tr><th>Cuota</th><th>Prestamo</th><th>Persona</th><th>Fecha Pago</th><th>Valor</th><th>Tipo</th><th>Estado</th><th>Accion</th></tr></thead>
          <tbody>
            {KSMC_filtrados.map(c => (
              <tr key={c.id_cuota}>
                <td>{c.nro_cuota}</td><td>{c.id_prestamo}</td><td>{c.nombre_persona}</td>
                <td>{new Date(c.fecha_pago).toLocaleDateString()}</td><td>${parseFloat(c.valor).toFixed(2)}</td><td>{c.tipo}</td>
                <td><span className={`KSMC_CuotasTable__estado KSMC_CuotasTable__estado--${c.estado}`}>{c.estado}</span></td>
                <td>
                  {(c.estado === 'pendiente' || c.estado === 'vencida') && <button className="KSMC_Button KSMC_Button--exito KSMC_Button--pequeno" onClick={() => KSMC_pagar(c.id_cuota)}>Pagar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PagosPage() {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_msg, KSMC_setMsg] = useState(null);
  const [KSMC_recibo, KSMC_setRecibo] = useState(null);
  const [KSMC_busqueda, KSMC_setBusqueda] = useState('');

  useEffect(() => {
    KSMC_get('/KSMC-cuotas').then(d => KSMC_setData(d)).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_pagar = async (id) => {
    const cuota = KSMC_data.find(c => c.id_cuota === id);
    if (cuota.estado === 'pagada') { KSMC_setMsg({ tipo: 'error', texto: 'Ya pagada' }); setTimeout(() => KSMC_setMsg(null), 3000); return; }
    if (!window.confirm(`Pagar cuota #${cuota.nro_cuota} $${cuota.valor}?`)) return;
    try {
      const resultado = await KSMC_post(`/KSMC-cuotas/${id}/pagar`);
      KSMC_setMsg({ tipo: 'exito', texto: 'Pago registrado' });
      KSMC_setData(await KSMC_get('/KSMC-cuotas'));
      const reciboData = await KSMC_get(`/KSMC-cuotas/${id}/recibo`);
      KSMC_setRecibo(reciboData);
    } catch (e) { KSMC_setMsg({ tipo: 'error', texto: e.message }); }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const KSMC_verRecibo = async (id) => {
    try {
      const reciboData = await KSMC_get(`/KSMC-cuotas/${id}/recibo`);
      KSMC_setRecibo(reciboData);
    } catch (e) { KSMC_setMsg({ tipo: 'error', texto: e.message }); setTimeout(() => KSMC_setMsg(null), 3000); }
  };

  const KSMC_imprimirRecibo = () => { window.print(); };

  const pendientes = KSMC_data.filter(c => c.estado !== 'pagada');
  const recaudado = KSMC_data.filter(c => c.estado === 'pagada').reduce((s, c) => s + parseFloat(c.valor), 0);

  const KSMC_pendientesFiltrados = pendientes.filter(c =>
    c.nombre_persona.toLowerCase().includes(KSMC_busqueda.toLowerCase())
  );
  const KSMC_pagadosFiltrados = KSMC_data.filter(c => c.estado === 'pagada').filter(c =>
    c.nombre_persona.toLowerCase().includes(KSMC_busqueda.toLowerCase())
  );

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;

  return (
    <div className="KSMC_PagosPage">
      <h1 className="KSMC_PagosPage__titulo">Registro de Pagos</h1>
      {KSMC_msg && <div className={`KSMC_PagosPage__mensaje KSMC_PagosPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      <div style={{ marginBottom: '20px', maxWidth: '350px' }}>
        <input className="KSMC_Input" placeholder="Buscar por nombre de persona..." value={KSMC_busqueda} onChange={(e) => KSMC_setBusqueda(e.target.value)} />
      </div>
      <div className="KSMC_PagosPage__resumen">
        <div className="KSMC_PagosPage__card"><span className="KSMC_PagosPage__card-numero">${recaudado.toFixed(2)}</span><span className="KSMC_PagosPage__card-label">Total Recaudado</span></div>
        <div className="KSMC_PagosPage__card"><span className="KSMC_PagosPage__card-numero">{pendientes.length}</span><span className="KSMC_PagosPage__card-label">Pendientes</span></div>
      </div>
      <div className="KSMC_PagosTable__container">
        <table className="KSMC_PagosTable">
          <thead><tr><th>Prestamo</th><th>Cuota</th><th>Persona</th><th>Fecha</th><th>Valor</th><th>Estado</th><th>Accion</th></tr></thead>
          <tbody>
            {KSMC_pendientesFiltrados.map(c => (
              <tr key={c.id_cuota}>
                <td>{c.id_prestamo}</td><td>{c.nro_cuota}</td><td>{c.nombre_persona}</td>
                <td>{new Date(c.fecha_pago).toLocaleDateString()}</td><td>${parseFloat(c.valor).toFixed(2)}</td>
                <td><span className={`KSMC_PagosTable__estado KSMC_PagosTable__estado--${c.estado}`}>{c.estado}</span></td>
                <td><button className="KSMC_Button KSMC_Button--exito KSMC_Button--pequeno" onClick={() => KSMC_pagar(c.id_cuota)}>Pagar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="KSMC_PagosPage__historial">
        <h2 className="KSMC_PagosPage__subtitulo">Historial de Pagos</h2>
        <div className="KSMC_PagosTable__container">
          <table className="KSMC_PagosTable">
            <thead><tr><th>Prestamo</th><th>Cuota</th><th>Persona</th><th>Fecha Pago</th><th>Valor</th><th>Accion</th></tr></thead>
            <tbody>
              {KSMC_pagadosFiltrados.map(c => (
                <tr key={c.id_cuota}>
                  <td>{c.id_prestamo}</td><td>{c.nro_cuota}</td><td>{c.nombre_persona}</td>
                  <td>{c.fecha_recaudo ? new Date(c.fecha_recaudo).toLocaleDateString() : '-'}</td><td>${parseFloat(c.valor).toFixed(2)}</td>
                  <td><button className="KSMC_Button KSMC_Button--secundario KSMC_Button--pequeno" onClick={() => KSMC_verRecibo(c.id_cuota)}>Ver Recibo</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {KSMC_recibo && (
        <div className="KSMC_Recibo" id="KSMC_Recibo">
          <div className="KSMC_Recibo__contenido">
            <div className="KSMC_Recibo__encabezado">
              <h2>KSMC - Gestion de Creditos</h2>
              <h3>Recibo de Pago</h3>
            </div>
            <div className="KSMC_Recibo__datos">
              <p><strong>Cliente:</strong> {KSMC_recibo.KSMC_cuota.nombre_persona}</p>
              <p><strong>Identificacion:</strong> {KSMC_recibo.KSMC_cuota.identificacion_persona}</p>
              {KSMC_recibo.KSMC_prestamo && <p><strong>Prestamo Nro:</strong> {KSMC_recibo.KSMC_prestamo.id_prestamo}</p>}
              <p><strong>Cuota Nro:</strong> {KSMC_recibo.KSMC_cuota.nro_cuota}</p>
              <p><strong>Fecha de Pago:</strong> {KSMC_recibo.KSMC_cuota.fecha_recaudo ? new Date(KSMC_recibo.KSMC_cuota.fecha_recaudo).toLocaleDateString() : '-'}</p>
              <p><strong>Valor Pagado:</strong> ${parseFloat(KSMC_recibo.KSMC_cuota.valor).toFixed(2)}</p>
              <p><strong>Tipo de Cuota:</strong> {KSMC_recibo.KSMC_cuota.tipo}</p>
            </div>
            <div className="KSMC_Recibo__pie">
              <p>Fecha de emision: {new Date(KSMC_recibo.KSMC_fechaEmision).toLocaleString()}</p>
              <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={KSMC_imprimirRecibo}>Imprimir Recibo</button>
              <button className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setRecibo(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MovimientosPage() {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_msg, KSMC_setMsg] = useState(null);
  const [KSMC_form, KSMC_setForm] = useState({ fecha: new Date().toISOString().split('T')[0], valor: '', caja: '', tipo: 'ingreso' });
  const [KSMC_showForm, KSMC_setShowForm] = useState(false);

  useEffect(() => {
    KSMC_get('/KSMC-movimientos').then(d => KSMC_setData(d)).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_change = (e) => KSMC_setForm({ ...KSMC_form, [e.target.name]: e.target.value });

  const KSMC_submit = async (e) => {
    e.preventDefault();
    if (!KSMC_form.valor || parseFloat(KSMC_form.valor) <= 0) {
      KSMC_setMsg({ tipo: 'error', texto: 'El valor debe ser mayor a 0' });
      setTimeout(() => KSMC_setMsg(null), 3000);
      return;
    }
    try {
      await KSMC_post('/KSMC-movimientos', { fecha: KSMC_form.fecha, valor: parseFloat(KSMC_form.valor), caja: KSMC_form.caja, tipo: KSMC_form.tipo });
      KSMC_setMsg({ tipo: 'exito', texto: 'Movimiento registrado' });
      KSMC_setShowForm(false);
      KSMC_setData(await KSMC_get('/KSMC-movimientos'));
    } catch (err) { KSMC_setMsg({ tipo: 'error', texto: err.message }); }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const ingresos = KSMC_data.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + parseFloat(m.valor), 0);
  const egresos = KSMC_data.filter(m => m.tipo === 'egreso').reduce((s, m) => s + parseFloat(m.valor), 0);

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;

  return (
    <div className="KSMC_MovimientosPage">
      <div className="KSMC_MovimientosPage__encabezado">
        <h1 className="KSMC_MovimientosPage__titulo">Gestion de Movimientos</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setShowForm(!KSMC_showForm)}>+ Nuevo Movimiento</button>
      </div>
      {KSMC_msg && <div className={`KSMC_MovimientosPage__mensaje KSMC_MovimientosPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      {KSMC_showForm && (
        <div className="KSMC_MovimientosForm__container">
          <form className="KSMC_MovimientosForm" onSubmit={KSMC_submit}>
            <div className="KSMC_MovimientosForm__fila">
              <div className="KSMC_MovimientosForm__grupo"><label className="KSMC_Label">Fecha</label><input type="date" name="fecha" value={KSMC_form.fecha} onChange={KSMC_change} className="KSMC_Input" /></div>
              <div className="KSMC_MovimientosForm__grupo"><label className="KSMC_Label">Tipo</label><select name="tipo" value={KSMC_form.tipo} onChange={KSMC_change} className="KSMC_Select"><option value="ingreso">Ingreso</option><option value="egreso">Egreso</option></select></div>
            </div>
            <div className="KSMC_MovimientosForm__fila">
              <div className="KSMC_MovimientosForm__grupo"><label className="KSMC_Label">Valor</label><input type="number" step="0.01" name="valor" value={KSMC_form.valor} onChange={KSMC_change} className="KSMC_Input" /></div>
              <div className="KSMC_MovimientosForm__grupo"><label className="KSMC_Label">Caja</label><input name="caja" value={KSMC_form.caja} onChange={KSMC_change} className="KSMC_Input" /></div>
            </div>
            <div className="KSMC_MovimientosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setShowForm(false)}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Registrar</button>
            </div>
          </form>
        </div>
      )}
      <div className="KSMC_MovimientosPage__resumen">
        <div className="KSMC_MovimientosPage__card KSMC_MovimientosPage__card--ingreso"><span className="KSMC_MovimientosPage__card-numero">${ingresos.toFixed(2)}</span><span className="KSMC_MovimientosPage__card-label">Ingresos</span></div>
        <div className="KSMC_MovimientosPage__card KSMC_MovimientosPage__card--egreso"><span className="KSMC_MovimientosPage__card-numero">${egresos.toFixed(2)}</span><span className="KSMC_MovimientosPage__card-label">Egresos</span></div>
        <div className="KSMC_MovimientosPage__card"><span className="KSMC_MovimientosPage__card-numero">${(ingresos - egresos).toFixed(2)}</span><span className="KSMC_MovimientosPage__card-label">Balance</span></div>
      </div>
      <div className="KSMC_MovimientosTable__container">
        <table className="KSMC_MovimientosTable">
          <thead><tr><th>ID</th><th>Fecha</th><th>Tipo</th><th>Valor</th><th>Caja</th><th>Sociedad</th><th>Estado</th></tr></thead>
          <tbody>
            {KSMC_data.map(m => (
              <tr key={m.id_movimiento}>
                <td>{m.id_movimiento}</td><td>{new Date(m.fecha).toLocaleDateString()}</td>
                <td><span className={`KSMC_MovimientosTable__tipo KSMC_MovimientosTable__tipo--${m.tipo}`}>{m.tipo}</span></td>
                <td>${parseFloat(m.valor).toFixed(2)}</td><td>{m.caja || '-'}</td><td>{m.nombre_sociedad || '-'}</td><td>{m.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GastosPage() {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_msg, KSMC_setMsg] = useState(null);
  const [KSMC_form, KSMC_setForm] = useState({ fecha: new Date().toISOString().split('T')[0], detalle: '', valor: '', tipo: 'operativo' });
  const [KSMC_showForm, KSMC_setShowForm] = useState(false);

  useEffect(() => {
    KSMC_get('/KSMC-gastos').then(d => KSMC_setData(d)).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_change = (e) => KSMC_setForm({ ...KSMC_form, [e.target.name]: e.target.value });

  const KSMC_submit = async (e) => {
    e.preventDefault();
    if (!KSMC_form.detalle || !KSMC_form.valor || parseFloat(KSMC_form.valor) <= 0) {
      KSMC_setMsg({ tipo: 'error', texto: 'El detalle y valor son obligatorios, el valor debe ser mayor a 0' });
      setTimeout(() => KSMC_setMsg(null), 3000);
      return;
    }
    try {
      await KSMC_post('/KSMC-gastos', { fecha: KSMC_form.fecha, detalle: KSMC_form.detalle, tipo: KSMC_form.tipo, valor: parseFloat(KSMC_form.valor) });
      KSMC_setMsg({ tipo: 'exito', texto: 'Gasto registrado' });
      KSMC_setShowForm(false);
      KSMC_setData(await KSMC_get('/KSMC-gastos'));
    } catch (err) { KSMC_setMsg({ tipo: 'error', texto: err.message }); }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const KSMC_delete = async (id) => {
    if (!window.confirm('Eliminar gasto?')) return;
    try {
      await KSMC_del(`/KSMC-gastos/${id}`);
      KSMC_setMsg({ tipo: 'exito', texto: 'Gasto eliminado' });
      KSMC_setData(await KSMC_get('/KSMC-gastos'));
    } catch (err) { KSMC_setMsg({ tipo: 'error', texto: err.message }); }
    setTimeout(() => KSMC_setMsg(null), 3000);
  };

  const total = KSMC_data.reduce((s, g) => s + parseFloat(g.valor), 0);

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;

  return (
    <div className="KSMC_GastosPage">
      <div className="KSMC_GastosPage__encabezado">
        <h1 className="KSMC_GastosPage__titulo">Gestion de Gastos</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setShowForm(!KSMC_showForm)}>+ Nuevo Gasto</button>
      </div>
      {KSMC_msg && <div className={`KSMC_GastosPage__mensaje KSMC_GastosPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      {KSMC_showForm && (
        <div className="KSMC_GastosForm__container">
          <form className="KSMC_GastosForm" onSubmit={KSMC_submit}>
            <div className="KSMC_GastosForm__fila">
              <div className="KSMC_GastosForm__grupo"><label className="KSMC_Label">Fecha</label><input type="date" name="fecha" value={KSMC_form.fecha} onChange={KSMC_change} className="KSMC_Input" /></div>
              <div className="KSMC_GastosForm__grupo"><label className="KSMC_Label">Tipo</label><select name="tipo" value={KSMC_form.tipo} onChange={KSMC_change} className="KSMC_Select"><option value="operativo">Operativo</option><option value="administrativo">Administrativo</option><option value="logistico">Logistico</option><option value="marketing">Marketing</option><option value="otro">Otro</option></select></div>
            </div>
            <div className="KSMC_GastosForm__fila">
              <div className="KSMC_GastosForm__grupo"><label className="KSMC_Label">Detalle</label><input name="detalle" value={KSMC_form.detalle} onChange={KSMC_change} className="KSMC_Input" /></div>
              <div className="KSMC_GastosForm__grupo"><label className="KSMC_Label">Valor</label><input type="number" step="0.01" name="valor" value={KSMC_form.valor} onChange={KSMC_change} className="KSMC_Input" /></div>
            </div>
            <div className="KSMC_GastosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setShowForm(false)}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Registrar</button>
            </div>
          </form>
        </div>
      )}
      <div className="KSMC_GastosPage__resumen">
        <div className="KSMC_GastosPage__card"><span className="KSMC_GastosPage__card-numero">${total.toFixed(2)}</span><span className="KSMC_GastosPage__card-label">Total Gastos</span></div>
      </div>
      <div className="KSMC_GastosTable__container">
        <table className="KSMC_GastosTable">
          <thead><tr><th>ID</th><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Valor</th><th>Estado</th><th>Accion</th></tr></thead>
          <tbody>
            {KSMC_data.map(g => (
              <tr key={g.id_gasto}>
                <td>{g.id_gasto}</td><td>{new Date(g.fecha).toLocaleDateString()}</td><td><span className={`KSMC_GastosTable__tipo KSMC_GastosTable__tipo--${g.tipo || 'operativo'}`}>{g.tipo || 'operativo'}</span></td><td>{g.detalle}</td><td>${parseFloat(g.valor).toFixed(2)}</td><td>{g.estado}</td>
                <td><button className="KSMC_Button KSMC_Button--peligro KSMC_Button--pequeno" onClick={() => KSMC_delete(g.id_gasto)}>Eliminar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReportesPage() {
  const [KSMC_resumen, KSMC_setResumen] = useState(null);
  const [KSMC_flujo, KSMC_setFlujo] = useState(null);
  const [KSMC_mora, KSMC_setMora] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_fechas, KSMC_setFechas] = useState({ inicio: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], fin: new Date().toISOString().split('T')[0] });

  useEffect(() => {
    Promise.all([
      KSMC_get('/KSMC-reportes/resumen'),
      KSMC_get(`/KSMC-reportes/flujo-caja?KSMC_fechaInicio=${KSMC_fechas.inicio}&KSMC_fechaFin=${KSMC_fechas.fin}`),
      KSMC_get('/KSMC-reportes/mora')
    ]).then(([r, f, m]) => {
      KSMC_setResumen(r);
      KSMC_setFlujo(f);
      KSMC_setMora(m);
    }).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_consultar = () => {
    KSMC_setLoading(true);
    Promise.all([
      KSMC_get('/KSMC-reportes/resumen'),
      KSMC_get(`/KSMC-reportes/flujo-caja?KSMC_fechaInicio=${KSMC_fechas.inicio}&KSMC_fechaFin=${KSMC_fechas.fin}`),
      KSMC_get('/KSMC-reportes/mora')
    ]).then(([r, f, m]) => {
      KSMC_setResumen(r); KSMC_setFlujo(f); KSMC_setMora(m);
    }).catch(() => {}).finally(() => KSMC_setLoading(false));
  };

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando reportes...</div>;

  return (
    <div className="KSMC_ReportesPage">
      <h1 className="KSMC_ReportesPage__titulo">Reportes</h1>
      <form className="KSMC_ReportesPage__filtro" onSubmit={(e) => { e.preventDefault(); KSMC_consultar(); }}>
        <div className="KSMC_ReportesPage__filtro-filas">
          <div className="KSMC_ReportesPage__grupo"><label className="KSMC_Label">Desde</label><input type="date" value={KSMC_fechas.inicio} onChange={e => KSMC_setFechas(p => ({ ...p, inicio: e.target.value }))} className="KSMC_Input" /></div>
          <div className="KSMC_ReportesPage__grupo"><label className="KSMC_Label">Hasta</label><input type="date" value={KSMC_fechas.fin} onChange={e => KSMC_setFechas(p => ({ ...p, fin: e.target.value }))} className="KSMC_Input" /></div>
          <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Consultar</button>
        </div>
      </form>
      {KSMC_resumen && (
        <div className="KSMC_ReportesPage__grid">
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--azul"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_totalPrestado.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Total Prestado</span></div>
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--verde"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_totalRecaudado.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Total Recaudado</span></div>
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--amarillo"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_carteraPendiente.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Cartera Pendiente</span></div>
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--rojo"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_carteraVencida.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Cartera Vencida</span></div>
          <div className="KSMC_ReportesPage__card"><span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosActivos}</span><span className="KSMC_ReportesPage__card-label">Activos</span></div>
          <div className="KSMC_ReportesPage__card"><span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosEnMora}</span><span className="KSMC_ReportesPage__card-label">En Mora</span></div>
          <div className="KSMC_ReportesPage__card"><span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosFinalizados}</span><span className="KSMC_ReportesPage__card-label">Finalizados</span></div>
        </div>
      )}
      {KSMC_flujo && (
        <div className="KSMC_ReportesPage__flujo">
          <h2 className="KSMC_ReportesPage__subtitulo">Flujo de Caja</h2>
          <div className="KSMC_ReportesPage__flujo-grid">
            <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--ingreso"><span>Ingresos</span><strong>${KSMC_flujo.KSMC_ingresos.toFixed(2)}</strong></div>
            <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--egreso"><span>Egresos</span><strong>${KSMC_flujo.KSMC_egresos.toFixed(2)}</strong></div>
            <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--gasto"><span>Gastos</span><strong>${KSMC_flujo.KSMC_gastos.toFixed(2)}</strong></div>
            <div className={`KSMC_ReportesPage__flujo-item ${KSMC_flujo.KSMC_balance >= 0 ? 'KSMC_ReportesPage__flujo-item--positivo' : 'KSMC_ReportesPage__flujo-item--negativo'}`}><span>Balance</span><strong>${KSMC_flujo.KSMC_balance.toFixed(2)}</strong></div>
          </div>
        </div>
      )}
      {KSMC_mora.length > 0 && (
        <div className="KSMC_ReportesPage__mora">
          <h2 className="KSMC_ReportesPage__subtitulo">Creditos en Mora</h2>
          <div className="KSMC_ReportesPage__mora-grid">
            {KSMC_mora.map(c => (
              <div key={c.id_prestamo} className="KSMC_ReportesPage__mora-card">
                <p><strong>{c.nombre_persona}</strong></p>
                <p>Prestado: ${parseFloat(c.valor_prestado).toFixed(2)}</p>
                <p>Futuro: ${parseFloat(c.valor_futuro).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [KSMC_modulo, KSMC_setModulo] = useState('personas');

  const KSMC_render = () => {
    switch (KSMC_modulo) {
      case 'personas': return <PersonasPage />;
      case 'prestamos': return <PrestamosPage />;
      case 'cuotas': return <CuotasPage />;
      case 'pagos': return <PagosPage />;
      case 'movimientos': return <MovimientosPage />;
      case 'gastos': return <GastosPage />;
      case 'reportes': return <ReportesPage />;
      default: return <PersonasPage />;
    }
  };

  return (
    <div className="KSMC_PageLayout">
      <Sidebar KSMC_modulo={KSMC_modulo} KSMC_alCambiar={KSMC_setModulo} />
      <main className="KSMC_PageLayout__contenido">{KSMC_render()}</main>
    </div>
  );
}

export default App;
