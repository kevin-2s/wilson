import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_PagosPage.css';

const KSMC_PagosPage = ({ KSMC_toast }) => {
  const [KSMC_cuotas, KSMC_setCuotas] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const KSMC_setMensaje = (msg) => {
    if (!msg) return;
    if (KSMC_toast) {
      const titulo = msg.KSMC_tipo === 'error' ? 'Error de Pago' : 'Pago Recibido';
      KSMC_toast(msg.KSMC_tipo, titulo, msg.KSMC_texto, 'pagos');
    }
  };
  const KSMC_mensaje = null;
  const [KSMC_prestamoSeleccionado, KSMC_setPrestamoSeleccionado] = useState(null);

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

  const KSMC_cambiarEstado = async (id, nuevoEstado) => {
    try {
      if (nuevoEstado === 'pagada') {
        await KSMC_apiClient.KSMC_post(`/KSMC-cuotas/${id}/pagar`);
      } else {
        await KSMC_apiClient.KSMC_actualizar(`/KSMC-cuotas/${id}`, { KSMC_estado: nuevoEstado });
      }
      KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Estado de cuota actualizado correctamente' });
      
      const fresca = await KSMC_apiClient.KSMC_obtener('/KSMC-cuotas');
      KSMC_setCuotas(fresca);
      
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
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: e.message });
    }
    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_totalRecaudado = KSMC_cuotas
    .filter((c) => c.estado === 'pagada')
    .reduce((KSMC_suma, c) => KSMC_suma + parseFloat(c.valor), 0);
  const KSMC_cuotasPendientes = KSMC_cuotas.filter((c) => c.estado === 'pendiente' || c.estado === 'vencida');

  const groupedLoansMap = {};
  KSMC_cuotas.forEach(c => {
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

  const groupedLoans = Object.values(groupedLoansMap);

  return (
    <div className="KSMC_PagosPage">
      <h1 className="KSMC_PagosPage__titulo">Registro y Control de Pagos</h1>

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
                <th>ID Préstamo</th>
                <th>Persona / Cliente</th>
                <th>Cuotas Pagadas / Total</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {groupedLoans.map((l) => (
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
      )}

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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KSMC_PagosPage;
