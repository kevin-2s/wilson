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
import './components/pages/KSMC_DashboardPage.css';
import './components/atoms/KSMC_Button.css';
import './components/pages/KSMC_Auth.css';

const KSMC_API = '/api';

const KSMC_TOKEN_KEY = 'ksmc_token';
const KSMC_USUARIO_KEY = 'ksmc_usuario';

const KSMC_MODULOS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'personas', label: 'Personas' },
  { key: 'prestamos', label: 'Prestamos' },
  { key: 'cuotas', label: 'Cuotas' },
  { key: 'pagos', label: 'Pagos' },
  { key: 'movimientos', label: 'Movimientos' },
  { key: 'gastos', label: 'Gastos' },
  { key: 'reportes', label: 'Reportes' }
];

const KSMC_MODULOS_POR_ROL = {
  Administrador: ['dashboard', 'personas', 'prestamos', 'cuotas', 'pagos', 'movimientos', 'gastos', 'reportes'],
  Cobrador: ['dashboard', 'prestamos', 'cuotas', 'pagos', 'reportes'],
  Cliente: ['dashboard', 'prestamos', 'cuotas', 'pagos']
};

function KSMC_obtenerToken() { return localStorage.getItem(KSMC_TOKEN_KEY); }
function KSMC_guardarSesion(KSMC_token, KSMC_usuario) {
  localStorage.setItem(KSMC_TOKEN_KEY, KSMC_token);
  localStorage.setItem(KSMC_USUARIO_KEY, JSON.stringify(KSMC_usuario));
}
function KSMC_limpiarSesion() {
  localStorage.removeItem(KSMC_TOKEN_KEY);
  localStorage.removeItem(KSMC_USUARIO_KEY);
}
function KSMC_cargarSesion() {
  const t = localStorage.getItem(KSMC_TOKEN_KEY);
  const u = localStorage.getItem(KSMC_USUARIO_KEY);
  return t && u ? { token: t, usuario: JSON.parse(u) } : null;
}

let KSMC_onNoAutorizado = null;
function KSMC_setOnNoAutorizado(KSMC_fn) { KSMC_onNoAutorizado = KSMC_fn; }
function KSMC_dispararNoAutorizado() { if (KSMC_onNoAutorizado) KSMC_onNoAutorizado(); }

function KSMC_cabeceras() {
  const t = KSMC_obtenerToken();
  const h = { 'Content-Type': 'application/json' };
  if (t) h['Authorization'] = 'Bearer ' + t;
  return h;
}

async function KSMC_get(KSMC_url) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, { headers: KSMC_cabeceras() });
  if (r.status === 401) { KSMC_dispararNoAutorizado(); throw new Error('Sesion expirada o no valida'); }
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_post(KSMC_url, KSMC_data) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, {
    method: 'POST',
    headers: KSMC_cabeceras(),
    body: JSON.stringify(KSMC_data)
  });
  if (r.status === 401) { KSMC_dispararNoAutorizado(); throw new Error('Sesion expirada o no valida'); }
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_put(KSMC_url, KSMC_data) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, {
    method: 'PUT',
    headers: KSMC_cabeceras(),
    body: JSON.stringify(KSMC_data)
  });
  if (r.status === 401) { KSMC_dispararNoAutorizado(); throw new Error('Sesion expirada o no valida'); }
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_del(KSMC_url) {
  const r = await fetch(`${KSMC_API}${KSMC_url}`, { method: 'DELETE', headers: KSMC_cabeceras() });
  if (r.status === 401) { KSMC_dispararNoAutorizado(); throw new Error('Sesion expirada o no valida'); }
  if (!r.ok) { const e = await r.json(); throw new Error(e.KSMC_error || 'Error de conexion'); }
  return r.json();
}

async function KSMC_descargarBlob(KSMC_url) {
  try {
    const r = await fetch(KSMC_url, { headers: KSMC_cabeceras() });
    if (r.status === 401) { KSMC_dispararNoAutorizado(); return; }
    if (!r.ok) { alert('Error al generar el reporte PDF'); return; }
    const blob = await r.blob();
    const objUrl = URL.createObjectURL(blob);
    window.open(objUrl, '_blank');
    setTimeout(() => URL.revokeObjectURL(objUrl), 60000);
  } catch (err) {
    alert('Error al descargar el reporte PDF');
  }
}

function Sidebar({ KSMC_modulo, KSMC_alCambiar, KSMC_modulos, KSMC_usuario, KSMC_alCerrarSesion }) {
  return (
    <aside className="KSMC_PageLayout__sidebar">
      <div className="KSMC_PageLayout__logo">
        <h1>KSMC</h1>
        <span>Gestion de Creditos</span>
      </div>
      <nav className="KSMC_PageLayout__nav">
        {KSMC_modulos.map((mod) => (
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
      {KSMC_usuario && (
        <div className="KSMC_PageLayout__usuario">
          <div className="KSMC_PageLayout__usuario-info">
            <span className="KSMC_PageLayout__usuario-nombre">{KSMC_usuario.nombres}</span>
            <span className={`KSMC_PageLayout__usuario-rol KSMC_PageLayout__usuario-rol--${KSMC_usuario.rol.toLowerCase()}`}>{KSMC_usuario.rol}</span>
          </div>
          <button className="KSMC_Button KSMC_Button--texto KSMC_PageLayout__cerrar" onClick={KSMC_alCerrarSesion}>
            Cerrar Sesion
          </button>
        </div>
      )}
    </aside>
  );
}

function LoginPage({ KSMC_alIniciar }) {
  const [KSMC_identificacion, KSMC_setIdentificacion] = useState('');
  const [KSMC_password, KSMC_setPassword] = useState('');
  const [KSMC_error, KSMC_setError] = useState(null);
  const [KSMC_loading, KSMC_setLoading] = useState(false);

  const KSMC_submit = async (e) => {
    e.preventDefault();
    KSMC_setError(null);
    if (!KSMC_identificacion || !KSMC_password) {
      KSMC_setError('Ingrese su identificacion y contrasena');
      return;
    }
    KSMC_setLoading(true);
    try {
      const r = await fetch(`${KSMC_API}/KSMC-auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identificacion: KSMC_identificacion, password: KSMC_password })
      });
      const d = await r.json();
      if (!r.ok) {
        KSMC_setError(d.KSMC_error || 'Error al iniciar sesion');
        return;
      }
      KSMC_alIniciar(d.KSMC_token, d.KSMC_usuario);
    } catch (err) {
      KSMC_setError('Error de conexion con el servidor');
    } finally {
      KSMC_setLoading(false);
    }
  };

  return (
    <div className="KSMC_Login">
      <form className="KSMC_Login__form" onSubmit={KSMC_submit}>
        <div className="KSMC_Login__logo">
          <h1>KSMC</h1>
          <span>Gestion de Creditos</span>
        </div>
        <h2 className="KSMC_Login__titulo">Inicio de Sesion</h2>
        {KSMC_error && (
          <div className="KSMC_Login__error" role="alert">
            <span className="KSMC_Login__error-icon">!</span>
            <span>{KSMC_error}</span>
          </div>
        )}
        <div className="KSMC_Login__grupo">
          <label className="KSMC_Label" htmlFor="ksmc-ident">Identificacion</label>
          <input
            id="ksmc-ident"
            className="KSMC_Input KSMC_Login__input"
            placeholder="Ingrese su identificacion"
            value={KSMC_identificacion}
            onChange={(e) => KSMC_setIdentificacion(e.target.value.replace(/\D/g, ''))}
          />
        </div>
        <div className="KSMC_Login__grupo">
          <label className="KSMC_Label" htmlFor="ksmc-pass">Contrasena</label>
          <input
            id="ksmc-pass"
            type="password"
            className="KSMC_Input KSMC_Login__input"
            placeholder="Ingrese su contrasena"
            value={KSMC_password}
            onChange={(e) => KSMC_setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Login__boton" disabled={KSMC_loading}>
          {KSMC_loading ? 'Validando...' : 'Iniciar Sesion'}
        </button>
      </form>
    </div>
  );
}

function ClienteDashboard({ KSMC_usuario }) {
  const [KSMC_prestamos, KSMC_setPrestamos] = useState([]);
  const [KSMC_cuotas, KSMC_setCuotas] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);

  useEffect(() => {
    Promise.all([KSMC_get('/KSMC-prestamos'), KSMC_get('/KSMC-cuotas')])
      .then(([p, c]) => { KSMC_setPrestamos(p); KSMC_setCuotas(c); })
      .catch(() => {})
      .finally(() => KSMC_setLoading(false));
  }, []);

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando su informacion...</div>;

  const KSMC_totalPrestado = KSMC_prestamos.reduce((s, p) => s + parseFloat(p.valor_prestado), 0);
  const KSMC_totalFuturo = KSMC_prestamos.reduce((s, p) => s + parseFloat(p.valor_futuro), 0);
  const KSMC_pagado = KSMC_cuotas.filter(c => c.estado === 'pagada').reduce((s, c) => s + parseFloat(c.valor), 0);
  const KSMC_pendiente = KSMC_totalFuturo - KSMC_pagado;
  const KSMC_cuotasPendientes = KSMC_cuotas.filter(c => c.estado !== 'pagada').length;

  return (
    <div className="KSMC_ClienteDashboard">
      <h1 className="KSMC_ClienteDashboard__titulo">Hola, {KSMC_usuario.nombres}</h1>
      <p className="KSMC_ClienteDashboard__subtitulo">Este es el resumen de sus creditos</p>

      <div className="KSMC_ClienteDashboard__cards">
        <div className="KSMC_ClienteDashboard__card"><span className="KSMC_ClienteDashboard__numero">${KSMC_totalPrestado.toFixed(2)}</span><span className="KSMC_ClienteDashboard__label">Total Prestado</span></div>
        <div className="KSMC_ClienteDashboard__card"><span className="KSMC_ClienteDashboard__numero">${KSMC_pagado.toFixed(2)}</span><span className="KSMC_ClienteDashboard__label">Total Abonado</span></div>
        <div className="KSMC_ClienteDashboard__card KSMC_ClienteDashboard__card--pendiente"><span className="KSMC_ClienteDashboard__numero">${KSMC_pendiente.toFixed(2)}</span><span className="KSMC_ClienteDashboard__label">Saldo Pendiente</span></div>
        <div className="KSMC_ClienteDashboard__card"><span className="KSMC_ClienteDashboard__numero">{KSMC_cuotasPendientes}</span><span className="KSMC_ClienteDashboard__label">Cuotas Pendientes</span></div>
      </div>

      <h2 className="KSMC_ClienteDashboard__subtitulo">Sus Prestamos</h2>
      <div className="KSMC_PrestamosTable__container">
        <table className="KSMC_PrestamosTable">
          <thead><tr><th>ID</th><th>Monto</th><th>Interes</th><th>Plazo</th><th>Valor Futuro</th><th>Estado</th></tr></thead>
          <tbody>
            {KSMC_prestamos.length === 0 && (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No registra prestamos activos</td></tr>
            )}
            {KSMC_prestamos.map(p => (
              <tr key={p.id_prestamo}>
                <td>{p.id_prestamo}</td>
                <td>${parseFloat(p.valor_prestado).toFixed(2)}</td>
                <td>{p.interes}%</td>
                <td>{p.tiempo}</td>
                <td>${parseFloat(p.valor_futuro).toFixed(2)}</td>
                <td><span className={`KSMC_PrestamosTable__estado KSMC_PrestamosTable__estado--${p.estado.replace(' ', '-')}`}>{p.estado}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PersonasPage({ KSMC_toast }) {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_form, KSMC_setForm] = useState({ identificacion: '', nombres: '', direccion: '', telefono: '', calificacion: '', rol: '', observacion: '', password: '' });
  const [KSMC_showForm, KSMC_setShowForm] = useState(false);
  const KSMC_setMsg = (msg) => {
    if (!msg) return;
    let titulo = 'Notificación';
    if (msg.tipo === 'exito') {
      if (msg.texto.toLowerCase().includes('crea')) titulo = 'Cliente Registrado';
      else if (msg.texto.toLowerCase().includes('actua')) titulo = 'Cliente Actualizado';
      else if (msg.texto.toLowerCase().includes('elimina')) titulo = 'Cliente Eliminado';
      else titulo = 'Operación Exitosa';
    } else {
      titulo = 'Error en Personas';
    }
    KSMC_toast(msg.tipo, titulo, msg.texto, 'personas');
  };
  const KSMC_msg = null;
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

  const KSMC_change = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (name === 'identificacion' || name === 'telefono') {
      finalValue = value.replace(/\D/g, ''); // numbers only
    } else if (name === 'nombres') {
      finalValue = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''); // letters and spaces only
    }
    KSMC_setForm({ ...KSMC_form, [name]: finalValue });
  };

  const KSMC_resetForm = () => KSMC_setForm({ identificacion: '', nombres: '', direccion: '', telefono: '', calificacion: '', rol: '', observacion: '', password: '' });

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
                <select name="calificacion" value={KSMC_form.calificacion} onChange={KSMC_change} className="KSMC_Select">
                  <option value="">Sin Calificar</option>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                    <option key={num} value={num.toString()}>{num}</option>
                  ))}
                </select>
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
            <div className="KSMC_PrestamosForm__grupo">
              <label className="KSMC_Label">Contrasena de Acceso</label>
              <input name="password" type="password" value={KSMC_form.password} onChange={KSMC_change} className="KSMC_Input" placeholder={KSMC_editId ? 'Dejar en blanco para no cambiar' : 'Asigne una contrasena'} />
            </div>
            <div className="KSMC_PrestamosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => { KSMC_setShowForm(false); KSMC_setEditId(null); KSMC_resetForm(); }}>Cancelar</button>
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
            <tr><th>ID</th><th>Identificacion</th><th>Nombres</th><th>Telefono</th><th>Rol</th><th>Calificación</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {KSMC_filtered.map((p) => (
              <tr key={p.id_persona}>
                <td>{p.id_persona}</td>
                <td>{p.identificacion}</td>
                <td>{p.nombres}</td>
                <td>{p.telefono}</td>
                <td><span className={`KSMC_PrestamosTable__rol KSMC_PrestamosTable__rol--${p.rol.toLowerCase()}`}>{p.rol}</span></td>
                <td>{p.calificacion || '-'}</td>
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

function PrestamosPage({ KSMC_toast, KSMC_puedeCrear, KSMC_soloLectura }) {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_form, KSMC_setForm] = useState({ persona: '', fiador: '', valor_prestado: '', interes: '', tiempo: '', tipo: 'mensual', fecha_prestamo: new Date().toISOString().split('T')[0] });
  const [KSMC_showForm, KSMC_setShowForm] = useState(false);
  const KSMC_setMsg = (msg) => {
    if (!msg) return;
    let titulo = 'Notificación';
    if (msg.tipo === 'exito') {
      if (msg.texto.toLowerCase().includes('crea')) titulo = 'Préstamo Otorgado';
      else if (msg.texto.toLowerCase().includes('actua') || msg.texto.toLowerCase().includes('estado')) titulo = 'Crédito Modificado';
      else titulo = 'Operación Exitosa';
    } else {
      titulo = 'Error en Préstamos';
    }
    KSMC_toast(msg.tipo, titulo, msg.texto, 'prestamos');
  };
  const KSMC_msg = null;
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
        {KSMC_puedeCrear && (
          <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setShowForm(!KSMC_showForm)}>+ Nuevo Prestamo</button>
        )}
      </div>
      {KSMC_msg && <div className={`KSMC_PrestamosPage__mensaje KSMC_PrestamosPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      <div style={{ marginBottom: '20px', maxWidth: '350px' }}>
        <input className="KSMC_Input" placeholder="Buscar por nombre de cliente o fiador..." value={KSMC_busqueda} onChange={(e) => KSMC_setBusqueda(e.target.value)} />
      </div>
      {KSMC_puedeCrear && KSMC_showForm && (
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

function CuotasPage({ KSMC_toast, KSMC_soloLectura }) {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const KSMC_setMsg = (msg) => {
    if (!msg) return;
    let titulo = 'Notificación';
    if (msg.tipo === 'exito') {
      titulo = 'Abono Recibido';
    } else {
      titulo = 'Error de Cuota';
    }
    KSMC_toast(msg.tipo, titulo, msg.texto, 'cuotas');
  };
  const KSMC_msg = null;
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
                  {(c.estado === 'pendiente' || c.estado === 'vencida') && !KSMC_soloLectura && <button className="KSMC_Button KSMC_Button--exito KSMC_Button--pequeno" onClick={() => KSMC_pagar(c.id_cuota)}>Pagar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PagosPage({ KSMC_toast, KSMC_soloLectura }) {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const KSMC_setMsg = (msg) => {
    if (!msg) return;
    let titulo = 'Notificación';
    if (msg.tipo === 'exito') {
      titulo = 'Pago Recibido';
    } else {
      titulo = 'Error de Pago';
    }
    KSMC_toast(msg.tipo, titulo, msg.texto, 'pagos');
  };
  const KSMC_msg = null;
  const [KSMC_recibo, KSMC_setRecibo] = useState(null);
  const [KSMC_busqueda, KSMC_setBusqueda] = useState('');
  const [KSMC_prestamoSeleccionado, KSMC_setPrestamoSeleccionado] = useState(null);

  useEffect(() => {
    KSMC_get('/KSMC-cuotas').then(d => KSMC_setData(d)).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_cambiarEstado = async (id, nuevoEstado) => {
    try {
      if (nuevoEstado === 'pagada') {
        await KSMC_post(`/KSMC-cuotas/${id}/pagar`);
      } else {
        await KSMC_put(`/KSMC-cuotas/${id}`, { KSMC_estado: nuevoEstado });
      }
      KSMC_setMsg({ tipo: 'exito', texto: 'Estado de cuota actualizado' });
      
      const fresca = await KSMC_get('/KSMC-cuotas');
      KSMC_setData(fresca);
      
      // Update modal info if selected
      if (KSMC_prestamoSeleccionado) {
        const targetPrestamoId = KSMC_prestamoSeleccionado.prestamoId;
        const updatedLoanCuotas = fresca.filter(c => c.prestamo === targetPrestamoId || c.id_prestamo === targetPrestamoId);
        const pagadasCount = updatedLoanCuotas.filter(c => c.estado === 'pagada').length;
        KSMC_setPrestamoSeleccionado({
          ...KSMC_prestamoSeleccionado,
          pagadasCount,
          cuotas: updatedLoanCuotas
        });
      }
    } catch (e) {
      KSMC_setMsg({ tipo: 'error', texto: e.message });
    }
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

  const groupedLoansMap = {};
  KSMC_data.forEach(c => {
    const pId = c.prestamo || c.id_prestamo;
    if (!groupedLoansMap[pId]) {
      groupedLoansMap[pId] = {
        prestamoId: pId,
        nombrePersona: c.nombre_persona,
        totalCuotas: 0,
        pagadasCount: 0,
        cuotas: []
      };
    }
    groupedLoansMap[pId].totalCuotas += 1;
    if (c.estado === 'pagada') {
      groupedLoansMap[pId].pagadasCount += 1;
    }
    groupedLoansMap[pId].cuotas.push(c);
  });

  const groupedLoans = Object.values(groupedLoansMap).filter(l => 
    l.nombrePersona.toLowerCase().includes(KSMC_busqueda.toLowerCase())
  );

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando...</div>;

  return (
    <div className="KSMC_PagosPage">
      <h1 className="KSMC_PagosPage__titulo">Registro y Control de Pagos</h1>
      {KSMC_msg && <div className={`KSMC_PagosPage__mensaje KSMC_PagosPage__mensaje--${KSMC_msg.tipo}`}>{KSMC_msg.texto}</div>}
      
      <div style={{ marginBottom: '20px', maxWidth: '350px' }}>
        <input className="KSMC_Input" placeholder="Buscar por nombre de persona..." value={KSMC_busqueda} onChange={(e) => KSMC_setBusqueda(e.target.value)} />
      </div>

      <div className="KSMC_PagosPage__resumen">
        <div className="KSMC_PagosPage__card"><span className="KSMC_PagosPage__card-numero">${recaudado.toFixed(2)}</span><span className="KSMC_PagosPage__card-label">Total Recaudado</span></div>
        <div className="KSMC_PagosPage__card"><span className="KSMC_PagosPage__card-numero">{pendientes.length}</span><span className="KSMC_PagosPage__card-label">Cuotas Pendientes</span></div>
      </div>

      <div className="KSMC_PagosTable__container">
        <table className="KSMC_PagosTable">
          <thead>
            <tr>
              <th>ID Préstamo</th>
              <th>Persona / Cliente</th>
              <th>Cuotas Pagadas / Total</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {groupedLoans.map(l => (
              <tr key={l.prestamoId}>
                <td>{l.prestamoId}</td>
                <td>{l.nombrePersona}</td>
                <td>
                  <strong>{l.pagadasCount}</strong> de {l.totalCuotas} pagadas
                </td>
                <td>
                  <button 
                    className="KSMC_Button KSMC_Button--primario KSMC_Button--pequeno" 
                    onClick={() => KSMC_setPrestamoSeleccionado(l)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    👁️ Ver Cuotas
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Detalle de Cuotas */}
      {KSMC_prestamoSeleccionado && (
        <div className="KSMC_Modal__overlay" onClick={() => KSMC_setPrestamoSeleccionado(null)}>
          <div className="KSMC_Modal__contenido" onClick={e => e.stopPropagation()} style={{ maxWidth: '650px', width: '95%', padding: '24px' }}>
            <div className="KSMC_Modal__encabezado" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--KSMC_color-borde)', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2 className="KSMC_PagosPage__subtitulo" style={{ margin: 0 }}>Cuotas del Préstamo #{KSMC_prestamoSeleccionado.prestamoId}</h2>
              <button className="KSMC_Modal__cerrar" onClick={() => KSMC_setPrestamoSeleccionado(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--KSMC_color-texto-claro)' }}>×</button>
            </div>
            
            <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <p><strong>Cliente:</strong> {KSMC_prestamoSeleccionado.nombrePersona}</p>
              <p><strong>Estado Actual:</strong> {KSMC_prestamoSeleccionado.pagadasCount} de {KSMC_prestamoSeleccionado.totalCuotas} cuotas pagadas</p>
            </div>

            <div className="KSMC_PagosTable__container" style={{ maxHeight: '350px', overflowY: 'auto' }}>
              <table className="KSMC_PagosTable">
                <thead>
                  <tr>
                    <th>Nro Cuota</th>
                    <th>Vencimiento</th>
                    <th>Valor</th>
                    <th>Estado</th>
                    <th>Acción / Recibo</th>
                    <th>Cambiar Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {KSMC_prestamoSeleccionado.cuotas.sort((a,b) => a.nro_cuota - b.nro_cuota).map(cuota => (
                    <tr key={cuota.id_cuota}>
                      <td>Cuota #{cuota.nro_cuota}</td>
                      <td>{new Date(cuota.fecha_pago).toLocaleDateString()}</td>
                      <td>${parseFloat(cuota.valor).toFixed(2)}</td>
                      <td>
                        <span className={`KSMC_PagosTable__estado KSMC_PagosTable__estado--${cuota.estado}`}>
                          {cuota.estado}
                        </span>
                      </td>
                      <td>
                        {cuota.estado === 'pagada' ? (
                          <button 
                            className="KSMC_Button KSMC_Button--secundario KSMC_Button--pequeno"
                            onClick={() => KSMC_verRecibo(cuota.id_cuota)}
                          >
                            Recibo
                          </button>
                        ) : '-'}
                      </td>
                      <td>
                        {!KSMC_soloLectura && (
                          <select
                            value={cuota.estado}
                            onChange={(e) => KSMC_cambiarEstado(cuota.id_cuota, e.target.value)}
                            className="KSMC_Select"
                            style={{ padding: '4px 8px', fontSize: '0.85rem', width: 'auto' }}
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="vencida">Vencida</option>
                            <option value="pagada">Pagada</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Recibo modal */}
      {KSMC_recibo && (
        <div className="KSMC_Modal__overlay" onClick={() => KSMC_setRecibo(null)}>
          <div className="KSMC_Recibo" id="KSMC_Recibo" onClick={e => e.stopPropagation()}>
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
        </div>
      )}
    </div>
  );
}

function MovimientosPage({ KSMC_toast }) {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const KSMC_setMsg = (msg) => {
    if (!msg) return;
    let titulo = 'Notificación';
    if (msg.tipo === 'exito') {
      titulo = 'Caja Actualizada';
    } else {
      titulo = 'Error de Caja';
    }
    KSMC_toast(msg.tipo, titulo, msg.texto, 'movimientos');
  };
  const KSMC_msg = null;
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

function GastosPage({ KSMC_toast }) {
  const [KSMC_data, KSMC_setData] = useState([]);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const KSMC_setMsg = (msg) => {
    if (!msg) return;
    let titulo = 'Notificación';
    if (msg.tipo === 'exito') {
      if (msg.texto.toLowerCase().includes('elimina')) titulo = 'Gasto Anulado';
      else titulo = 'Gasto Registrado';
    } else {
      titulo = 'Error en Gastos';
    }
    KSMC_toast(msg.tipo, titulo, msg.texto, 'gastos');
  };
  const KSMC_msg = null;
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
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);

  // PDF report state variables
  const [KSMC_pdfTipo, KSMC_setPdfTipo] = useState('diario');
  const [KSMC_pdfFecha, KSMC_setPdfFecha] = useState(new Date().toISOString().split('T')[0]);
  const [KSMC_pdfUsuarioId, KSMC_setPdfUsuarioId] = useState('');
  const [KSMC_usuarios, KSMC_setUsuarios] = useState([]);
  const [KSMC_reporteActivo, KSMC_setReporteActivo] = useState('resumen');

  const KSMC_tiposReporte = [
    { tipo: 'diario', etiqueta: 'Reporte Diario', icono: '📅', descripcion: 'Operaciones de un dia' },
    { tipo: 'semanal', etiqueta: 'Reporte Semanal', icono: '🗓️', descripcion: 'Semana seleccionada' },
    { tipo: 'mensual', etiqueta: 'Reporte Mensual', icono: '📆', descripcion: 'Mes seleccionado' },
    { tipo: 'anual', etiqueta: 'Reporte Anual', icono: '📊', descripcion: 'Ano seleccionado' },
    { tipo: 'usuario', etiqueta: 'Por Cliente', icono: '👤', descripcion: 'Consolidado del cliente' }
  ];

  useEffect(() => {
    const KSMC_fechaInicio = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const KSMC_fechaFin = new Date().toISOString().split('T')[0];
    Promise.all([
      KSMC_get('/KSMC-reportes/resumen'),
      KSMC_get(`/KSMC-reportes/flujo-caja?KSMC_fechaInicio=${KSMC_fechaInicio}&KSMC_fechaFin=${KSMC_fechaFin}`),
      KSMC_get('/KSMC-reportes/mora'),
      KSMC_get('/KSMC-personas')
    ]).then(([r, f, m, p]) => {
      KSMC_setResumen(r);
      KSMC_setFlujo(f);
      KSMC_setMora(m);
      KSMC_setUsuarios(p.filter(x => x.rol === 'Cliente'));
    }).catch(() => {}).finally(() => KSMC_setLoading(false));
  }, []);

  const KSMC_seleccionarTipo = (KSMC_tipo) => {
    KSMC_setPdfTipo(KSMC_tipo);
    if (KSMC_tipo === 'mensual') {
      KSMC_setPdfFecha(new Date().toISOString().substring(0, 7));
    } else if (KSMC_tipo === 'anual') {
      KSMC_setPdfFecha(new Date().getFullYear().toString());
    } else {
      KSMC_setPdfFecha(new Date().toISOString().split('T')[0]);
    }
  };

  const KSMC_descargarTipo = (KSMC_tipo) => {
    if (KSMC_tipo === 'usuario') {
      if (!KSMC_pdfUsuarioId) {
        alert('Por favor seleccione un cliente');
        return;
      }
    } else if (!KSMC_pdfFecha) {
      alert('Por favor seleccione una fecha');
      return;
    }
    let url = `/api/KSMC-reportes/pdf?KSMC_tipo=${KSMC_tipo}`;
    if (KSMC_tipo === 'usuario') {
      url += `&KSMC_usuarioId=${KSMC_pdfUsuarioId}`;
    } else {
      url += `&KSMC_fecha=${KSMC_pdfFecha}`;
    }
    KSMC_descargarBlob(url);
  };

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando reportes...</div>;

  return (
    <div className="KSMC_ReportesPage">
      <h1 className="KSMC_ReportesPage__titulo">Reportes</h1>

      <h2 className="KSMC_ReportesPage__seccion-titulo">Reportes en Pantalla</h2>
      <div className="KSMC_ReportesPage__opciones">
        {[
          { key: 'resumen', etiqueta: 'Resumen General', icono: '📈', desc: 'Indicadores globales del sistema' },
          { key: 'flujo', etiqueta: 'Flujo de Caja', icono: '💰', desc: 'Ingresos, egresos y gastos' },
          { key: 'mora', etiqueta: 'Creditos en Mora', icono: '⚠️', desc: 'Cartera vencida y en riesgo' }
        ].map((KSMC_op) => (
          <button
            key={KSMC_op.key}
            type="button"
            className={`KSMC_ReportesPage__opcion ${KSMC_reporteActivo === KSMC_op.key ? 'KSMC_ReportesPage__opcion--activa' : ''}`}
            onClick={() => KSMC_setReporteActivo(KSMC_op.key)}
          >
            <span className="KSMC_ReportesPage__opcion-icono">{KSMC_op.icono}</span>
            <span className="KSMC_ReportesPage__opcion-titulo">{KSMC_op.etiqueta}</span>
            <span className="KSMC_ReportesPage__opcion-desc">{KSMC_op.desc}</span>
          </button>
        ))}
      </div>

      <div className="KSMC_ReportesPage__panel-pdf">
          <h2 className="KSMC_ReportesPage__subtitulo">Descargar Reportes PDF</h2>
          <p className="KSMC_ReportesPage__ayuda">Seleccione el tipo de reporte y luego descarguelo en PDF.</p>
          <div className="KSMC_ReportesPage__tarjetas-pdf">
            {KSMC_tiposReporte.map((KSMC_op) => {
              const KSMC_activa = KSMC_pdfTipo === KSMC_op.tipo;
              return (
                <div
                  key={KSMC_op.tipo}
                  className={`KSMC_ReportesPage__tarjeta-pdf ${KSMC_activa ? 'KSMC_ReportesPage__tarjeta-pdf--activa' : ''}`}
                  onClick={() => KSMC_seleccionarTipo(KSMC_op.tipo)}
                >
                  <div className="KSMC_ReportesPage__tarjeta-icono">{KSMC_op.icono}</div>
                  <h3 className="KSMC_ReportesPage__tarjeta-titulo">{KSMC_op.etiqueta}</h3>
                  <p className="KSMC_ReportesPage__tarjeta-desc">{KSMC_op.descripcion}</p>
                  {KSMC_activa && (
                    <div className="KSMC_ReportesPage__tarjeta-cuerpo" onClick={(e) => e.stopPropagation()}>
                      {KSMC_op.tipo === 'usuario' ? (
                        <select
                          className="KSMC_Select"
                          value={KSMC_pdfUsuarioId}
                          onChange={(e) => KSMC_setPdfUsuarioId(e.target.value)}
                          required
                        >
                          <option value="">Seleccionar cliente</option>
                          {KSMC_usuarios.map((u) => (
                            <option key={u.id_persona} value={u.id_persona}>{u.nombres}</option>
                          ))}
                        </select>
                      ) : KSMC_op.tipo === 'mensual' ? (
                        <input
                          type="month"
                          className="KSMC_Input"
                          value={KSMC_pdfFecha}
                          onChange={(e) => KSMC_setPdfFecha(e.target.value)}
                          required
                        />
                      ) : KSMC_op.tipo === 'anual' ? (
                        <select
                          className="KSMC_Select"
                          value={KSMC_pdfFecha}
                          onChange={(e) => KSMC_setPdfFecha(e.target.value)}
                          required
                        >
                          {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="date"
                          className="KSMC_Input"
                          value={KSMC_pdfFecha}
                          onChange={(e) => KSMC_setPdfFecha(e.target.value)}
                          required
                        />
                      )}
                      <button
                        type="button"
                        className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano KSMC_ReportesPage__tarjeta-boton"
                        onClick={() => KSMC_descargarTipo(KSMC_op.tipo)}
                      >
                        Descargar PDF
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      {KSMC_reporteActivo === 'resumen' && (
        <div className="KSMC_ReportesPage__panel">
          <h2 className="KSMC_ReportesPage__subtitulo">Resumen General</h2>
          {KSMC_resumen ? (
            <div className="KSMC_ReportesPage__grid">
              <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--azul"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_totalPrestado.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Total Prestado</span></div>
              <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--verde"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_totalRecaudado.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Total Recaudado</span></div>
              <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--amarillo"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_carteraPendiente.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Cartera Pendiente</span></div>
              <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--rojo"><span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_carteraVencida.toFixed(2)}</span><span className="KSMC_ReportesPage__card-label">Cartera Vencida</span></div>
              <div className="KSMC_ReportesPage__card"><span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosActivos}</span><span className="KSMC_ReportesPage__card-label">Activos</span></div>
              <div className="KSMC_ReportesPage__card"><span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosEnMora}</span><span className="KSMC_ReportesPage__card-label">En Mora</span></div>
              <div className="KSMC_ReportesPage__card"><span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosFinalizados}</span><span className="KSMC_ReportesPage__card-label">Finalizados</span></div>
            </div>
          ) : <p className="KSMC_ReportesPage__vacio">No hay datos disponibles</p>}
        </div>
      )}
      {KSMC_reporteActivo === 'flujo' && (
        <div className="KSMC_ReportesPage__panel">
          <h2 className="KSMC_ReportesPage__subtitulo">Flujo de Caja</h2>
          {KSMC_flujo ? (
            <div className="KSMC_ReportesPage__flujo">
              <div className="KSMC_ReportesPage__flujo-grid">
                <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--ingreso"><span>Ingresos</span><strong>${KSMC_flujo.KSMC_ingresos.toFixed(2)}</strong></div>
                <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--egreso"><span>Egresos</span><strong>${KSMC_flujo.KSMC_egresos.toFixed(2)}</strong></div>
                <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--gasto"><span>Gastos</span><strong>${KSMC_flujo.KSMC_gastos.toFixed(2)}</strong></div>
                <div className={`KSMC_ReportesPage__flujo-item ${KSMC_flujo.KSMC_balance >= 0 ? 'KSMC_ReportesPage__flujo-item--positivo' : 'KSMC_ReportesPage__flujo-item--negativo'}`}><span>Balance</span><strong>${KSMC_flujo.KSMC_balance.toFixed(2)}</strong></div>
              </div>
            </div>
          ) : <p className="KSMC_ReportesPage__vacio">No hay datos disponibles</p>}
        </div>
      )}
      {KSMC_reporteActivo === 'mora' && (
        <div className="KSMC_ReportesPage__panel">
          <h2 className="KSMC_ReportesPage__subtitulo">Creditos en Mora</h2>
          {KSMC_mora.length > 0 ? (
            <div className="KSMC_ReportesPage__mora-grid">
              {KSMC_mora.map(c => (
                <div key={c.id_prestamo} className="KSMC_ReportesPage__mora-card">
                  <p><strong>{c.nombre_persona}</strong></p>
                  <p>Prestado: ${parseFloat(c.valor_prestado).toFixed(2)}</p>
                  <p>Futuro: ${parseFloat(c.valor_futuro).toFixed(2)}</p>
                </div>
              ))}
            </div>
          ) : <p className="KSMC_ReportesPage__vacio">No hay creditos en mora</p>}
        </div>
      )}
    </div>
  );
}

function DashboardPage() {
  const [KSMC_data, KSMC_setData] = useState(null);
  const [KSMC_loading, KSMC_setLoading] = useState(true);
  const [KSMC_error, KSMC_setError] = useState(null);

  useEffect(() => {
    KSMC_get('/KSMC-reportes/dashboard')
      .then(d => {
        KSMC_setData(d);
      })
      .catch(e => {
        KSMC_setError(e.message);
      })
      .finally(() => {
        KSMC_setLoading(false);
      });
  }, []);

  if (KSMC_loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando datos del Dashboard...</div>;
  if (KSMC_error) return <div style={{ padding: '40px', color: 'red', textAlign: 'center' }}>Error: {KSMC_error}</div>;
  if (!KSMC_data) return <div style={{ padding: '40px', textAlign: 'center' }}>No hay datos disponibles</div>;

  const { KSMC_carteraEstado, KSMC_riesgoCalificacion, KSMC_mensuales, KSMC_kpis } = KSMC_data;

  // calculations for Donut
  const totalCapital = KSMC_carteraEstado.reduce((s, c) => s + c.total_capital, 0);
  const r = 55;
  const circ = 2 * Math.PI * r;
  let accumulatedPercent = 0;
  const colors = {
    'activo': '#3182ce',
    'en mora': '#e53e3e',
    'finalizado': '#38a169'
  };

  const segments = KSMC_carteraEstado.map(c => {
    const percent = totalCapital > 0 ? c.total_capital / totalCapital : 0;
    const strokeLength = percent * circ;
    const strokeOffset = circ - (accumulatedPercent * circ) + (circ * 0.25);
    accumulatedPercent += percent;
    return {
      estado: c.estado,
      percent: percent * 100,
      total: c.total_capital,
      strokeDasharray: `${strokeLength} ${circ}`,
      strokeDashoffset: strokeOffset,
      color: colors[c.estado] || '#718096'
    };
  });

  const moraData = KSMC_carteraEstado.find(x => x.estado === 'en mora') || { total_capital: 0 };
  const moraRate = totalCapital > 0 ? (moraData.total_capital / totalCapital) * 100 : 0;

  // calculations for monthly bar chart
  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    last6Months.push(d.toISOString().substring(0, 7));
  }

  const chartData = last6Months.map(m => {
    const ingVal = (KSMC_mensuales.ingresos.find(x => x.mes === m) || { total: 0 }).total;
    const egrVal = (KSMC_mensuales.egresos.find(x => x.mes === m) || { total: 0 }).total;
    const gasVal = (KSMC_mensuales.gastos.find(x => x.mes === m) || { total: 0 }).total;
    return {
      mes: m,
      ingresos: ingVal,
      egresos: egrVal,
      gastos: gasVal
    };
  });

  const maxVal = Math.max(...chartData.flatMap(d => [d.ingresos, d.egresos, d.gastos]), 100);

  // calculations for risk rating (1 to 10 scale)
  const riskGroups = {
    'Riesgo Bajo (8-10)': 0,
    'Riesgo Medio (5-7)': 0,
    'Riesgo Alto (1-4)': 0,
    'Sin Calificar': 0
  };

  KSMC_riesgoCalificacion.forEach(r => {
    const val = parseInt(r.calificacion);
    if (!isNaN(val)) {
      if (val >= 8) {
        riskGroups['Riesgo Bajo (8-10)'] += r.total_pendiente;
      } else if (val >= 5) {
        riskGroups['Riesgo Medio (5-7)'] += r.total_pendiente;
      } else {
        riskGroups['Riesgo Alto (1-4)'] += r.total_pendiente;
      }
    } else {
      riskGroups['Sin Calificar'] += r.total_pendiente;
    }
  });

  const sortedRiesgo = [
    { grupo: 'Riesgo Alto (1-4)', total_pendiente: riskGroups['Riesgo Alto (1-4)'], color: '#e53e3e' },
    { grupo: 'Riesgo Medio (5-7)', total_pendiente: riskGroups['Riesgo Medio (5-7)'], color: '#d69e2e' },
    { grupo: 'Riesgo Bajo (8-10)', total_pendiente: riskGroups['Riesgo Bajo (8-10)'], color: '#38a169' },
    { grupo: 'Sin Calificar', total_pendiente: riskGroups['Sin Calificar'], color: '#718096' }
  ];

  const totalPending = sortedRiesgo.reduce((s, r) => s + r.total_pendiente, 0);
  const highRiskDebt = riskGroups['Riesgo Alto (1-4)'] + riskGroups['Sin Calificar'];
  const highRiskPercent = totalPending > 0 ? (highRiskDebt / totalPending) * 100 : 0;

  const getMesLabel = (mesStr) => {
    const [year, month] = mesStr.split('-');
    const nombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${nombres[parseInt(month) - 1]}`;
  };

  const lastMonth = chartData[5];
  const lastMonthBalance = lastMonth.ingresos - lastMonth.egresos - lastMonth.gastos;

  return (
    <div className="KSMC_DashboardPage">
      <h1 className="KSMC_DashboardPage__titulo">Dashboard de Control Financiero</h1>

      {/* KPI Cards */}
      <div className="KSMC_DashboardPage__kpis-grid">
        <div className="KSMC_DashboardPage__kpi-card">
          <div className="KSMC_DashboardPage__kpi-icon KSMC_DashboardPage__kpi-icon--riesgo">⚠️</div>
          <div className="KSMC_DashboardPage__kpi-content">
            <span className="KSMC_DashboardPage__kpi-label">Capital en Riesgo (Mora)</span>
            <span className="KSMC_DashboardPage__kpi-valor">${KSMC_kpis.totalEnRiesgo.toFixed(2)}</span>
          </div>
        </div>
        <div className="KSMC_DashboardPage__kpi-card">
          <div className="KSMC_DashboardPage__kpi-icon KSMC_DashboardPage__kpi-icon--eficiencia">📈</div>
          <div className="KSMC_DashboardPage__kpi-content">
            <span className="KSMC_DashboardPage__kpi-label">Eficiencia de Recaudo</span>
            <span className="KSMC_DashboardPage__kpi-valor">{KSMC_kpis.eficienciaRecaudo.toFixed(1)}%</span>
          </div>
        </div>
        <div className="KSMC_DashboardPage__kpi-card">
          <div className="KSMC_DashboardPage__kpi-icon KSMC_DashboardPage__kpi-icon--balance">💼</div>
          <div className="KSMC_DashboardPage__kpi-content">
            <span className="KSMC_DashboardPage__kpi-label">Balance Neto de Caja</span>
            <span className="KSMC_DashboardPage__kpi-valor" style={{ color: KSMC_kpis.balanceDisponible >= 0 ? '#38a169' : '#e53e3e' }}>
              ${KSMC_kpis.balanceDisponible.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="KSMC_DashboardPage__charts-grid">
        {/* Chart 1: Donut Portfolio Health */}
        <div className="KSMC_DashboardPage__chart-container">
          <h2 className="KSMC_DashboardPage__subtitulo">Salud de la Cartera de Préstamos</h2>
          <div className="KSMC_DonutChart__wrapper">
            <div className="KSMC_DonutChart__svg-container">
              <svg width="180" height="180" viewBox="0 0 180 180">
                {segments.map((seg, idx) => (
                  <circle
                    key={idx}
                    cx="90"
                    cy="90"
                    r={r}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                    style={{ transformOrigin: 'center', transition: 'stroke-dashoffset 0.6s ease' }}
                  />
                ))}
              </svg>
              <div className="KSMC_DonutChart__center-text">
                <span className="KSMC_DonutChart__center-value">${totalCapital.toLocaleString('es-ES', { maximumFractionDigits: 0 })}</span>
                <span className="KSMC_DonutChart__center-label">Capital Total</span>
              </div>
            </div>
            
            <div className="KSMC_DonutChart__legend">
              {segments.map((seg, idx) => (
                <div className="KSMC_DonutChart__legend-item" key={idx}>
                  <div className="KSMC_DonutChart__color-indicator" style={{ backgroundColor: seg.color }} />
                  <span>
                    <strong>{seg.estado.toUpperCase()}:</strong> ${seg.total.toFixed(0)} ({seg.percent.toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="KSMC_DashboardPage__chart-decision">
            {moraRate > 10 ? (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--danger">
                <span className="KSMC_DashboardPage__banner-title">Mora Crítica ({moraRate.toFixed(1)}%)</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  La mora supera el límite seguro del 10%. <strong>Decisión requerida:</strong> Congelar la aprobación de nuevos préstamos de inmediato y reasignar cobradores para campañas agresivas de cobro.
                </span>
              </div>
            ) : moraRate > 5 ? (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--warning">
                <span className="KSMC_DashboardPage__banner-title">Mora Elevada ({moraRate.toFixed(1)}%)</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  La mora está en zona de advertencia. <strong>Decisión sugerida:</strong> Exigir fiador con propiedad raíz para nuevos créditos y acortar plazos de pago.
                </span>
              </div>
            ) : (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--success">
                <span className="KSMC_DashboardPage__banner-title">Cartera Estable ({moraRate.toFixed(1)}%)</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  Nivel de mora bajo control. <strong>Decisión sugerida:</strong> Mantener políticas actuales y evaluar expansión controlada de cartera.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Chart 3: Risk rating exposure */}
        <div className="KSMC_DashboardPage__chart-container">
          <h2 className="KSMC_DashboardPage__subtitulo">Exposición de Riesgo por Calificación</h2>
          <div className="KSMC_RiskProgress__list">
            {sortedRiesgo.map((r, idx) => {
              const pct = totalPending > 0 ? (r.total_pendiente / totalPending) * 100 : 0;
              return (
                <div className="KSMC_RiskProgress__item" key={idx}>
                  <div className="KSMC_RiskProgress__header">
                    <span className="KSMC_RiskProgress__label">{r.grupo}</span>
                    <span className="KSMC_RiskProgress__value">${r.total_pendiente.toFixed(2)} ({pct.toFixed(1)}%)</span>
                  </div>
                  <div className="KSMC_RiskProgress__bar-bg">
                    <div 
                      className="KSMC_RiskProgress__bar-fill" 
                      style={{ width: `${pct}%`, backgroundColor: r.color }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="KSMC_DashboardPage__chart-decision">
            {highRiskPercent > 30 ? (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--danger">
                <span className="KSMC_DashboardPage__banner-title">Riesgo por Calificaciones ({highRiskPercent.toFixed(1)}%)</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  Más del 30% de la deuda está en clientes con calificación menor a 5 o Sin Calificar. <strong>Decisión requerida:</strong> Suspender aprobaciones a clientes con calificación baja (menores a 5) y exigir fiador de bajo riesgo.
                </span>
              </div>
            ) : (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--success">
                <span className="KSMC_DashboardPage__banner-title">Riesgo Distribuido ({highRiskPercent.toFixed(1)}%)</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  La mayoría del capital pendiente está en manos de clientes con excelente calificación (8-10). <strong>Decisión sugerida:</strong> Fidelizar clientes VIP ofreciendo tasas preferenciales para calificaciones mayores o iguales a 8.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Cash Flow (full width) */}
        <div className="KSMC_DashboardPage__chart-container KSMC_DashboardPage__chart-container--full">
          <h2 className="KSMC_DashboardPage__subtitulo">Tendencia Mensual de Flujo de Caja (Últimos 6 Meses)</h2>
          <div className="KSMC_BarChart__svg-wrapper">
            <svg width="100%" height="100%" viewBox="0 0 520 220" preserveAspectRatio="none">
              {/* Gridlines */}
              <line x1="50" y1="30" x2="500" y2="30" stroke="#f0f0f0" strokeWidth="1" />
              <line x1="50" y1="80" x2="500" y2="80" stroke="#f0f0f0" strokeWidth="1" />
              <line x1="50" y1="130" x2="500" y2="130" stroke="#f0f0f0" strokeWidth="1" />
              <line x1="50" y1="180" x2="500" y2="180" stroke="#cccccc" strokeWidth="1.5" />
              
              {/* Y Axis labels */}
              <text x="40" y="34" fontSize="8" textAnchor="end" fill="#718096">${maxVal.toFixed(0)}</text>
              <text x="40" y="109" fontSize="8" textAnchor="end" fill="#718096">${(maxVal/2).toFixed(0)}</text>
              <text x="40" y="184" fontSize="8" textAnchor="end" fill="#718096">$0</text>

              {/* Bars */}
              {chartData.map((d, i) => {
                const groupWidth = 430 / 6;
                const groupX = 60 + i * groupWidth;
                
                // Heights
                const hIng = (d.ingresos / maxVal) * 140;
                const hEgr = (d.egresos / maxVal) * 140;
                const hGas = (d.gastos / maxVal) * 140;

                // Y coordinates
                const yIng = 180 - hIng;
                const yEgr = 180 - hEgr;
                const yGas = 180 - hGas;

                return (
                  <g key={i}>
                    {/* Ingresos bar (Green) */}
                    <rect 
                      x={groupX + 5} 
                      y={yIng} 
                      width="14" 
                      height={hIng} 
                      fill="#38a169" 
                      className="KSMC_BarChart__bar"
                    >
                      <title>Ingresos: ${d.ingresos.toFixed(2)}</title>
                    </rect>

                    {/* Egresos bar (Disbursements, Blue) */}
                    <rect 
                      x={groupX + 22} 
                      y={yEgr} 
                      width="14" 
                      height={hEgr} 
                      fill="#e53e3e" 
                      className="KSMC_BarChart__bar"
                    >
                      <title>Préstamos: ${d.egresos.toFixed(2)}</title>
                    </rect>

                    {/* Gastos bar (Yellow) */}
                    <rect 
                      x={groupX + 39} 
                      y={yGas} 
                      width="14" 
                      height={hGas} 
                      fill="#d69e2e" 
                      className="KSMC_BarChart__bar"
                    >
                      <title>Gastos: ${d.gastos.toFixed(2)}</title>
                    </rect>

                    {/* Month Label */}
                    <text 
                      x={groupX + 29} 
                      y="196" 
                      fontSize="9" 
                      fontWeight="600" 
                      textAnchor="middle" 
                      fill="#2d3748"
                    >
                      {getMesLabel(d.mes)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          
          <div className="KSMC_BarChart__legend">
            <div className="KSMC_BarChart__legend-item">
              <span style={{ display: 'inline-block', width: 12, height: 12, backgroundColor: '#38a169', borderRadius: 2 }} />
              <span>Ingresos (Cobros)</span>
            </div>
            <div className="KSMC_BarChart__legend-item">
              <span style={{ display: 'inline-block', width: 12, height: 12, backgroundColor: '#e53e3e', borderRadius: 2 }} />
              <span>Egresos (Préstamos Desembolsados)</span>
            </div>
            <div className="KSMC_BarChart__legend-item">
              <span style={{ display: 'inline-block', width: 12, height: 12, backgroundColor: '#d69e2e', borderRadius: 2 }} />
              <span>Gastos Operativos</span>
            </div>
          </div>

          <div className="KSMC_DashboardPage__chart-decision" style={{ marginTop: '16px' }}>
            {lastMonthBalance < 0 ? (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--danger">
                <span className="KSMC_DashboardPage__banner-title">Déficit de Flujo de Caja (Último Mes)</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  Las salidas por préstamos (${lastMonth.egresos.toFixed(2)}) y gastos (${lastMonth.gastos.toFixed(2)}) superaron los cobros (${lastMonth.ingresos.toFixed(2)}). <strong>Decisión requerida:</strong> Detener desembolsos mayores a $1,000 temporalmente y recortar gastos operativos del mes corriente.
                </span>
              </div>
            ) : (
              <div className="KSMC_DashboardPage__banner KSMC_DashboardPage__banner--success">
                <span className="KSMC_DashboardPage__banner-title">Flujo Neto Positivo</span>
                <span className="KSMC_DashboardPage__banner-desc">
                  Los ingresos mensuales superaron los egresos. Superávit neto: +${lastMonthBalance.toFixed(2)}. <strong>Decisión sugerida:</strong> Reinvertir utilidades en préstamos a corto plazo (diarios/semanales) para maximizar la velocidad de retorno.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [KSMC_sesion, KSMC_setSesion] = useState(() => KSMC_cargarSesion());
  const [KSMC_modulo, KSMC_setModulo] = useState('dashboard');
  const [KSMC_toasts, KSMC_setToasts] = useState([]);

  useEffect(() => {
    KSMC_setOnNoAutorizado(() => KSMC_cerrarSesion());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const KSMC_cerrarSesion = () => {
    KSMC_limpiarSesion();
    KSMC_setSesion(null);
    KSMC_setModulo('dashboard');
  };

  const KSMC_iniciarSesion = (KSMC_token, KSMC_usuario) => {
    KSMC_guardarSesion(KSMC_token, KSMC_usuario);
    KSMC_setSesion({ token: KSMC_token, usuario: KSMC_usuario });
  };

  if (!KSMC_sesion) {
    return <LoginPage KSMC_alIniciar={KSMC_iniciarSesion} />;
  }

  const KSMC_usuario = KSMC_sesion.usuario;
  const KSMC_esCliente = KSMC_usuario.rol === 'Cliente';
  const KSMC_puedeCrearPrestamo = KSMC_usuario.rol === 'Administrador';
  const KSMC_soloLectura = KSMC_esCliente;
  const KSMC_modulosPermitidos = (KSMC_MODULOS_POR_ROL[KSMC_usuario.rol] || KSMC_MODULOS_POR_ROL.Cliente)
    .map(key => KSMC_MODULOS.find(m => m.key === key))
    .filter(Boolean);

  const KSMC_toast = (tipo, titulo, mensaje, modulo = 'default') => {
    const id = Date.now() + Math.random();
    const iconos = {
      dashboard: '📈',
      personas: '👤',
      prestamos: '💼',
      cuotas: '📅',
      pagos: '🧾',
      movimientos: '🔄',
      gastos: '📉',
      reportes: '📊',
      default: '🔔'
    };
    
    const nuevoToast = {
      id,
      tipo,
      titulo,
      mensaje,
      icono: iconos[modulo] || iconos.default
    };
    
    KSMC_setToasts(prev => [...prev, nuevoToast]);
    
    setTimeout(() => {
      KSMC_setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const KSMC_render = () => {
    switch (KSMC_modulo) {
      case 'dashboard': return KSMC_esCliente
        ? <ClienteDashboard KSMC_usuario={KSMC_usuario} />
        : <DashboardPage KSMC_toast={KSMC_toast} />;
      case 'personas': return <PersonasPage KSMC_toast={KSMC_toast} />;
      case 'prestamos': return <PrestamosPage KSMC_toast={KSMC_toast} KSMC_puedeCrear={KSMC_puedeCrearPrestamo} KSMC_soloLectura={KSMC_soloLectura} />;
      case 'cuotas': return <CuotasPage KSMC_toast={KSMC_toast} KSMC_soloLectura={KSMC_soloLectura} />;
      case 'pagos': return <PagosPage KSMC_toast={KSMC_toast} KSMC_soloLectura={KSMC_soloLectura} />;
      case 'movimientos': return <MovimientosPage KSMC_toast={KSMC_toast} />;
      case 'gastos': return <GastosPage KSMC_toast={KSMC_toast} />;
      case 'reportes': return <ReportesPage KSMC_toast={KSMC_toast} />;
      default: return KSMC_esCliente
        ? <ClienteDashboard KSMC_usuario={KSMC_usuario} />
        : <DashboardPage KSMC_toast={KSMC_toast} />;
    }
  };

  return (
    <div className="KSMC_PageLayout">
      <Sidebar
        KSMC_modulo={KSMC_modulo}
        KSMC_alCambiar={KSMC_setModulo}
        KSMC_modulos={KSMC_modulosPermitidos}
        KSMC_usuario={KSMC_usuario}
        KSMC_alCerrarSesion={KSMC_cerrarSesion}
      />
      <main className="KSMC_PageLayout__contenido">{KSMC_render()}</main>
      
      {/* Contenedor Global de Toasts */}
      <div className="KSMC_ToastContainer">
        {KSMC_toasts.map(t => (
          <div key={t.id} className={`KSMC_Toast KSMC_Toast--${t.tipo}`}>
            <div className="KSMC_Toast__icono">{t.icono}</div>
            <div className="KSMC_Toast__contenido">
              <div className="KSMC_Toast__titulo">{t.titulo}</div>
              <div className="KSMC_Toast__mensaje">{t.mensaje}</div>
            </div>
            <button className="KSMC_Toast__cerrar" onClick={() => KSMC_setToasts(prev => prev.filter(x => x.id !== t.id))}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
