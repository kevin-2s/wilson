const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const KSMC_personaModel = require('../models/KSMC_personaModel');
const { KSMC_SECRETO } = require('../middleware/KSMC_authMiddleware');

function KSMC_generarToken(KSMC_persona) {
  return jwt.sign(
    {
      id_persona: KSMC_persona.id_persona,
      rol: KSMC_persona.rol,
      nombres: KSMC_persona.nombres,
      identificacion: KSMC_persona.identificacion
    },
    KSMC_SECRETO,
    { expiresIn: process.env.JWT_EXPIRES || '8h' }
  );
}

const KSMC_authController = {
  async KSMC_login(KSMC_req, KSMC_res) {
    try {
      const { identificacion, password } = KSMC_req.body;

      if (!identificacion || !password) {
        return KSMC_res.status(400).json({
          KSMC_error: 'La identificacion y la contrasena son obligatorias'
        });
      }

      const KSMC_persona = await KSMC_personaModel.KSMC_obtenerPorIdentificacion(identificacion);

      if (!KSMC_persona) {
        return KSMC_res.status(401).json({ KSMC_error: 'Credenciales incorrectas' });
      }

      if (!KSMC_persona.password) {
        return KSMC_res.status(401).json({
          KSMC_error: 'Esta cuenta no tiene contrasena asignada. Contacte al administrador.'
        });
      }

      const KSMC_coincide = await bcrypt.compare(password, KSMC_persona.password);

      if (!KSMC_coincide) {
        return KSMC_res.status(401).json({ KSMC_error: 'Credenciales incorrectas' });
      }

      const KSMC_token = KSMC_generarToken(KSMC_persona);

      KSMC_res.status(200).json({
        KSMC_mensaje: 'Inicio de sesion exitoso',
        KSMC_token,
        KSMC_usuario: {
          id_persona: KSMC_persona.id_persona,
          nombres: KSMC_persona.nombres,
          identificacion: KSMC_persona.identificacion,
          rol: KSMC_persona.rol,
          telefono: KSMC_persona.telefono
        }
      });
    } catch (KSMC_error) {
      console.error('KSMC_error en login:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al iniciar sesion' });
    }
  },

  async KSMC_yo(KSMC_req, KSMC_res) {
    try {
      const KSMC_persona = await KSMC_personaModel.KSMC_obtenerPorId(KSMC_req.KSMC_usuario.id_persona);

      if (!KSMC_persona) {
        return KSMC_res.status(404).json({ KSMC_error: 'Usuario no encontrado' });
      }

      KSMC_res.status(200).json({
        id_persona: KSMC_persona.id_persona,
        nombres: KSMC_persona.nombres,
        identificacion: KSMC_persona.identificacion,
        rol: KSMC_persona.rol,
        telefono: KSMC_persona.telefono
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener usuario:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el usuario' });
    }
  }
};

module.exports = KSMC_authController;
