const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../backend/.env' });

async function KSMC_activarAdmin() {
  const KSMC_pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    const [KSMC_result] = await KSMC_pool.query(
      'UPDATE personas SET estado = "activo" WHERE identificacion = ?',
      ['1000000000']
    );

    console.log('Filas afectadas:', KSMC_result.affectedRows);
    if (KSMC_result.affectedRows > 0) {
      console.log('Usuario administrador activado exitosamente.');
      console.log('Credenciales: 1000000000 / admin123');
    } else {
      console.log('No se encontro el usuario para activar.');
    }
  } catch (KSMC_error) {
    console.error('Error:', KSMC_error.message);
  } finally {
    await KSMC_pool.end();
  }
}

KSMC_activarAdmin();
