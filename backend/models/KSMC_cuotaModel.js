const KSMC_pool = require('../config/KSMC_db');

const KSMC_cuotaModel = {
  async KSMC_obtenerTodas() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT c.*, p.id_prestamo, pe.nombres as nombre_persona, pe.identificacion as identificacion_persona
       FROM cuotas c
       JOIN prestamos p ON c.prestamo = p.id_prestamo
       JOIN personas pe ON p.persona = pe.id_persona
       ORDER BY p.id_prestamo DESC, c.nro_cuota ASC`
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorPrestamo(KSMC_prestamoId) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT c.*, pe.nombres as nombre_persona
       FROM cuotas c
       JOIN prestamos p ON c.prestamo = p.id_prestamo
       JOIN personas pe ON p.persona = pe.id_persona
       WHERE c.prestamo = ?
       ORDER BY c.nro_cuota ASC`,
      [KSMC_prestamoId]
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorPersona(KSMC_personaId) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT c.*, p.id_prestamo, pe.nombres as nombre_persona, pe.identificacion as identificacion_persona
       FROM cuotas c
       JOIN prestamos p ON c.prestamo = p.id_prestamo
       JOIN personas pe ON p.persona = pe.id_persona
       WHERE p.persona = ?
       ORDER BY p.id_prestamo DESC, c.nro_cuota ASC`,
      [KSMC_personaId]
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorId(KSMC_id) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT c.*, pe.nombres as nombre_persona, pe.identificacion as identificacion_persona
       FROM cuotas c
       JOIN prestamos p ON c.prestamo = p.id_prestamo
       JOIN personas pe ON p.persona = pe.id_persona
       WHERE c.id_cuota = ?`,
      [KSMC_id]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_crear(KSMC_datos) {
    const { KSMC_fechaPago, KSMC_nroCuota, KSMC_valor, KSMC_tipo, KSMC_prestamo } = KSMC_datos;

    const [KSMC_result] = await KSMC_pool.query(
      `INSERT INTO cuotas (fecha_pago, nro_cuota, valor, tipo, prestamo, estado) 
       VALUES (?, ?, ?, ?, ?, 'pendiente')`,
      [KSMC_fechaPago, KSMC_nroCuota, KSMC_valor, KSMC_tipo, KSMC_prestamo]
    );

    return KSMC_result.insertId;
  },

  async KSMC_actualizar(KSMC_id, KSMC_datos) {
    const { KSMC_fechaPago, KSMC_nroCuota, KSMC_valor, KSMC_estado, KSMC_movimiento, KSMC_fechaRecaudo } = KSMC_datos;

    await KSMC_pool.query(
      `UPDATE cuotas 
       SET fecha_pago = ?, nro_cuota = ?, valor = ?, estado = ?, movimiento = ?, fecha_recaudo = ?
       WHERE id_cuota = ?`,
      [
        KSMC_fechaPago,
        KSMC_nroCuota,
        KSMC_valor,
        KSMC_estado,
        KSMC_movimiento || null,
        KSMC_fechaRecaudo || null,
        KSMC_id
      ]
    );
  },

  async KSMC_actualizarEstado(KSMC_id, KSMC_estado, KSMC_fechaRecaudo, KSMC_movimiento) {
    await KSMC_pool.query(
      `UPDATE cuotas SET estado = ?, fecha_recaudo = ?, movimiento = ? WHERE id_cuota = ?`,
      [KSMC_estado, KSMC_fechaRecaudo, KSMC_movimiento, KSMC_id]
    );
  },

  async KSMC_actualizarVencidas() {
    await KSMC_pool.query(
      `UPDATE cuotas SET estado = 'vencida' WHERE estado = 'pendiente' AND fecha_pago < CURDATE()`
    );
    await KSMC_pool.query(
      `UPDATE prestamos p 
       SET p.estado = 'en mora' 
       WHERE p.estado = 'activo' 
         AND EXISTS (SELECT 1 FROM cuotas c WHERE c.prestamo = p.id_prestamo AND c.estado = 'vencida')`
    );
  },

  async KSMC_generarCuotas(KSMC_prestamoId, KSMC_cantidad, KSMC_valorCuota, KSMC_fechaInicio, KSMC_tipo, KSMC_intervaloDias) {
    const KSMC_cuotas = [];
    let KSMC_fecha = new Date(KSMC_fechaInicio);

    for (let i = 1; i <= KSMC_cantidad; i++) { //para generar las cuotas
      const [KSMC_result] = await KSMC_pool.query(
        `INSERT INTO cuotas (fecha_pago, nro_cuota, valor, tipo, prestamo, estado) 
         VALUES (?, ?, ?, ?, ?, 'pendiente')`,
        [KSMC_fecha.toISOString().split('T')[0], i, KSMC_valorCuota, KSMC_tipo, KSMC_prestamoId]
      );
      KSMC_cuotas.push(KSMC_result.insertId);

      KSMC_fecha.setDate(KSMC_fecha.getDate() + KSMC_intervaloDias);
    }

    return KSMC_cuotas;
  }
};

module.exports = KSMC_cuotaModel;
