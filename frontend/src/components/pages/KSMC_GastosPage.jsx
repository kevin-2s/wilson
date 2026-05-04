import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_GastosPage.css';

const KSMC_GastosPage = () => {
  const [KSMC_gastos, KSMC_setGastos] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);
  const [KSMC_formularioAbierto, KSMC_setFormularioAbierto] = useState(false);

  const [KSMC_formulario, KSMC_setFormulario] = useState({
    fecha: new Date().toISOString().split('T')[0],
    detalle: '',
    valor: ''
  });

  useEffect(() => {
    KSMC_cargarGastos();
  }, []);

  const KSMC_cargarGastos = async () => {
    try {
      const KSMC_data = await KSMC_apiClient.KSMC_obtener('/KSMC-gastos');
      KSMC_setGastos(KSMC_data);
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Error al cargar gastos' });
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_alCambiar = (e) => {
    KSMC_setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const KSMC_alEnviar = async (e) => {
    e.preventDefault();

    if (!KSMC_formulario.detalle || !KSMC_formulario.valor) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Complete los campos obligatorios' });
      return;
    }

    try {
      await KSMC_apiClient.KSMC_crear('/KSMC-gastos', {
        fecha: KSMC_formulario.fecha,
        detalle: KSMC_formulario.detalle,
        valor: parseFloat(KSMC_formulario.valor)
      });
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Gasto registrado exitosamente' });
      KSMC_setFormulario({ fecha: new Date().toISOString().split('T')[0], detalle: '', valor: '' });
      KSMC_setFormularioAbierto(false);
      KSMC_cargarGastos();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_alEliminar = async (KSMC_id) => {
    if (!window.confirm('¿Eliminar este gasto?')) return;
    try {
      await KSMC_apiClient.KSMC_eliminar(`/KSMC-gastos/${KSMC_id}`);
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Gasto eliminado' });
      KSMC_cargarGastos();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_totalGastos = KSMC_gastos.reduce((KSMC_sum, g) => KSMC_sum + parseFloat(g.valor), 0);

  return (
    <div className="KSMC_GastosPage">
      <div className="KSMC_GastosPage__encabezado">
        <h1 className="KSMC_GastosPage__titulo">Gestion de Gastos</h1>
        <button className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano" onClick={() => KSMC_setFormularioAbierto(!KSMC_formularioAbierto)}>
          + Nuevo Gasto
        </button>
      </div>

      {KSMC_mensaje && (
        <div className={`KSMC_GastosPage__mensaje KSMC_GastosPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}>
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      {KSMC_formularioAbierto && (
        <div className="KSMC_GastosForm__container">
          <form className="KSMC_GastosForm" onSubmit={KSMC_alEnviar}>
            <div className="KSMC_GastosForm__fila">
              <div className="KSMC_GastosForm__grupo">
                <label className="KSMC_Label">Fecha <span className="KSMC_Label__requerido">*</span></label>
                <input type="date" name="fecha" value={KSMC_formulario.fecha} onChange={KSMC_alCambiar} className="KSMC_Input" required />
              </div>
              <div className="KSMC_GastosForm__grupo">
                <label className="KSMC_Label">Detalle <span className="KSMC_Label__requerido">*</span></label>
                <input type="text" name="detalle" value={KSMC_formulario.detalle} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="Descripcion del gasto" required />
              </div>
              <div className="KSMC_GastosForm__grupo">
                <label className="KSMC_Label">Valor <span className="KSMC_Label__requerido">*</span></label>
                <input type="number" step="0.01" name="valor" value={KSMC_formulario.valor} onChange={KSMC_alCambiar} className="KSMC_Input" placeholder="0.00" required />
              </div>
            </div>
            <div className="KSMC_GastosForm__acciones">
              <button type="button" className="KSMC_Button KSMC_Button--texto" onClick={() => KSMC_setFormularioAbierto(false)}>Cancelar</button>
              <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Registrar Gasto</button>
            </div>
          </form>
        </div>
      )}

      <div className="KSMC_GastosPage__resumen">
        <div className="KSMC_GastosPage__card">
          <span className="KSMC_GastosPage__card-numero">${KSMC_totalGastos.toFixed(2)}</span>
          <span className="KSMC_GastosPage__card-label">Total Gastos</span>
        </div>
      </div>

      {KSMC_cargando ? (
        <div className="KSMC_GastosPage__cargando">Cargando...</div>
      ) : (
        <div className="KSMC_GastosTable__container">
          <table className="KSMC_GastosTable">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Detalle</th>
                <th>Valor</th>
                <th>Estado</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {KSMC_gastos.map((g) => (
                <tr key={g.id_gasto}>
                  <td>{g.id_gasto}</td>
                  <td>{new Date(g.fecha).toLocaleDateString()}</td>
                  <td>{g.detalle}</td>
                  <td>${parseFloat(g.valor).toFixed(2)}</td>
                  <td>{g.estado}</td>
                  <td>
                    <button className="KSMC_Button KSMC_Button--peligro KSMC_Button--pequeno" onClick={() => KSMC_alEliminar(g.id_gasto)}>Eliminar</button>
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

export default KSMC_GastosPage;
