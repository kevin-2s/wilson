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

  // PDF report state variables
  const [KSMC_pdfTipo, KSMC_setPdfTipo] = useState('diario');
  const [KSMC_pdfFecha, KSMC_setPdfFecha] = useState(new Date().toISOString().split('T')[0]);
  const [KSMC_pdfUsuarioId, KSMC_setPdfUsuarioId] = useState('');
  const [KSMC_usuarios, KSMC_setUsuarios] = useState([]);

  useEffect(() => {
    KSMC_cargarReportes();
  }, []);

  const KSMC_cargarReportes = async () => {
    try {
      const [KSMC_resumenData, KSMC_flujoData, KSMC_moraData, KSMC_personasData] = await Promise.all([
        KSMC_apiClient.KSMC_obtener('/KSMC-reportes/resumen'),
        KSMC_apiClient.KSMC_obtener(`/KSMC-reportes/flujo-caja?KSMC_fechaInicio=${KSMC_fechas.KSMC_fechaInicio}&KSMC_fechaFin=${KSMC_fechas.KSMC_fechaFin}`),
        KSMC_apiClient.KSMC_obtener('/KSMC-reportes/mora'),
        KSMC_apiClient.KSMC_obtener('/KSMC-personas')
      ]);
      KSMC_setResumen(KSMC_resumenData);
      KSMC_setFlujoCaja(KSMC_flujoData);
      KSMC_setMora(KSMC_moraData);
      KSMC_setUsuarios(KSMC_personasData.filter(x => x.rol === 'Cliente'));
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

  const KSMC_descargarPDF = (e) => {
    e.preventDefault();
    const apiBase = (KSMC_apiClient.KSMC_baseURL || '').replace('/api', '') || '';
    let url = `${apiBase}/api/KSMC-reportes/pdf?KSMC_tipo=${KSMC_pdfTipo}`;
    if (KSMC_pdfTipo === 'usuario') {
      if (!KSMC_pdfUsuarioId) {
        alert('Por favor seleccione un cliente');
        return;
      }
      url += `&KSMC_usuarioId=${KSMC_pdfUsuarioId}`;
    } else {
      if (!KSMC_pdfFecha) {
        alert('Por favor seleccione una fecha');
        return;
      }
      url += `&KSMC_fecha=${KSMC_pdfFecha}`;
    }
    window.open(url, '_blank');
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

      <div className="KSMC_ReportesPage__seccion-filtros">
        <form className="KSMC_ReportesPage__filtro" onSubmit={KSMC_alConsultar}>
          <h2 className="KSMC_ReportesPage__subtitulo">Consulta de Pantalla</h2>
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

        <form className="KSMC_ReportesPage__filtro KSMC_ReportesPage__filtro-pdf" onSubmit={KSMC_descargarPDF}>
          <h2 className="KSMC_ReportesPage__subtitulo">Descarga de Reportes PDF</h2>
          <div className="KSMC_ReportesPage__filtro-filas">
            <div className="KSMC_ReportesPage__grupo">
              <label className="KSMC_Label">Tipo Reporte</label>
              <select 
                value={KSMC_pdfTipo} 
                onChange={(e) => {
                  KSMC_setPdfTipo(e.target.value);
                  if (e.target.value === 'mensual') {
                    KSMC_setPdfFecha(new Date().toISOString().substring(0, 7));
                  } else if (e.target.value === 'anual') {
                    KSMC_setPdfFecha(new Date().getFullYear().toString());
                  } else {
                    KSMC_setPdfFecha(new Date().toISOString().split('T')[0]);
                  }
                }} 
                className="KSMC_Select"
              >
                <option value="diario">Diario</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
                <option value="anual">Anual</option>
                <option value="usuario">Por Cliente</option>
              </select>
            </div>

            {KSMC_pdfTipo !== 'usuario' ? (
              <div className="KSMC_ReportesPage__grupo">
                <label className="KSMC_Label">
                  {KSMC_pdfTipo === 'diario' && 'Día'}
                  {KSMC_pdfTipo === 'semanal' && 'Día de Semana'}
                  {KSMC_pdfTipo === 'mensual' && 'Mes'}
                  {KSMC_pdfTipo === 'anual' && 'Año'}
                </label>
                {KSMC_pdfTipo === 'diario' || KSMC_pdfTipo === 'semanal' ? (
                  <input 
                    type="date" 
                    value={KSMC_pdfFecha} 
                    onChange={(e) => KSMC_setPdfFecha(e.target.value)} 
                    className="KSMC_Input" 
                    required 
                  />
                ) : KSMC_pdfTipo === 'mensual' ? (
                  <input 
                    type="month" 
                    value={KSMC_pdfFecha} 
                    onChange={(e) => KSMC_setPdfFecha(e.target.value)} 
                    className="KSMC_Input" 
                    required 
                  />
                ) : (
                  <select 
                    value={KSMC_pdfFecha} 
                    onChange={(e) => KSMC_setPdfFecha(e.target.value)} 
                    className="KSMC_Select" 
                    required
                  >
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                )}
              </div>
            ) : (
              <div className="KSMC_ReportesPage__grupo">
                <label className="KSMC_Label">Cliente</label>
                <select 
                  value={KSMC_pdfUsuarioId} 
                  onChange={(e) => KSMC_setPdfUsuarioId(e.target.value)} 
                  className="KSMC_Select" 
                  required
                >
                  <option value="">Seleccionar cliente</option>
                  {KSMC_usuarios.map(u => (
                    <option key={u.id_persona} value={u.id_persona}>
                      {u.nombres}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button type="submit" className="KSMC_Button KSMC_Button--secundario KSMC_Button--mediano">
              Descargar PDF
            </button>
          </div>
        </form>
      </div>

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
