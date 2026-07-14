const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

async function KSMC_probarLogin() {
  const KSMC_pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  const KSMC_identificacion = '1000000000';
  const KSMC_password = 'admin123';

  try {
    console.log('Probando login con:', KSMC_identificacion, '/', KSMC_password);

    const [KSMC_rows] = await KSMC_pool.query(
      'SELECT * FROM personas WHERE identificacion = ? AND estado = "activo"',
      [KSMC_identificacion]
    );

    if (KSMC_rows.length === 0) {
      console.log('ERROR: Usuario no encontrado o inactivo');
      return;
    }

    const KSMC_persona = KSMC_rows[0];
    console.log('Usuario encontrado:', KSMC_persona.nombres, '- Rol:', KSMC_persona.rol);
    console.log('Tiene password hash:', !!KSMC_persona.password);

    if (!KSMC_persona.password) {
      console.log('ERROR: Usuario sin password');
      return;
    }

    const KSMC_coincide = await bcrypt.compare(KSMC_password, KSMC_persona.password);
    console.log('Password coincide:', KSMC_coincide);

    if (KSMC_coincide) {
      console.log('LOGIN EXITOSO');
    } else {
      console.log('ERROR: Password incorrecto');
    }

  } catch (KSMC_error) {
    console.error('Error:', KSMC_error.message);
  } finally {
    await KSMC_pool.end();
  }
}

KSMC_probarLogin();
