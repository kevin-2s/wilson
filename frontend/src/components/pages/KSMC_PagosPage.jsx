import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_PagosPage.css';

const KSMC_PagosPage = () => {
  const [KSMC_cuotas, KSMC_setCuotas] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);

  useEffect(() => {
    KSMC_cargarDatos();
  }, []);

  const KSMC_cargarDatos = async () => {
    try {
      const KSMC_data = await KSMC_apiClient.KSMC_obtener('/KSMC-cuotas');
      KSMC_setCuotas(KSMC_data);
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Error al cargar datos' });
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_pagarCuota = async (KSMC_id) => {
    const KSMC_cuota = KSMC_cuotas.find((c) => c.id_cuota === KSMC_id);
    if (KSMC_cuota.estado === 'pagada') {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Esta cuota ya esta pagada' });
      setTimeout(() => KSMC_setMensaje(null), 4000);
      return;
    }

    if (!window.confirm(`¿Confirmar pago de cuota #${KSMC_cuota.nro_cuota} por $${KSMC_cuota.valor}?`)) return;

    try {
      await KSMC_apiClient.KSMC_post(`/KSMC-cuotas/${KSMC_id}/pagar`);
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Pago registrado correctamente' });
      KSMC_cargarDatos();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_cuotasPendientes = KSMC_cuotas.filter((c) => c.estado === 'pendiente' || c.estado === 'vencida');
  const KSMC_totalRecaudado = KSMC_cuotas
    .filter((c) => c.estado === 'pagada')
    .reduce((KSMC_suma, c) => KSMC_suma + parseFloat(c.valor), 0);

  return (
    <div className="KSMC_PagosPage">
      <h1 className="KSMC_PagosPage__titulo">Registro de Pagos</h1>

      {KSMC_mensaje && (
        <div className={`KSMC_PagosPage__mensaje KSMC_PagosPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}>
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      <div className="KSMC_PagosPage__resumen">
        <div className="KSMC_PagosPage__card">
          <span className="KSMC_PagosPage__card-numero">${KSMC_totalRecaudado.toFixed(2)}</span>
          <span className="KSMC_PagosPage__card-label">Total Recaudado</span>
        </div>
        <div className="KSMC_PagosPage__card">
          <span className="KSMC_PagosPage__card-numero">{KSMC_cuotasPendientes.length}</span>
          <span className="KSMC_PagosPage__card-label">Cuotas Pendientes</span>
        </div>
      </div>

      {KSMC_cargando ? (
        <div className="KSMC_PagosPage__cargando">Cargando...</div>
      ) : (
        <div className="KSMC_PagosTable__container">
          <table className="KSMC_PagosTable">
            <thead>
              <tr>
                <th>Prestamo</th>
                <th>Cuota</th>
                <th>Persona</th>
                <th>Fecha Pago</th>
                <th>Valor</th>
                <th>Estado</th>
                <th>Recaudado</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {KSMC_cuotasPendientes.map((c) => (
                <tr key={c.id_cuota}>
                  <td>{c.id_prestamo}</td>
                  <td>{c.nro_cuota}</td>
                  <td>{c.nombre_persona}</td>
                  <td>{new Date(c.fecha_pago).toLocaleDateString()}</td>
                  <td>${parseFloat(c.valor).toFixed(2)}</td>
                  <td><span className={`KSMC_PagosTable__estado KSMC_PagosTable__estado--${c.estado}`}>{c.estado}</span></td>
                  <td>{c.fecha_recaudo ? new Date(c.fecha_recaudo).toLocaleDateString() : '-'}</td>
                  <td>
                    <button className="KSMC_Button KSMC_Button--exito KSMC_Button--pequeno" onClick={() => KSMC_pagarCuota(c.id_cuota)}>
                      Registrar Pago
                    </button>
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

export default KSMC_PagosPage;
