const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

async function KSMC_verificarAdmin() {
  const KSMC_pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    const [KSMC_existente] = await KSMC_pool.query(
      'SELECT id_persona, identificacion, nombres, rol, password FROM personas WHERE identificacion = ?',
      ['1000000000']
    );

    if (KSMC_existente.length === 0) {
      console.log('El usuario administrador NO existe en la base de datos.');
      console.log('Se creara ahora...');
      
      const KSMC_hash = await bcrypt.hash('admin123', 10);
      await KSMC_pool.query(
        `INSERT INTO personas (identificacion, nombres, direccion, telefono, calificacion, rol, observacion, password, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
        ['1000000000', 'Administrador KSMC', 'Oficina Central', '3000000000', '', 'Administrador', 'Usuario administrador inicial del sistema', KSMC_hash]
      );
      console.log('Usuario administrador creado exitosamente.');
    } else {
      const KSMC_usuario = KSMC_existente[0];
      console.log('Usuario encontrado:');
      console.log('  ID:', KSMC_usuario.id_persona);
      console.log('  Nombre:', KSMC_usuario.nombres);
      console.log('  Rol:', KSMC_usuario.rol);
      
      if (KSMC_usuario.password) {
        const KSMC_coincide = await bcrypt.compare('admin123', KSMC_usuario.password);
        console.log('  Password hash:', KSMC_usuario.password.substring(0, 20) + '...');
        console.log('  Password "admin123" coincide:', KSMC_coincide);
        
        if (!KSMC_coincide) {
          console.log('\nLa contrasena no coincide. Se restablecera a "admin123"...');
          const KSMC_nuevoHash = await bcrypt.hash('admin123', 10);
          await KSMC_pool.query('UPDATE personas SET password = ? WHERE id_persona = ?', [KSMC_nuevoHash, KSMC_usuario.id_persona]);
          console.log('Contrasena restablecida exitosamente.');
        } else {
          console.log('\nLa contrasena "admin123" ya es correcta.');
          console.log('Si no puedes iniciar sesion, verifica que estes enviando correctamente la identificacion y contrasena.');
        }
      } else {
        console.log('  El usuario no tiene contrasena asignada. Se asignara "admin123"...');
        const KSMC_hash = await bcrypt.hash('admin123', 10);
        await KSMC_pool.query('UPDATE personas SET password = ? WHERE id_persona = ?', [KSMC_hash, KSMC_usuario.id_persona]);
        console.log('Contrasena asignada exitosamente.');
      }
    }
  } catch (KSMC_error) {
    console.error('Error:', KSMC_error.message);
  } finally {
    await KSMC_pool.end();
  }
}

KSMC_verificarAdmin();
