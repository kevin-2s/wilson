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
  }
};

module.exports = KSMC_reporteModel;
