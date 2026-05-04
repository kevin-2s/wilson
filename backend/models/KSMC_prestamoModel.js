const KSMC_pool = require('../config/KSMC_db');

const KSMC_prestamoModel = {
  async KSMC_obtenerTodos() {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT p.*, pe.nombres as nombre_persona, pe.identificacion as identificacion_persona,
              fi.nombres as nombre_fiador
       FROM prestamos p
       JOIN personas pe ON p.persona = pe.id_persona
       LEFT JOIN personas fi ON p.fiador = fi.id_persona
       ORDER BY p.id_prestamo DESC`
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorId(KSMC_id) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT p.*, pe.nombres as nombre_persona, pe.identificacion as identificacion_persona,
              fi.nombres as nombre_fiador
       FROM prestamos p
       JOIN personas pe ON p.persona = pe.id_persona
       LEFT JOIN personas fi ON p.fiador = fi.id_persona
       WHERE p.id_prestamo = ?`,
      [KSMC_id]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_crear(KSMC_datos) {
    const {
      KSMC_fecha,
      KSMC_fechaPrestamo,
      KSMC_interes,
      KSMC_tiempo,
      KSMC_valorPrestado,
      KSMC_valorFuturo,
      KSMC_tipo,
      KSMC_persona,
      KSMC_movimiento,
      KSMC_fiador
    } = KSMC_datos;

    const [KSMC_result] = await KSMC_pool.query(
      `INSERT INTO prestamos 
       (fecha, fecha_prestamo, interes, tiempo, valor_prestado, valor_futuro, tipo, persona, movimiento, fiador, estado) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
      [
        KSMC_fecha,
        KSMC_fechaPrestamo,
        KSMC_interes,
        KSMC_tiempo,
        KSMC_valorPrestado,
        KSMC_valorFuturo,
        KSMC_tipo,
        KSMC_persona,
        KSMC_movimiento || null,
        KSMC_fiador || null
      ]
    );

    return KSMC_result.insertId;
  },

  async KSMC_actualizar(KSMC_id, KSMC_datos) {
    const {
      KSMC_fechaPrestamo,
      KSMC_interes,
      KSMC_tiempo,
      KSMC_valorPrestado,
      KSMC_valorFuturo,
      KSMC_tipo,
      KSMC_fiador,
      KSMC_estado
    } = KSMC_datos;

    await KSMC_pool.query(
      `UPDATE prestamos 
       SET fecha_prestamo = ?, interes = ?, tiempo = ?, valor_prestado = ?, 
           valor_futuro = ?, tipo = ?, fiador = ?, estado = ?
       WHERE id_prestamo = ?`,
      [
        KSMC_fechaPrestamo,
        KSMC_interes,
        KSMC_tiempo,
        KSMC_valorPrestado,
        KSMC_valorFuturo,
        KSMC_tipo,
        KSMC_fiador || null,
        KSMC_estado,
        KSMC_id
      ]
    );
  },

  async KSMC_actualizarEstado(KSMC_id, KSMC_estado) {
    await KSMC_pool.query(
      'UPDATE prestamos SET estado = ? WHERE id_prestamo = ?',
      [KSMC_estado, KSMC_id]
    );
  },

  async KSMC_filtrarPorPersona(KSMC_personaId) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT p.*, pe.nombres as nombre_persona
       FROM prestamos p
       JOIN personas pe ON p.persona = pe.id_persona
       WHERE p.persona = ?
       ORDER BY p.id_prestamo DESC`,
      [KSMC_personaId]
    );
    return KSMC_rows;
  },

  async KSMC_filtrarPorEstado(KSMC_estado) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT p.*, pe.nombres as nombre_persona
       FROM prestamos p
       JOIN personas pe ON p.persona = pe.id_persona
       WHERE p.estado = ?
       ORDER BY p.id_prestamo DESC`,
      [KSMC_estado]
    );
    return KSMC_rows;
  },

  async KSMC_calcularKSMC_valorFuturo(KSMC_valorPrestado, KSMC_interes) {
    return KSMC_valorPrestado * (1 + KSMC_interes / 100);
  }
};

module.exports = KSMC_prestamoModel;
