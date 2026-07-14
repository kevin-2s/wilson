const bcrypt = require('bcryptjs');
const KSMC_pool = require('../config/KSMC_db');

const KSMC_admin = {
  identificacion: '1000000000',
  nombres: 'Administrador KSMC',
  direccion: 'Oficina Central',
  telefono: '3000000000',
  calificacion: '',
  rol: 'Administrador',
  observacion: 'Usuario administrador inicial del sistema',
  password: 'admin123'
};

async function KSMC_ejecutar() {
  try {
    const [KSMC_existente] = await KSMC_pool.query(
      'SELECT id_persona FROM personas WHERE identificacion = ?',
      [KSMC_admin.identificacion]
    );

    if (KSMC_existente.length > 0) {
      console.log('Ya existe un usuario con esa identificacion. No se creo nada.');
      process.exit(0);
    }

    const KSMC_hash = await bcrypt.hash(KSMC_admin.password, 10);

    await KSMC_pool.query(
      `INSERT INTO personas
       (identificacion, nombres, direccion, telefono, calificacion, rol, observacion, password, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
      [
        KSMC_admin.identificacion,
        KSMC_admin.nombres,
        KSMC_admin.direccion,
        KSMC_admin.telefono,
        KSMC_admin.calificacion,
        KSMC_admin.rol,
        KSMC_admin.observacion,
        KSMC_hash
      ]
    );

    console.log('Usuario administrador creado:');
    console.log(`  Identificacion: ${KSMC_admin.identificacion}`);
    console.log(`  Contrasena:      ${KSMC_admin.password}`);
    console.log('Inicie sesion con esas credenciales.');
    process.exit(0);
  } catch (KSMC_error) {
    console.error('Error al crear el usuario administrador:', KSMC_error);
    process.exit(1);
  }
}

KSMC_ejecutar();
