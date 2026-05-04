const KSMC_pool = require('../config/KSMC_db');

const KSMC_gastoModel = {
  async KSMC_obtenerTodos() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT g.*, m.tipo as tipo_movimiento
       FROM gastos g
       LEFT JOIN movimientos m ON g.movimiento = m.id_movimiento
       WHERE g.estado = 'activo'
       ORDER BY g.fecha DESC`
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorId(KSMC_id) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT g.*
       FROM gastos g
       WHERE g.id_gasto = ? AND g.estado = 'activo'`,
      [KSMC_id]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_crear(KSMC_datos) {
    const { KSMC_fecha, KSMC_detalle, KSMC_tipo, KSMC_valor, KSMC_movimiento } = KSMC_datos;

    const [KSMC_result] = await KSMC_pool.query(
      `INSERT INTO gastos (fecha, detalle, tipo, valor, movimiento, estado) 
       VALUES (?, ?, ?, ?, ?, 'activo')`,
      [KSMC_fecha, KSMC_detalle, KSMC_tipo || 'operativo', KSMC_valor, KSMC_movimiento || null]
    );

    return KSMC_result.insertId;
  },

  async KSMC_actualizar(KSMC_id, KSMC_datos) {
    const { KSMC_fecha, KSMC_detalle, KSMC_valor } = KSMC_datos;

    await KSMC_pool.query(
      `UPDATE gastos SET fecha = ?, detalle = ?, valor = ? WHERE id_gasto = ?`,
      [KSMC_fecha, KSMC_detalle, KSMC_valor, KSMC_id]
    );
  },

  async KSMC_eliminar(KSMC_id) {
    await KSMC_pool.query(
      `UPDATE gastos SET estado = 'anulado' WHERE id_gasto = ?`,
      [KSMC_id]
    );
  },

  async KSMC_filtrarPorFecha(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT g.*
       FROM gastos g
       WHERE g.fecha BETWEEN ? AND ? AND g.estado = 'activo'
       ORDER BY g.fecha DESC`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );
    return KSMC_rows;
  },

  async KSMC_totalGastos(KSMC_fechaInicio, KSMC_fechaFin) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT COALESCE(SUM(valor), 0) as total 
       FROM gastos 
       WHERE fecha BETWEEN ? AND ? AND estado = 'activo'`,
      [KSMC_fechaInicio, KSMC_fechaFin]
    );
    return KSMC_rows[0].total;
  }
};

module.exports = KSMC_gastoModel;
