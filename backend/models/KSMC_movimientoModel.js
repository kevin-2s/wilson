const KSMC_pool = require('../config/KSMC_db');

const KSMC_movimientoModel = {
  async KSMC_obtenerTodos() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT m.*, s.sociedad as nombre_sociedad
       FROM movimientos m
       LEFT JOIN sociedades s ON m.sociedad = s.id_sociedad
       ORDER BY m.fecha DESC`
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorId(KSMC_id) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT m.*, s.sociedad as nombre_sociedad
       FROM movimientos m
       LEFT JOIN sociedades s ON m.sociedad = s.id_sociedad
       WHERE m.id_movimiento = ?`,
      [KSMC_id]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_crear(KSMC_datos) {
    const { KSMC_fecha, KSMC_sociedad, KSMC_valor, KSMC_caja, KSMC_tipo, KSMC_estado } = KSMC_datos;

    const [KSMC_result] = await KSMC_pool.query(
      `INSERT INTO movimientos (fecha, sociedad, valor, caja, tipo, estado) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [KSMC_fecha, KSMC_sociedad || null, KSMC_valor, KSMC_caja || '', KSMC_tipo, KSMC_estado || 'activo']
    );

    return KSMC_result.insertId;
  },

  async KSMC_filtrarPorTipo(KSMC_tipo) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT m.*, s.sociedad as nombre_sociedad
       FROM movimientos m
       LEFT JOIN sociedades s ON m.sociedad = s.id_sociedad
       WHERE m.tipo = ?
       ORDER BY m.fecha DESC`,
      [KSMC_tipo]
    );
    return KSMC_rows;
  },

  async KSMC_filtrarPorFecha(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT m.*, s.sociedad as nombre_sociedad
       FROM movimientos m
       LEFT JOIN sociedades s ON m.sociedad = s.id_sociedad
       WHERE m.fecha BETWEEN ? AND ?
       ORDER BY m.fecha DESC`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );
    return KSMC_rows;
  },

  async KSMC_totalIngresos(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM movimientos 
       WHERE tipo = 'ingreso' AND fecha BETWEEN ? AND ? AND estado = 'activo'`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );
    return KSMC_rows[0].total;
  },

  async KSMC_totalEgresos(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM movimientos 
       WHERE tipo = 'egreso' AND fecha BETWEEN ? AND ? AND estado = 'activo'`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );
    return KSMC_rows[0].total;
  }
};

module.exports = KSMC_movimientoModel;
