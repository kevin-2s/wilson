const KSMC_personaModel = require('../models/KSMC_personaModel');
const bcrypt = require('bcryptjs');

const KSMC_rolesValidos = ['Administrador', 'Cliente', 'Cobrador'];

const KSMC_personaController = {
  async KSMC_obtenerTodas(KSMC_req, KSMC_res) {
    try {
      const KSMC_personas = await KSMC_personaModel.KSMC_obtenerTodas();
      KSMC_res.status(200).json(KSMC_personas);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener personas:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener las personas' });
    }
  },

  async KSMC_obtenerPorId(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_persona = await KSMC_personaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_persona) {
        return KSMC_res.status(404).json({ KSMC_error: 'Persona no encontrada' });
      }

      KSMC_res.status(200).json(KSMC_persona);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener persona:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener la persona' });
    }
  },

  async KSMC_crear(KSMC_req, KSMC_res) {
    try {
      const {
        identificacion,
        nombres,
        direccion,
        telefono,
        calificacion,
        rol,
        observacion,
        token,
        password
      } = KSMC_req.body;

      if (!identificacion || !nombres || !telefono || !rol) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los campos identificacion, nombres, telefono y rol son obligatorios'
        });
      }

      if (!KSMC_rolesValidos.includes(rol)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El rol debe ser uno de: ${KSMC_rolesValidos.join(', ')}`
        });
      }

      const KSMC_personaExistente = await KSMC_personaModel.KSMC_obtenerPorIdentificacionSinEstado(identificacion);

      if (KSMC_personaExistente) {
        if (KSMC_personaExistente.estado === 'activo') {
          return KSMC_res.status(409).json({
            KSMC_error: 'Ya existe una persona activa con esa identificacion'
          });
        }
        return KSMC_res.status(409).json({
          KSMC_error: 'Ya existe un registro (inactivo) con esa identificacion. Use una identificacion diferente o reactive el registro existente.'
        });
      }

      const KSMC_passwordHash = password ? await bcrypt.hash(password, 10) : null;

      let KSMC_nuevoId;
      try {
        KSMC_nuevoId = await KSMC_personaModel.KSMC_crear({
          KSMC_identificacion: identificacion,
          KSMC_nombres: nombres,
          KSMC_direccion: direccion || '',
          KSMC_telefono: telefono,
          KSMC_calificacion: calificacion || '',
          KSMC_rol: rol,
          KSMC_observacion: observacion || '',
          KSMC_token: token || null,
          KSMC_password: KSMC_passwordHash
        });
      } catch (KSMC_errorBD) {
        if (KSMC_errorBD.code === 'ER_DUP_ENTRY' || KSMC_errorBD.errno === 1062) {
          return KSMC_res.status(409).json({
            KSMC_error: 'Ya existe una persona con esa identificacion'
          });
        }
        throw KSMC_errorBD;
      }

      const KSMC_nuevaPersona = await KSMC_personaModel.KSMC_obtenerPorId(KSMC_nuevoId);

      KSMC_res.status(201).json({
        KSMC_mensaje: 'Persona creada exitosamente',
        KSMC_persona: KSMC_nuevaPersona
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al crear persona:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al crear la persona' });
    }
  },

  async KSMC_actualizar(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const {
        identificacion,
        nombres,
        direccion,
        telefono,
        calificacion,
        rol,
        observacion,
        password
      } = KSMC_req.body;

      if (!identificacion || !nombres || !telefono || !rol) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los campos identificacion, nombres, telefono y rol son obligatorios'
        });
      }

      if (!KSMC_rolesValidos.includes(rol)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El rol debe ser uno de: ${KSMC_rolesValidos.join(', ')}`
        });
      }

      const KSMC_personaExistente = await KSMC_personaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_personaExistente) {
        return KSMC_res.status(404).json({ KSMC_error: 'Persona no encontrada' });
      }

      if (KSMC_personaExistente.identificacion !== identificacion) {
        const KSMC_personaConMismaId = await KSMC_personaModel.KSMC_obtenerPorIdentificacionSinEstado(identificacion);
        if (KSMC_personaConMismaId) {
          return KSMC_res.status(409).json({
            KSMC_error: 'Ya existe otra persona con esa identificacion'
          });
        }
      }

      await KSMC_personaModel.KSMC_actualizar(KSMC_id, {
        KSMC_identificacion: identificacion,
        KSMC_nombres: nombres,
        KSMC_direccion: direccion || '',
        KSMC_telefono: telefono,
        KSMC_calificacion: calificacion || '',
        KSMC_rol: rol,
        KSMC_observacion: observacion || '',
        KSMC_password: password ? await bcrypt.hash(password, 10) : null
      });

      const KSMC_personaActualizada = await KSMC_personaModel.KSMC_obtenerPorId(KSMC_id);

      KSMC_res.status(200).json({
        KSMC_mensaje: 'Persona actualizada exitosamente',
        KSMC_persona: KSMC_personaActualizada
      });
    } catch (KSMC_error) {
      if (KSMC_error.code === 'ER_DUP_ENTRY' || KSMC_error.errno === 1062) {
        return KSMC_res.status(409).json({ KSMC_error: 'Ya existe otra persona con esa identificacion' });
      }
      console.error('KSMC_error al actualizar persona:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al actualizar la persona' });
    }
  },

  async KSMC_eliminar(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);

      const KSMC_personaExistente = await KSMC_personaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_personaExistente) {
        return KSMC_res.status(404).json({ KSMC_error: 'Persona no encontrada' });
      }

      await KSMC_personaModel.KSMC_eliminar(KSMC_id);

      KSMC_res.status(200).json({ KSMC_mensaje: 'Persona eliminada exitosamente' });
    } catch (KSMC_error) {
      console.error('KSMC_error al eliminar persona:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al eliminar la persona' });
    }
  },

  async KSMC_filtrarPorRol(KSMC_req, KSMC_res) {
    try {
      const KSMC_rol = KSMC_req.params.KSMC_rol;

      if (!KSMC_rolesValidos.includes(KSMC_rol)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El rol debe ser uno de: ${KSMC_rolesValidos.join(', ')}`
        });
      }

      const KSMC_personas = await KSMC_personaModel.KSMC_filtrarPorRol(KSMC_rol);
      KSMC_res.status(200).json(KSMC_personas);
    } catch (KSMC_error) {
      console.error('KSMC_error al filtrar personas por rol:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al filtrar personas por rol' });
    }
  },

  async KSMC_buscar(KSMC_req, KSMC_res) {
    try {
      const KSMC_termino = KSMC_req.query.KSMC_termino || '';

      if (!KSMC_termino) {
        const KSMC_personas = await KSMC_personaModel.KSMC_obtenerTodas();
        return KSMC_res.status(200).json(KSMC_personas);
      }

      const KSMC_personas = await KSMC_personaModel.KSMC_buscar(KSMC_termino);
      KSMC_res.status(200).json(KSMC_personas);
    } catch (KSMC_error) {
      console.error('KSMC_error al buscar personas:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al buscar personas' });
    }
  }
};

module.exports = KSMC_personaController;
