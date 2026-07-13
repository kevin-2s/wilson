const KSMC_pool = require('../config/KSMC_db');

const KSMC_reporteModel = {
  async KSMC_totalPrestado() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor_prestado), 0) as total FROM prestamos WHERE estado = 'activo'`
    );
    return KSMC_rows[0].total;
  },

  async KSMC_totalRecaudado() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM movimientos 
       WHERE tipo = 'ingreso' AND estado = 'activo'`
    );
    return KSMC_rows[0].total;
  },

  async KSMC_carteraPendiente() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM cuotas 
       WHERE estado = 'pendiente'`
    );
    return KSMC_rows[0].total;
  },

  async KSMC_creditosEnMora() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT p.*, pe.nombres as nombre_persona
       FROM prestamos p
       JOIN personas pe ON p.persona = pe.id_persona
       WHERE p.estado = 'en mora'`
    );
    return KSMC_rows;
  },

  async KSMC_flujoDeCaja(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_ingresos] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM movimientos 
       WHERE tipo = 'ingreso' AND fecha BETWEEN ? AND ? AND estado = 'activo'`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );

    const [KSMC_egresos] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM movimientos 
       WHERE tipo = 'egreso' AND fecha BETWEEN ? AND ? AND estado = 'activo'`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );

    const [KSMC_gastos] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM gastos 
       WHERE fecha BETWEEN ? AND ? AND estado = 'activo'`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );

    return {
      KSMC_ingresos: parseFloat(KSMC_ingresos[0].total),
      KSMC_egresos: parseFloat(KSMC_egresos[0].total),
      KSMC_gastos: parseFloat(KSMC_gastos[0].total),
      KSMC_balance: parseFloat(KSMC_ingresos[0].total) - parseFloat(KSMC_egresos[0].total) - parseFloat(KSMC_gastos[0].total)
    };
  },

  async KSMC_resumenGeneral() {
    const [KSMC_prestados] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor_prestado), 0) as total FROM prestamos`
    );

    const [KSMC_recaudado] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM movimientos WHERE tipo = 'ingreso' AND estado = 'activo'`
    );

    const [KSMC_pendiente] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM cuotas WHERE estado = 'pendiente'`
    );

    const [KSMC_vencido] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM cuotas WHERE estado = 'vencida'`
    );

    const [KSMC_activos] = await KSMC_pool.query(
      `SELECT COUNT(*) as total FROM prestamos WHERE estado = 'activo'`
    );

    const [KSMC_mora] = await KSMC_pool.query(
      `SELECT COUNT(*) as total FROM prestamos WHERE estado = 'en mora'`
    );

    const [KSMC_finalizados] = await KSMC_pool.query(
      `SELECT COUNT(*) as total FROM prestamos WHERE estado = 'finalizado'`
    );

    return {
      KSMC_totalPrestado: parseFloat(KSMC_prestados[0].total),
      KSMC_totalRecaudado: parseFloat(KSMC_recaudado[0].total),
      KSMC_carteraPendiente: parseFloat(KSMC_pendiente[0].total),
      KSMC_carteraVencida: parseFloat(KSMC_vencido[0].total),
      KSMC_prestamosActivos: KSMC_activos[0].total,
      KSMC_prestamosEnMora: KSMC_mora[0].total,
      KSMC_prestamosFinalizados: KSMC_finalizados[0].total
    };
  },

  async KSMC_obtenerDatosPeriodo(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_prestamos] = await KSMC_pool.query(
      `SELECT p.*, pe.nombres as nombre_persona 
       FROM prestamos p 
       JOIN personas pe ON p.persona = pe.id_persona 
       WHERE p.fecha_prestamo BETWEEN ? AND ? 
       ORDER BY p.fecha_prestamo DESC`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );

    const [KSMC_pagos] = await KSMC_pool.query(
      `SELECT c.*, pe.nombres as nombre_persona 
       FROM cuotas c 
       JOIN prestamos p ON c.prestamo = p.id_prestamo 
       JOIN personas pe ON p.persona = pe.id_persona 
       WHERE c.estado = 'pagada' AND DATE(c.fecha_recaudo) BETWEEN ? AND ? 
       ORDER BY c.fecha_recaudo DESC`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );

    const [KSMC_gastos] = await KSMC_pool.query(
      `SELECT * FROM gastos 
       WHERE estado = 'activo' AND fecha BETWEEN ? AND ? 
       ORDER BY fecha DESC`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );

    const KSMC_totalPrestado = KSMC_prestamos.reduce((s, p) => s + parseFloat(p.valor_prestado), 0);
    const KSMC_totalRecaudado = KSMC_pagos.reduce((s, c) => s + parseFloat(c.valor), 0);
    const KSMC_totalGastos = KSMC_gastos.reduce((s, g) => s + parseFloat(g.valor), 0);

    return {
      KSMC_prestamos,
      KSMC_pagos,
      KSMC_gastos,
      KSMC_resumen: {
        KSMC_totalPrestado,
        KSMC_totalRecaudado,
        KSMC_totalGastos,
        KSMC_balance: KSMC_totalRecaudado - KSMC_totalGastos
      }
    };
  },

  async KSMC_obtenerDatosUsuario(KSMC_usuarioId) {
    const [KSMC_personas] = await KSMC_pool.query(
      `SELECT * FROM personas WHERE id_persona = ? AND estado = 'activo'`,
      [KSMC_usuarioId]
    );
    const KSMC_persona = KSMC_personas[0] || null;

    if (!KSMC_persona) return null;

    const [KSMC_prestamos] = await KSMC_pool.query(
      `SELECT p.*, fi.nombres as nombre_fiador,
              (SELECT COALESCE(SUM(c.valor), 0) FROM cuotas c WHERE c.prestamo = p.id_prestamo AND c.estado = 'pagada') as total_pagado,
              (SELECT COALESCE(SUM(c.valor), 0) FROM cuotas c WHERE c.prestamo = p.id_prestamo AND c.estado IN ('pendiente', 'vencida')) as total_pendiente
       FROM prestamos p
       LEFT JOIN personas fi ON p.fiador = fi.id_persona
       WHERE p.persona = ?
       ORDER BY p.id_prestamo DESC`,
      [KSMC_usuarioId]
    );

    const [KSMC_pagos] = await KSMC_pool.query(
      `SELECT c.*, p.id_prestamo 
       FROM cuotas c
       JOIN prestamos p ON c.prestamo = p.id_prestamo
       WHERE p.persona = ? AND c.estado = 'pagada'
       ORDER BY c.fecha_recaudo DESC`,
      [KSMC_usuarioId]
    );

    const [KSMC_totales] = await KSMC_pool.query(
      `SELECT 
        (SELECT COALESCE(SUM(valor_prestado), 0) FROM prestamos WHERE persona = ?) as total_prestado,
        (SELECT COALESCE(SUM(valor_futuro), 0) FROM prestamos WHERE persona = ?) as total_futuro,
        (SELECT COALESCE(SUM(c.valor), 0) FROM cuotas c JOIN prestamos p ON c.prestamo = p.id_prestamo WHERE p.persona = ? AND c.estado = 'pagada') as total_pagado,
        (SELECT COALESCE(SUM(c.valor), 0) FROM cuotas c JOIN prestamos p ON c.prestamo = p.id_prestamo WHERE p.persona = ? AND c.estado IN ('pendiente', 'vencida')) as total_pendiente,
        (SELECT COALESCE(SUM(c.valor), 0) FROM cuotas c JOIN prestamos p ON c.prestamo = p.id_prestamo WHERE p.persona = ? AND c.estado = 'vencida') as total_vencido`,
      [KSMC_usuarioId, KSMC_usuarioId, KSMC_usuarioId, KSMC_usuarioId, KSMC_usuarioId]
    );

    return {
      KSMC_persona,
      KSMC_prestamos,
      KSMC_pagos,
      KSMC_resumen: {
        KSMC_totalPrestado: parseFloat(KSMC_totales[0].total_prestado),
        KSMC_totalFuturo: parseFloat(KSMC_totales[0].total_futuro),
        KSMC_totalPagado: parseFloat(KSMC_totales[0].total_pagado),
        KSMC_totalPendiente: parseFloat(KSMC_totales[0].total_pendiente),
        KSMC_totalVencido: parseFloat(KSMC_totales[0].total_vencido)
      }
    };
  },

  async KSMC_datosDashboard() {
    // 1. Cartera por Estado
    const [KSMC_carteraEstado] = await KSMC_pool.query(
      `SELECT estado, COUNT(*) as cantidad, COALESCE(SUM(valor_prestado), 0) as total_capital 
       FROM prestamos 
       GROUP BY estado`
    );

    // 2. Riesgo por Calificación
    const [KSMC_riesgoCalificacion] = await KSMC_pool.query(
      `SELECT COALESCE(NULLIF(pe.calificacion, ''), 'Sin Calificar') as calificacion, 
              COALESCE(SUM(c.valor), 0) as total_pendiente 
       FROM cuotas c 
       JOIN prestamos p ON c.prestamo = p.id_prestamo 
       JOIN personas pe ON p.persona = pe.id_persona 
       WHERE c.estado IN ('pendiente', 'vencida') 
       GROUP BY pe.calificacion`
    );

    // 3. Flujo mensual (últimos 6 meses)
    const [KSMC_ingresosMensuales] = await KSMC_pool.query(
      `SELECT DATE_FORMAT(fecha_recaudo, '%Y-%m') as mes, COALESCE(SUM(valor), 0) as total 
       FROM cuotas 
       WHERE estado = 'pagada' AND fecha_recaudo >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH) 
       GROUP BY DATE_FORMAT(fecha_recaudo, '%Y-%m')`
    );

    const [KSMC_egresosMensuales] = await KSMC_pool.query(
      `SELECT DATE_FORMAT(fecha_prestamo, '%Y-%m') as mes, COALESCE(SUM(valor_prestado), 0) as total 
       FROM prestamos 
       WHERE fecha_prestamo >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH) 
       GROUP BY DATE_FORMAT(fecha_prestamo, '%Y-%m')`
    );

    const [KSMC_gastosMensuales] = await KSMC_pool.query(
      `SELECT DATE_FORMAT(fecha, '%Y-%m') as mes, COALESCE(SUM(valor), 0) as total 
       FROM gastos 
       WHERE estado = 'activo' AND fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH) 
       GROUP BY DATE_FORMAT(fecha, '%Y-%m')`
    );

    // 4. KPIs
    const [KSMC_kpisEnRiesgo] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(c.valor), 0) as total 
       FROM cuotas c 
       JOIN prestamos p ON c.prestamo = p.id_prestamo 
       WHERE p.estado = 'en mora' AND c.estado IN ('pendiente', 'vencida')`
    );

    const [KSMC_kpisEficiencia] = await KSMC_pool.query(
      `SELECT 
         COALESCE(SUM(CASE WHEN estado = 'pagada' THEN valor ELSE 0 END), 0) as pagado,
         COALESCE(SUM(CASE WHEN estado IN ('pendiente', 'pagada', 'vencida') THEN valor ELSE 0 END), 0) as total
       FROM cuotas`
    );

    const [KSMC_kpisBalance] = await KSMC_pool.query(
      `SELECT 
        (SELECT COALESCE(SUM(valor), 0) FROM movimientos WHERE tipo = 'ingreso' AND estado = 'activo') as ingresos,
        (SELECT COALESCE(SUM(valor), 0) FROM gastos WHERE estado = 'activo') as gastos`
    );

    return {
      KSMC_carteraEstado: KSMC_carteraEstado.map(c => ({
        estado: c.estado,
        cantidad: parseInt(c.cantidad),
        total_capital: parseFloat(c.total_capital)
      })),
      KSMC_riesgoCalificacion: KSMC_riesgoCalificacion.map(r => ({
        calificacion: r.calificacion,
        total_pendiente: parseFloat(r.total_pendiente)
      })),
      KSMC_mensuales: {
        ingresos: KSMC_ingresosMensuales.map(i => ({ mes: i.mes, total: parseFloat(i.total) })),
        egresos: KSMC_egresosMensuales.map(e => ({ mes: e.mes, total: parseFloat(e.total) })),
        gastos: KSMC_gastosMensuales.map(g => ({ mes: g.mes, total: parseFloat(g.total) }))
      },
      KSMC_kpis: {
        totalEnRiesgo: parseFloat(KSMC_kpisEnRiesgo[0].total),
        eficienciaRecaudo: KSMC_kpisEficiencia[0].total > 0 
          ? (KSMC_kpisEficiencia[0].pagado / KSMC_kpisEficiencia[0].total) * 100 
          : 100,
        balanceDisponible: parseFloat(KSMC_kpisBalance[0].ingresos) - parseFloat(KSMC_kpisBalance[0].gastos)
      }
    };
  }
};

module.exports = KSMC_reporteModel;
