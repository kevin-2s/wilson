const KSMC_prestamoModel = require('../models/KSMC_prestamoModel');
const KSMC_cuotaModel = require('../models/KSMC_cuotaModel');
const KSMC_movimientoModel = require('../models/KSMC_movimientoModel');

const KSMC_tiposValidos = ['mensual', 'quincenal', 'semanal', 'diario'];
const KSMC_estadosValidos = ['activo', 'finalizado', 'en mora'];

const KSMC_prestamoController = {
  async KSMC_obtenerTodos(KSMC_req, KSMC_res) {
    try {
      let KSMC_prestamos;
      if (KSMC_req.KSMC_usuario && KSMC_req.KSMC_usuario.rol === 'Cliente') {
        KSMC_prestamos = await KSMC_prestamoModel.KSMC_filtrarPorPersona(KSMC_req.KSMC_usuario.id_persona);
      } else {
        KSMC_prestamos = await KSMC_prestamoModel.KSMC_obtenerTodos();
      }
      KSMC_res.status(200).json(KSMC_prestamos);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener prestamos:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener los prestamos' });
    }
  },

  async KSMC_obtenerPorId(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_prestamo = await KSMC_prestamoModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_prestamo) {
        return KSMC_res.status(404).json({ KSMC_error: 'Prestamo no encontrado' });
      }

      if (KSMC_req.KSMC_usuario && KSMC_req.KSMC_usuario.rol === 'Cliente'
          && KSMC_prestamo.persona !== KSMC_req.KSMC_usuario.id_persona) {
        return KSMC_res.status(403).json({ KSMC_error: 'No tiene permiso para ver este prestamo.' });
      }

      KSMC_res.status(200).json(KSMC_prestamo);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener prestamo:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el prestamo' });
    }
  },

  async KSMC_crear(KSMC_req, KSMC_res) {
    try {
      const {
        fecha_prestamo,
        interes,
        tiempo,
        valor_prestado,
        tipo,
        persona,
        fiador
      } = KSMC_req.body;

      if (!fecha_prestamo || !interes || !tiempo || !valor_prestado || !tipo || !persona) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los campos fecha_prestamo, interes, tiempo, valor_prestado, tipo y persona son obligatorios'
        });
      }

      if (!KSMC_tiposValidos.includes(tipo)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El tipo debe ser uno de: ${KSMC_tiposValidos.join(', ')}`
        });
      }

      const KSMC_valorPrestado = parseFloat(valor_prestado);
      const KSMC_interes = parseFloat(interes);
      const KSMC_valorFuturo = KSMC_valorPrestado * (1 + KSMC_interes / 100);

      const KSMC_nuevoId = await KSMC_prestamoModel.KSMC_crear({
        KSMC_fecha: new Date(),
        KSMC_fechaPrestamo: fecha_prestamo,
        KSMC_interes: KSMC_interes,
        KSMC_tiempo: parseInt(tiempo),
        KSMC_valorPrestado: KSMC_valorPrestado,
        KSMC_valorFuturo: KSMC_valorFuturo,
        KSMC_tipo: tipo,
        KSMC_persona: parseInt(persona),
        KSMC_movimiento: null,
        KSMC_fiador: fiador ? parseInt(fiador) : null
      });

      const KSMC_valorCuota = KSMC_valorFuturo / parseInt(tiempo);
      let KSMC_intervaloDias = 30;

      switch (tipo) {
        case 'mensual':
          KSMC_intervaloDias = 30;
          break;
        case 'quincenal':
          KSMC_intervaloDias = 15;
          break;
        case 'semanal':
          KSMC_intervaloDias = 7;
          break;
        case 'diario':
          KSMC_intervaloDias = 1;
          break;
      }

      await KSMC_cuotaModel.KSMC_generarCuotas(
        KSMC_nuevoId,
        parseInt(tiempo),
        KSMC_valorCuota,
        fecha_prestamo,
        tipo,
        KSMC_intervaloDias
      );

      const KSMC_prestamoCreado = await KSMC_prestamoModel.KSMC_obtenerPorId(KSMC_nuevoId);

      KSMC_res.status(201).json({
        KSMC_mensaje: 'Prestamo creado exitosamente con sus cuotas',
        KSMC_prestamo: KSMC_prestamoCreado
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al crear prestamo:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al crear el prestamo' });
    }
  },

  async KSMC_actualizar(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const {
        fecha_prestamo,
        interes,
        tiempo,
        valor_prestado,
        tipo,
        fiador,
        estado
      } = KSMC_req.body;

      if (estado && !KSMC_estadosValidos.includes(estado)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El estado debe ser uno de: ${KSMC_estadosValidos.join(', ')}`
        });
      }

      const KSMC_prestamoExistente = await KSMC_prestamoModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_prestamoExistente) {
        return KSMC_res.status(404).json({ KSMC_error: 'Prestamo no encontrado' });
      }

      const KSMC_fechaPrestamo = fecha_prestamo || (KSMC_prestamoExistente.fecha_prestamo instanceof Date
        ? KSMC_prestamoExistente.fecha_prestamo.toISOString().split('T')[0]
        : KSMC_prestamoExistente.fecha_prestamo);

      const KSMC_valorPrestado = valor_prestado ? parseFloat(valor_prestado) : parseFloat(KSMC_prestamoExistente.valor_prestado);
      const KSMC_interes = interes ? parseFloat(interes) : parseFloat(KSMC_prestamoExistente.interes);
      const KSMC_valorFuturo = KSMC_valorPrestado * (1 + KSMC_interes / 100);

      await KSMC_prestamoModel.KSMC_actualizar(KSMC_id, {
        KSMC_fechaPrestamo: KSMC_fechaPrestamo,
        KSMC_interes: KSMC_interes,
        KSMC_tiempo: tiempo ? parseInt(tiempo) : KSMC_prestamoExistente.tiempo,
        KSMC_valorPrestado: KSMC_valorPrestado,
        KSMC_valorFuturo: KSMC_valorFuturo,
        KSMC_tipo: tipo || KSMC_prestamoExistente.tipo,
        KSMC_fiador: fiador ? parseInt(fiador) : null,
        KSMC_estado: estado || KSMC_prestamoExistente.estado
      });

      const KSMC_prestamoActualizado = await KSMC_prestamoModel.KSMC_obtenerPorId(KSMC_id);

      KSMC_res.status(200).json({
        KSMC_mensaje: 'Prestamo actualizado exitosamente',
        KSMC_prestamo: KSMC_prestamoActualizado
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al actualizar prestamo:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al actualizar el prestamo' });
    }
  },

  async KSMC_filtrarPorPersona(KSMC_req, KSMC_res) {
    try {
      const KSMC_personaId = parseInt(KSMC_req.params.KSMC_personaId);
      const KSMC_prestamos = await KSMC_prestamoModel.KSMC_filtrarPorPersona(KSMC_personaId);
      KSMC_res.status(200).json(KSMC_prestamos);
    } catch (KSMC_error) {
      console.error('KSMC_error al filtrar prestamos:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al filtrar prestamos' });
    }
  },

  async KSMC_filtrarPorEstado(KSMC_req, KSMC_res) {
    try {
      const KSMC_estado = KSMC_req.params.KSMC_estado;

      if (!KSMC_estadosValidos.includes(KSMC_estado)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El estado debe ser uno de: ${KSMC_estadosValidos.join(', ')}`
        });
      }

      const KSMC_prestamos = await KSMC_prestamoModel.KSMC_filtrarPorEstado(KSMC_estado);
      KSMC_res.status(200).json(KSMC_prestamos);
    } catch (KSMC_error) {
      console.error('KSMC_error al filtrar prestamos por estado:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al filtrar prestamos por estado' });
    }
  },

  async KSMC_cambiarEstado(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const { KSMC_estado } = KSMC_req.body;

      if (!KSMC_estado || !KSMC_estadosValidos.includes(KSMC_estado)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El estado debe ser uno de: ${KSMC_estadosValidos.join(', ')}`
        });
      }

      const KSMC_prestamo = await KSMC_prestamoModel.KSMC_obtenerPorId(KSMC_id);
      if (!KSMC_prestamo) {
        return KSMC_res.status(404).json({ KSMC_error: 'Prestamo no encontrado' });
      }

      const KSMC_transicionesValidas = {
        'activo': ['finalizado', 'en mora'],
        'en mora': ['activo', 'finalizado'],
        'finalizado': []
      };

      if (!KSMC_transicionesValidas[KSMC_prestamo.estado].includes(KSMC_estado)) {
        return KSMC_res.status(400).json({
          KSMC_error: `No se puede cambiar de '${KSMC_prestamo.estado}' a '${KSMC_estado}'`
        });
      }

      if (KSMC_estado === 'finalizado') {
        const KSMC_cuotas = await KSMC_cuotaModel.KSMC_obtenerPorPrestamo(KSMC_id);
        const KSMC_todasPagadas = KSMC_cuotas.every(c => c.estado === 'pagada');
        if (!KSMC_todasPagadas) {
          return KSMC_res.status(400).json({
            KSMC_error: 'No se puede finalizar el prestamo hasta que todas las cuotas esten pagadas'
          });
        }
      }

      await KSMC_prestamoModel.KSMC_actualizarEstado(KSMC_id, KSMC_estado);

      KSMC_res.status(200).json({
        KSMC_mensaje: `Estado cambiado a ${KSMC_estado}`,
        KSMC_estado: KSMC_estado
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al cambiar estado:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al cambiar estado del prestamo' });
    }
  }
};

module.exports = KSMC_prestamoController;
