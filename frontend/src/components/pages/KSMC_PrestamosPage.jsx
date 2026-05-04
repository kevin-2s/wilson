import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_PrestamosPage.css';

const KSMC_PrestamosPage = () => {
  const [KSMC_prestamos, KSMC_setPrestamos] = useState([]);
  const [KSMC_personas, KSMC_setPersonas] = useState([]);
  const [KSMC_fiadores, KSMC_setFiadores] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const [KSMC_formularioAbierto, KSMC_setFormularioAbierto] = useState(false);
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);
  const [KSMC_filtro, KSMC_setFiltro] = useState('');

  const [KSMC_formulario, KSMC_setFormulario] = useState({
    persona: '',
    fiador: '',
    valor_prestado: '',
    interes: '',
    tiempo: '',
    tipo: 'mensual',
    fecha_prestamo: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    KSMC_cargarDatos();
  }, []);

  const KSMC_cargarDatos = async () => {
    try {
      const [KSMC_prestamos, KSMC_personasData] = await Promise.all([
        KSMC_apiClient.KSMC_obtener('/KSMC-prestamos'),
        KSMC_apiClient.KSMC_obtener('/KSMC-personas')
      ]);
      KSMC_setPrestamos(KSMC_prestamos);
      KSMC_setPersonas(KSMC_personasData.filter((p) => p.rol === 'Cliente'));
      KSMC_setFiadores(KSMC_personasData);
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Error al cargar datos' });
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_alCambiar = (e) => {
    KSMC_setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const KSMC_valorFuturo = () => {
    const KSMC_valor = parseFloat(KSMC_formulario.valor_prestado) || 0;
    const KSMC_interes = parseFloat(KSMC_formulario.interes) || 0;
    return (KSMC_valor * (1 + KSMC_interes / 100)).toFixed(2);
  };

  const KSMC_valorCuota = () => {
    const KSMC_vf = parseFloat(KSMC_valorFuturo());
    const KSMC_tiempo = parseInt(KSMC_formulario.tiempo) || 1;
    return (KSMC_vf / KSMC_tiempo).toFixed(2);
  };

  const KSMC_alEnviar = async (e) => {
    e.preventDefault();

    if (!KSMC_formulario.persona || !KSMC_formulario.valor_prestado || !KSMC_formulario.interes || !KSMC_formulario.tiempo) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Complete los campos obligatorios' });
      return;
    }

    try {
      await KSMC_apiClient.KSMC_crear('/KSMC-prestamos', {
        persona: parseInt(KSMC_formulario.persona),
        fiador: KSMC_formulario.fiador ? parseInt(KSMC_formulario.fiador) : null,
        valor_prestado: parseFloat(KSMC_formulario.valor_prestado),
        interes: parseFloat(KSMC_formulario.interes),
        tiempo: parseInt(KSMC_formulario.tiempo),
        tipo: KSMC_formulario.tipo,
        fecha_prestamo: KSMC_formulario.fecha_prestamo
      });

      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Prestamo creado exitosamente' });
      KSMC_setFormulario({
        persona: '',
        fiador: '',
        valor_prestado: '',
        interes: '',
        tiempo: '',
        tipo: 'mensual',
        fecha_prestamo: new Date().toISOString().split('T')[0]
      });
      KSMC_setFormularioAbierto(false);
      KSMC_cargarDatos();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }

    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_cambiarEstado = async (KSMC_id, KSMC_nuevoEstado) => {
    try {
      const KSMC_prestamo = KSMC_prestamos.find((p) => p.id_prestamo === KSMC_id);
      await KSMC_apiClient.KSMC_actualizar(`/KSMC-prestamos/${KSMC_id}`, {
        fecha_prestamo: KSMC_prestamo.fecha_prestamo,
        interes: KSMC_prestamo.interes,
        tiempo: KSMC_prestamo.tiempo,
        valor_prestado: KSMC_prestamo.valor_prestado,
        valor_futuro: KSMC_prestamo.valor_futuro,
        tipo: KSMC_prestamo.tipo,
        fiador: KSMC_prestamo.fiador,
        estado: KSMC_nuevoEstado
      });
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: `Estado cambiado a ${KSMC_nuevoEstado}` });
      KSMC_cargarDatos();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_prestamosFiltrados = KSMC_filtro
    ? KSMC_prestamos.filter(
        (p) =>
          p.nombre_persona.toLowerCase().includes(KSMC_filtro.toLowerCase()) ||
          p.identificacion_persona.includes(KSMC_filtro)
      )
    : KSMC_prestamos;

  return (
    <div className="KSMC_PrestamosPage">
      <div className="KSMC_PrestamosPage__encabezado">
        <h1 className="KSMC_PrestamosPage__titulo">Gestion de Prestamos</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setFormularioAbierto(!KSMC_formularioAbierto)}>
          + Nuevo Prestamo
        </button>
      </div>

      {KSMC_mensaje && (
        <div className={`KSMC_PrestamosPage__mensaje KSMC_PrestamosPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}>
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      {KSMC_formularioAbierto && (
        <div className="KSMC_PrestamosPage__form-container">
          <form className="KSMC_PrestamosForm" onSubmit={KSMC_alEnviar}>
            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Cliente <span className="KSMC_Label__requerido">*</span></label>
                <select name="persona" value={KSMC_formulario.persona} onChange={KSMC_alCambiar} className="KSMC_Select" required>
                  <option value="">Seleccionar cliente</option>
                  {KSMC_personas.map((p) => (
                    <option key={p.id_persona} value={p.id_persona}>{p.nombres}</option>
                  ))}
                </select>
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Fiador (opcional)</label>
                <select name="fiador" value={KSMC_formulario.fiador} onChange={KSMC_alCambiar} className="KSMC_Select">
                  <option value="">Sin fiador</option>
                  {KSMC_fiadores.map((f) => (
                    <option key={f.id_persona} value={f.id_persona}>{f.nombres}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Monto <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" step="0.01" name="valor_prestado" value={KSMC_formulario.valor_prestado} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="0.00" required />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Interes % <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" step="0.01" name="interes" value={KSMC_formulario.interes} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="0.00" required />
              </div>
            </div>

            <div className="KSMC_PrestamosForm__fila">
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Plazo (cuotas) <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" name="tiempo" value={KSMC_formulario.tiempo} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="12" required />
              </div>
              <div className="KSMC_PrestamosForm__grupo">
                <label className="KSMC_Label">Tipo de cuota <span className="KSMC_Label__requerido">*</span></label>
                <select name="tipo" value={KSMC_formulario.tipo} onChange={KSMC_alCambiar} className="KSMC_Select" required>
                  <option value="mensual">Mensual</option>
                  <option value="quincenal">Quincenal</option>
                  <option value="semanal">Semanal</option>
                  <option value="diario">Diario</option>
                </select>
              </div>
            </div>

            <div className="KSMC_PrestamosForm__resumen">
              <p><strong>Valor Futuro:</strong> ${KSMC_valorFuturo()}</p>
              <p><strong>Valor por Cuota:</strong> ${KSMC_valorCuota()}</p>
            </div>

            <div className="KSMC_PrestamosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setFormularioAbierto(false)}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Crear Prestamo</button>
            </div>
          </form>
        </div>
      )}

      <div className="KSMC_PrestamosPage__busqueda">
        <input type="text" className="KSMC_Input" placeholder="Buscar por cliente o identificacion..." value={KSMC_filtro} onChange={(e) => KSMC_setFiltro(e.target.value)} />
      </div>

      {KSMC_cargando ? (
        <div className="KSMC_PrestamosPage__cargando">Cargando...</div>
      ) : (
        <div className="KSMC_PrestamosTable__container">
          <table className="KSMC_PrestamosTable">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Identificacion</th>
                <th>Monto</th>
                <th>Interes</th>
                <th>Plazo</th>
                <th>Tipo</th>
                <th>Valor Futuro</th>
                <th>Fiador</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {KSMC_prestamosFiltrados.map((p) => (
                <tr key={p.id_prestamo}>
                  <td>{p.id_prestamo}</td>
                  <td>{p.nombre_persona}</td>
                  <td>{p.identificacion_persona}</td>
                  <td>${parseFloat(p.valor_prestado).toFixed(2)}</td>
                  <td>{p.interes}%</td>
                  <td>{p.tiempo}</td>
                  <td>{p.tipo}</td>
                  <td>${parseFloat(p.valor_futuro).toFixed(2)}</td>
                  <td>{p.nombre_fiador || '-'}</td>
                  <td><span className={`KSMC_PrestamosTable__estado KSMC_PrestamosTable__estado--${p.estado.replace(' ', '-')}`}>{p.estado}</span></td>
                  <td className="KSMC_PrestamosTable__acciones">
                    {p.estado === 'activo' && (
                      <button className="KSMC_PrestamosTable__btn KSMC_PrestamosTable__btn--finalizar" onClick={() => KSMC_cambiarEstado(p.id_prestamo, 'finalizado')}>Finalizar</button>
                    )}
                    {p.estado === 'activo' && (
                      <button className="KSMC_PrestamosTable__btn KSMC_PrestamosTable__btn--mora" onClick={() => KSMC_cambiarEstado(p.id_prestamo, 'en mora')}>En Mora</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default KSMC_PrestamosPage;
