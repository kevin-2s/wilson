import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_MovimientosPage.css';

const KSMC_MovimientosPage = () => {
  const [KSMC_movimientos, KSMC_setMovimientos] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);
  const [KSMC_formularioAbierto, KSMC_setFormularioAbierto] = useState(false);

  const [KSMC_formulario, KSMC_setFormulario] = useState({
    fecha: new Date().toISOString().split('T')[0],
    valor: '',
    caja: '',
    tipo: 'ingreso'
  });

  useEffect(() => {
    KSMC_cargarMovimientos();
  }, []);

  const KSMC_cargarMovimientos = async () => {
    try {
      const KSMC_data = await KSMC_apiClient.KSMC_obtener('/KSMC-movimientos');
      KSMC_setMovimientos(KSMC_data);
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Error al cargar movimientos' });
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_alCambiar = (e) => {
    KSMC_setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const KSMC_alEnviar = async (e) => {
    e.preventDefault();

    if (!KSMC_formulario.valor || !KSMC_formulario.fecha) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Complete los campos obligatorios' });
      return;
    }

    try {
      await KSMC_apiClient.KSMC_crear('/KSMC-movimientos', {
        fecha: KSMC_formulario.fecha,
        valor: parseFloat(KSMC_formulario.valor),
        caja: KSMC_formulario.caja,
        tipo: KSMC_formulario.tipo
      });
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Movimiento registrado' });
      KSMC_setFormulario({
        fecha: new Date().toISOString().split('T')[0],
        valor: '',
        caja: '',
        tipo: 'ingreso'
      });
      KSMC_setFormularioAbierto(false);
      KSMC_cargarMovimientos();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_totalIngresos = KSMC_movimientos
    .filter((m) => m.tipo === 'ingreso')
    .reduce((KSMC_sum, m) => KSMC_sum + parseFloat(m.valor), 0);

  const KSMC_totalEgresos = KSMC_movimientos
    .filter((m) => m.tipo === 'egreso')
    .reduce((KSMC_sum, m) => KSMC_sum + parseFloat(m.valor), 0);

  return (
    <div className="KSMC_MovimientosPage">
      <div className="KSMC_MovimientosPage__encabezado">
        <h1 className="KSMC_MovimientosPage__titulo">Gestion de Movimientos</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setFormularioAbierto(!KSMC_formularioAbierto)}>
          + Nuevo Movimiento
        </button>
      </div>

      {KSMC_mensaje && (
        <div className={`KSMC_MovimientosPage__mensaje KSMC_MovimientosPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}>
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      {KSMC_formularioAbierto && (
        <div className="KSMC_MovimientosForm__container">
          <form className="KSMC_MovimientosForm" onSubmit={KSMC_alEnviar}>
            <div className="KSMC_MovimientosForm__fila">
              <div className="KSMC_MovimientosForm__grupo">
                <label className="KSMC_Label">Fecha <span className="KSMC_Label__requerido">*</span></label>
                <input type="date" name="fecha" value={KSMC_formulario.fecha} onChange={KSMC_alCambiar} className="KSMC_Input" required />
              </div>
              <div className="KSMC_MovimientosForm__grupo">
                <label className="KSMC_Label">Tipo <span className="KSMC_Label__requerido">*</span></label>
                <select name="tipo" value={KSMC_formulario.tipo} onChange={KSMC_alCambiar} className="KSMC_Select" required>
                  <option value="ingreso">Ingreso</option>
                  <option value="egreso">Egreso</option>
                </select>
              </div>
            </div>
            <div className="KSMC_MovimientosForm__fila">
              <div className="KSMC_MovimientosForm__grupo">
                <label className="KSMC_Label">Valor <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" step="0.01" name="valor" value={KSMC_formulario.valor} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="0.00" required />
              </div>
              <div className="KSMC_MovimientosForm__grupo">
                <label className="KSMC_Label">Caja</label>
                <input type="text" name="caja" value={KSMC_formulario.caja} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="Caja" />
              </div>
            </div>
            <div className="KSMC_MovimientosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setFormularioAbierto(false)}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Registrar</button>
            </div>
          </form>
        </div>
      )}

      <div className="KSMC_MovimientosPage__resumen">
        <div className="KSMC_MovimientosPage__card KSMC_MovimientosPage__card--ingreso">
          <span className="KSMC_MovimientosPage__card-numero">${KSMC_totalIngresos.toFixed(2)}</span>
          <span className="KSMC_MovimientosPage__card-label">Total Ingresos</span>
        </div>
        <div className="KSMC_MovimientosPage__card KSMC_MovimientosPage__card--egreso">
          <span className="KSMC_MovimientosPage__card-numero">${KSMC_totalEgresos.toFixed(2)}</span>
          <span className="KSMC_MovimientosPage__card-label">Total Egresos</span>
        </div>
        <div className="KSMC_MovimientosPage__card">
          <span className="KSMC_MovimientosPage__card-numero">${(KSMC_totalIngresos - KSMC_totalEgresos).toFixed(2)}</span>
          <span className="KSMC_MovimientosPage__card-label">Balance</span>
        </div>
      </div>

      {KSMC_cargando ? (
        <div className="KSMC_MovimientosPage__cargando">Cargando...</div>
      ) : (
        <div className="KSMC_MovimientosTable__container">
          <table className="KSMC_MovimientosTable">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Valor</th>
                <th>Caja</th>
                <th>Sociedad</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {KSMC_movimientos.map((m) => (
                <tr key={m.id_movimiento}>
                  <td>{m.id_movimiento}</td>
                  <td>{new Date(m.fecha).toLocaleDateString()}</td>
                  <td><span className={`KSMC_MovimientosTable__tipo KSMC_MovimientosTable__tipo--${m.tipo}`}>{m.tipo}</span></td>
                  <td>${parseFloat(m.valor).toFixed(2)}</td>
                  <td>{m.caja || '-'}</td>
                  <td>{m.nombre_sociedad || '-'}</td>
                  <td>{m.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default KSMC_MovimientosPage;
