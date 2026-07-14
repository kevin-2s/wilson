const KSMC_pool = require('../config/KSMC_db');

const KSMC_personaModel = {
  async KSMC_obtenerTodas() {
    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT * FROM personas WHERE estado = "activo" ORDER BY id_persona DESC'
    );
    return KSMC_rows;
  },

  async KSMC_obtenerPorId(KSMC_id) {
    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT * FROM personas WHERE id_persona = ? AND estado = "activo"',
      [KSMC_id]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_obtenerPorIdentificacion(KSMC_identificacion) {
    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT * FROM personas WHERE identificacion = ? AND estado = "activo"',
      [KSMC_identificacion]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_obtenerPorIdentificacionSinEstado(KSMC_identificacion) {
    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT * FROM personas WHERE identificacion = ?',
      [KSMC_identificacion]
    );
    return KSMC_rows[0] || null;
  },

  async KSMC_crear(KSMC_datos) {
    const {
      KSMC_identificacion,
      KSMC_nombres,
      KSMC_direccion,
      KSMC_telefono,
      KSMC_calificacion,
      KSMC_rol,
      KSMC_observacion,
      KSMC_token,
      KSMC_password
    } = KSMC_datos;

    const [KSMC_result] = await KSMC_pool.query(
      `INSERT INTO personas 
       (identificacion, nombres, direccion, telefono, calificacion, rol, observacion, token, password, estado) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
      [
        KSMC_identificacion,
        KSMC_nombres,
        KSMC_direccion || '',
        KSMC_telefono,
        KSMC_calificacion || '',
        KSMC_rol,
        KSMC_observacion || '',
        KSMC_token || null,
        KSMC_password || null
      ]
    );

    return KSMC_result.insertId;
  },

  async KSMC_actualizar(KSMC_id, KSMC_datos) {
    const {
      KSMC_identificacion,
      KSMC_nombres,
      KSMC_direccion,
      KSMC_telefono,
      KSMC_calificacion,
      KSMC_rol,
      KSMC_observacion,
      KSMC_password
    } = KSMC_datos;

    const KSMC_campos = [
      'identificacion = ?',
      'nombres = ?',
      'direccion = ?',
      'telefono = ?',
      'calificacion = ?',
      'rol = ?',
      'observacion = ?'
    ];
    const KSMC_valores = [
      KSMC_identificacion,
      KSMC_nombres,
      KSMC_direccion || '',
      KSMC_telefono,
      KSMC_calificacion || '',
      KSMC_rol,
      KSMC_observacion || ''
    ];

    if (KSMC_password) {
      KSMC_campos.push('password = ?');
      KSMC_valores.push(KSMC_password);
    }

    KSMC_valores.push(KSMC_id);

    await KSMC_pool.query(
      `UPDATE personas SET ${KSMC_campos.join(', ')} WHERE id_persona = ?`,
      KSMC_valores
    );
  },

  async KSMC_eliminar(KSMC_id) {
    await KSMC_pool.query(
      'UPDATE personas SET estado = "inactivo" WHERE id_persona = ?',
      [KSMC_id]
    );
  },

  async KSMC_filtrarPorRol(KSMC_rol) {
    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT * FROM personas WHERE rol = ? AND estado = "activo" ORDER BY id_persona DESC',
      [KSMC_rol]
    );
    return KSMC_rows;
  },

  async KSMC_buscar(KSMC_termino) {
    const [KSMC_rows] = await KSMC_pool.query(
      `SELECT * FROM personas 
       WHERE (nombres LIKE ? OR identificacion LIKE ?) AND estado = "activo"
       ORDER BY id_persona DESC`,
      [`%${KSMC_termino}%`, `%${KSMC_termino}%`]
    );
    return KSMC_rows;
  }
};

module.exports = KSMC_personaModel;
