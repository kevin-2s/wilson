import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_CuotasPage.css';

const KSMC_CuotasPage = () => {
  const [KSMC_cuotas, KSMC_setCuotas] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);
  const [KSMC_filtroPrestamo, KSMC_setFiltroPrestamo] = useState('');

  useEffect(() => {
    KSMC_cargarCuotas();
  }, []);

  const KSMC_cargarCuotas = async () => {
    try {
      const KSMC_data = await KSMC_apiClient.KSMC_obtener('/KSMC-cuotas');
      KSMC_setCuotas(KSMC_data);
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Error al cargar cuotas' });
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_pagarCuota = async (KSMC_id) => {
    if (!window.confirm('¿Confirmar pago de esta cuota?')) return;

    try {
      await KSMC_apiClient.KSMC_post(`/KSMC-cuotas/${KSMC_id}/pagar`);
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Cuota pagada exitosamente' });
      KSMC_cargarCuotas();
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_error.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_cuotasFiltradas = KSMC_filtroPrestamo
    ? KSMC_cuotas.filter((c) => String(c.id_prestamo).includes(KSMC_filtroPrestamo))
    : KSMC_cuotas;

  const KSMC_pendientes = KSMC_cuotas.filter((c) => c.estado === 'pendiente').length;
  const KSMC_pagadas = KSMC_cuotas.filter((c) => c.estado === 'pagada').length;
  const KSMC_vencidas = KSMC_cuotas.filter((c) => c.estado === 'vencida').length;

  return (
    <div className="KSMC_CuotasPage">
      <h1 className="KSMC_CuotasPage__titulo">Gestion de Cuotas</h1>

      {KSMC_mensaje && (
        <div className={`KSMC_CuotasPage__mensaje KSMC_CuotasPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}>
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      <div className="KSMC_CuotasPage__resumen">
        <div className="KSMC_CuotasPage__card KSMC_CuotasPage__card--pendiente">
          <span className="KSMC_CuotasPage__card-numero">{KSMC_pendientes}</span>
          <span className="KSMC_CuotasPage__card-label">Pendientes</span>
        </div>
        <div className="KSMC_CuotasPage__card KSMC_CuotasPage__card--pagada">
          <span className="KSMC_CuotasPage__card-numero">{KSMC_pagadas}</span>
          <span className="KSMC_CuotasPage__card-label">Pagadas</span>
        </div>
        <div className="KSMC_CuotasPage__card KSMC_CuotasPage__card--vencida">
          <span className="KSMC_CuotasPage__card-numero">{KSMC_vencidas}</span>
          <span className="KSMC_CuotasPage__card-label">Vencidas</span>
        </div>
      </div>

      <div className="KSMC_CuotasPage__busqueda">
        <input type="text" className="KSMC_Input" placeholder="Filtrar por N° de prestamo..." value={KSMC_filtroPrestamo} onChange={(e) => KSMC_setFiltroPrestamo(e.target.value)} />
      </div>

      {KSMC_cargando ? (
        <div className="KSMC_CuotasPage__cargando">Cargando...</div>
      ) : (
        <div className="KSMC_CuotasTable__container">
          <table className="KSMC_CuotasTable">
            <thead>
              <tr>
                <th>N° Cuota</th>
                <th>Prestamo</th>
                <th>Persona</th>
                <th>Fecha Pago</th>
                <th>Valor</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Fecha Recaudo</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {KSMC_cuotasFiltradas.map((c) => (
                <tr key={c.id_cuota}>
                  <td>{c.nro_cuota}</td>
                  <td>{c.id_prestamo}</td>
                  <td>{c.nombre_persona}</td>
                  <td>{new Date(c.fecha_pago).toLocaleDateString()}</td>
                  <td>${parseFloat(c.valor).toFixed(2)}</td>
                  <td>{c.tipo}</td>
                  <td><span className={`KSMC_CuotasTable__estado KSMC_CuotasTable__estado--${c.estado}`}>{c.estado}</span></td>
                  <td>{c.fecha_recaudo ? new Date(c.fecha_recaudo).toLocaleDateString() : '-'}</td>
                  <td>
                    {c.estado === 'pendiente' && (
                      <button className="KSMC_Button KSMC_Button--exito KSMC_Button--pequeno" onClick={() => KSMC_pagarCuota(c.id_cuota)}>Pagar</button>
                    )}
                    {c.estado === 'vencida' && (
                      <button className="KSMC_Button KSMC_Button--advertencia KSMC_Button--pequeno" onClick={() => KSMC_pagarCuota(c.id_cuota)}>Pagar</button>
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

export default KSMC_CuotasPage;
