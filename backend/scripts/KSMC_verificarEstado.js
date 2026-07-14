const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../backend/.env' });

async function KSMC_verificarEstado() {
  const KSMC_pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT id_persona, identificacion, nombres, rol, estado, password FROM personas WHERE identificacion = ?',
      ['1000000000']
    );

    if (KSMC_rows.length === 0) {
      console.log('Usuario NO existe en la base de datos.');
      return;
    }

    const KSMC_usuario = KSMC_rows[0];
    console.log('Usuario encontrado:');
    console.log('  ID:', KSMC_usuario.id_persona);
    console.log('  Nombre:', KSMC_usuario.nombres);
    console.log('  Rol:', KSMC_usuario.rol);
    console.log('  Estado:', KSMC_usuario.estado);
    console.log('  Tiene password:', !!KSMC_usuario.password);
    console.log('  Hash:', KSMC_usuario.password ? KSMC_usuario.password.substring(0, 30) + '...' : 'N/A');
  } catch (KSMC_error) {
    console.error('Error:', KSMC_error.message);
  } finally {
    await KSMC_pool.end();
  }
}

KSMC_verificarEstado();
