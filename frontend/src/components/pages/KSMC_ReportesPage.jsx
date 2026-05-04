import React, { useState, useEffect } from 'react';
import KSMC_apiClient from '../../services/KSMC_apiClient';
import './KSMC_ReportesPage.css';

const KSMC_ReportesPage = () => {
  const [KSMC_resumen, KSMC_setResumen] = useState(null);
  const [KSMC_flujoCaja, KSMC_setFlujoCaja] = useState(null);
  const [KSMC_mora, KSMC_setMora] = useState([]);
  const [KSMC_cargando, KSMC_setCargando] = useState(true);
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);
  const [KSMC_fechas, KSMC_setFechas] = useState({
    KSMC_fechaInicio: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    KSMC_fechaFin: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    KSMC_cargarReportes();
  }, []);

  const KSMC_cargarReportes = async () => {
    try {
      const [KSMC_resumenData, KSMC_flujoData, KSMC_moraData] = await Promise.all([
        KSMC_apiClient.KSMC_obtener('/KSMC-reportes/resumen'),
        KSMC_apiClient.KSMC_obtener(`/KSMC-reportes/flujo-caja?KSMC_fechaInicio=${KSMC_fechas.KSMC_fechaInicio}&KSMC_fechaFin=${KSMC_fechas.KSMC_fechaFin}`),
        KSMC_apiClient.KSMC_obtener('/KSMC-reportes/mora')
      ]);
      KSMC_setResumen(KSMC_resumenData);
      KSMC_setFlujoCaja(KSMC_flujoData);
      KSMC_setMora(KSMC_moraData);
    } catch (KSMC_error) {
      KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: 'Error al cargar reportes' });
    } finally {
      KSMC_setCargando(false);
    }
  };

  const KSMC_alConsultar = (e) => {
    e.preventDefault();
    KSMC_setCargando(true);
    KSMC_cargarReportes();
  };

  if (KSMC_cargando) return <div className="KSMC_ReportesPage__cargando">Cargando reportes...</div>;

  return (
    <div className="KSMC_ReportesPage">
      <h1 className="KSMC_ReportesPage__titulo">Reportes</h1>

      {KSMC_mensaje && (
        <div className={`KSMC_ReportesPage__mensaje KSMC_ReportesPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}>
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      <form className="KSMC_ReportesPage__filtro" onSubmit={KSMC_alConsultar}>
        <div className="KSMC_ReportesPage__filtro-filas">
          <div className="KSMC_ReportesPage__grupo">
            <label className="KSMC_Label">Fecha Inicio</label>
            <input type="date" value={KSMC_fechas.KSMC_fechaInicio} onChange={(e) => KSMC_setFechas((p) => ({ ...p, KSMC_fechaInicio: e.target.value }))} className="KSMC_Input" />
          </div>
          <div className="KSMC_ReportesPage__grupo">
            <label className="KSMC_Label">Fecha Fin</label>
            <input type="date" value={KSMC_fechas.KSMC_fechaFin} onChange={(e) => KSMC_setFechas((p) => ({ ...p, KSMC_fechaFin: e.target.value }))} className="KSMC_Input" />
          </div>
          <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">Consultar</button>
        </div>
      </form>

      {KSMC_resumen && (
        <div className="KSMC_ReportesPage__grid">
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--azul">
            <span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_totalPrestado.toFixed(2)}</span>
            <span className="KSMC_ReportesPage__card-label">Total Prestado</span>
          </div>
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--verde">
            <span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_totalRecaudado.toFixed(2)}</span>
            <span className="KSMC_ReportesPage__card-label">Total Recaudado</span>
          </div>
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--amarillo">
            <span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_carteraPendiente.toFixed(2)}</span>
            <span className="KSMC_ReportesPage__card-label">Cartera Pendiente</span>
          </div>
          <div className="KSMC_ReportesPage__card KSMC_ReportesPage__card--rojo">
            <span className="KSMC_ReportesPage__card-numero">${KSMC_resumen.KSMC_carteraVencida.toFixed(2)}</span>
            <span className="KSMC_ReportesPage__card-label">Cartera Vencida</span>
          </div>
          <div className="KSMC_ReportesPage__card">
            <span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosActivos}</span>
            <span className="KSMC_ReportesPage__card-label">Prestamos Activos</span>
          </div>
          <div className="KSMC_ReportesPage__card">
            <span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosEnMora}</span>
            <span className="KSMC_ReportesPage__card-label">Prestamos en Mora</span>
          </div>
          <div className="KSMC_ReportesPage__card">
            <span className="KSMC_ReportesPage__card-numero">{KSMC_resumen.KSMC_prestamosFinalizados}</span>
            <span className="KSMC_ReportesPage__card-label">Prestamos Finalizados</span>
          </div>
        </div>
      )}

      {KSMC_flujoCaja && (
        <div className="KSMC_ReportesPage__flujo">
          <h2 className="KSMC_ReportesPage__subtitulo">Flujo de Caja</h2>
          <div className="KSMC_ReportesPage__flujo-grid">
            <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--ingreso">
              <span>Ingresos</span>
              <strong>${KSMC_flujoCaja.KSMC_ingresos.toFixed(2)}</strong>
            </div>
            <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--egreso">
              <span>Egresos</span>
              <strong>${KSMC_flujoCaja.KSMC_egresos.toFixed(2)}</strong>
            </div>
            <div className="KSMC_ReportesPage__flujo-item KSMC_ReportesPage__flujo-item--gasto">
              <span>Gastos</span>
              <strong>${KSMC_flujoCaja.KSMC_gastos.toFixed(2)}</strong>
            </div>
            <div className={`KSMC_ReportesPage__flujo-item ${KSMC_flujoCaja.KSMC_balance >= 0 ? 'KSMC_ReportesPage__flujo-item--positivo' : 'KSMC_ReportesPage__flujo-item--negativo'}`}>
              <span>Balance</span>
              <strong>${KSMC_flujoCaja.KSMC_balance.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      )}

      {KSMC_mora.length > 0 && (
        <div className="KSMC_ReportesPage__mora">
          <h2 className="KSMC_ReportesPage__subtitulo">Creditos en Mora</h2>
          <div className="KSMC_ReportesPage__mora-grid">
            {KSMC_mora.map((KSMC_credito) => (
              <div key={KSMC_credito.id_prestamo} className="KSMC_ReportesPage__mora-card">
                <p><strong>{KSMC_credito.nombre_persona}</strong></p>
                <p>Valor prestado: ${parseFloat(KSMC_credito.valor_prestado).toFixed(2)}</p>
                <p>Valor futuro: ${parseFloat(KSMC_credito.valor_futuro).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default KSMC_ReportesPage;
