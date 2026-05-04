const KSMC_movimientoModel = require('../models/KSMC_movimientoModel');

const KSMC_tiposValidos = ['ingreso', 'egreso'];
const KSMC_estadosValidos = ['activo', 'anulado'];

const KSMC_movimientoController = {
  async KSMC_obtenerTodos(KSMC_req, KSMC_res) {
    try {
      const KSMC_movimientos = await KSMC_movimientoModel.KSMC_obtenerTodos();
      KSMC_res.status(200).json(KSMC_movimientos);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener movimientos:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener los movimientos' });
    }
  },

  async KSMC_obtenerPorId(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_movimiento = await KSMC_movimientoModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_movimiento) {
        return KSMC_res.status(404).json({ KSMC_error: 'Movimiento no encontrado' });
      }

      KSMC_res.status(200).json(KSMC_movimiento);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener movimiento:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el movimiento' });
    }
  },

  async KSMC_crear(KSMC_req, KSMC_res) {
    try {
      const { fecha, sociedad, valor, caja, tipo, estado } = KSMC_req.body;

      if (!fecha || !valor || !tipo) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los campos fecha, valor y tipo son obligatorios'
        });
      }

      if (!KSMC_tiposValidos.includes(tipo)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El tipo debe ser uno de: ${KSMC_tiposValidos.join(', ')}`
        });
      }

      const KSMC_nuevoId = await KSMC_movimientoModel.KSMC_crear({
        KSMC_fecha: fecha,
        KSMC_sociedad: sociedad ? parseInt(sociedad) : null,
        KSMC_valor: parseFloat(valor),
        KSMC_caja: caja || '',
        KSMC_tipo: tipo,
        KSMC_estado: estado || 'activo'
      });

      const KSMC_movimientoCreado = await KSMC_movimientoModel.KSMC_obtenerPorId(KSMC_nuevoId);

      KSMC_res.status(201).json({
        KSMC_mensaje: 'Movimiento creado exitosamente',
        KSMC_movimiento: KSMC_movimientoCreado
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al crear movimiento:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al crear el movimiento' });
    }
  },

  async KSMC_filtrarPorTipo(KSMC_req, KSMC_res) {
    try {
      const KSMC_tipo = KSMC_req.params.KSMC_tipo;

      if (!KSMC_tiposValidos.includes(KSMC_tipo)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El tipo debe ser uno de: ${KSMC_tiposValidos.join(', ')}`
        });
      }

      const KSMC_movimientos = await KSMC_movimientoModel.KSMC_filtrarPorTipo(KSMC_tipo);
      KSMC_res.status(200).json(KSMC_movimientos);
    } catch (KSMC_error) {
      console.error('KSMC_error al filtrar movimientos:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al filtrar movimientos' });
    }
  },

  async KSMC_filtrarPorFecha(KSMC_req, KSMC_res) {
    try {
      const { KSMC_fechaInicio, KSMC_fechaFin } = KSMC_req.query;

      if (!KSMC_fechaInicio || !KSMC_fechaFin) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los parametros fechaInicio y fechaFin son obligatorios'
        });
      }

      const KSMC_movimientos = await KSMC_movimientoModel.KSMC_filtrarPorFecha(KSMC_fechaInicio, KSMC_fechaFin);
      KSMC_res.status(200).json(KSMC_movimientos);
    } catch (KSMC_error) {
      console.error('KSMC_error al filtrar movimientos por fecha:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al filtrar movimientos por fecha' });
    }
  }
};

module.exports = KSMC_movimientoController;
