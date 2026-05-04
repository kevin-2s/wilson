const KSMC_gastoModel = require('../models/KSMC_gastoModel');
const KSMC_movimientoModel = require('../models/KSMC_movimientoModel');

const KSMC_gastoController = {
  async KSMC_obtenerTodos(KSMC_req, KSMC_res) {
    try {
      const KSMC_gastos = await KSMC_gastoModel.KSMC_obtenerTodos();
      KSMC_res.status(200).json(KSMC_gastos);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener gastos:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener los gastos' });
    }
  },

  async KSMC_obtenerPorId(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_gasto = await KSMC_gastoModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_gasto) {
        return KSMC_res.status(404).json({ KSMC_error: 'Gasto no encontrado' });
      }

      KSMC_res.status(200).json(KSMC_gasto);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener gasto:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el gasto' });
    }
  },

  async KSMC_crear(KSMC_req, KSMC_res) {
    try {
      const { fecha, detalle, tipo, valor, movimiento } = KSMC_req.body;

      const KSMC_tiposValidos = ['operativo', 'administrativo', 'logistico', 'marketing', 'otro'];

      if (!fecha || !detalle || !valor) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los campos fecha, detalle y valor son obligatorios'
        });
      }

      if (tipo && !KSMC_tiposValidos.includes(tipo)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El tipo debe ser uno de: ${KSMC_tiposValidos.join(', ')}`
        });
      }

      const KSMC_nuevoId = await KSMC_gastoModel.KSMC_crear({
        KSMC_fecha: fecha,
        KSMC_detalle: detalle,
        KSMC_tipo: tipo || 'operativo',
        KSMC_valor: parseFloat(valor),
        KSMC_movimiento: movimiento ? parseInt(movimiento) : null
      });

      await KSMC_movimientoModel.KSMC_crear({
        KSMC_fecha: fecha,
        KSMC_sociedad: null,
        KSMC_valor: parseFloat(valor),
        KSMC_caja: '',
        KSMC_tipo: 'egreso',
        KSMC_estado: 'activo'
      });

      const KSMC_gastoCreado = await KSMC_gastoModel.KSMC_obtenerPorId(KSMC_nuevoId);

      KSMC_res.status(201).json({
        KSMC_mensaje: 'Gasto creado exitosamente',
        KSMC_gasto: KSMC_gastoCreado
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al crear gasto:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al crear el gasto' });
    }
  },

  async KSMC_actualizar(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const { fecha, detalle, valor } = KSMC_req.body;

      const KSMC_gastoExistente = await KSMC_gastoModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_gastoExistente) {
        return KSMC_res.status(404).json({ KSMC_error: 'Gasto no encontrado' });
      }

      await KSMC_gastoModel.KSMC_actualizar(KSMC_id, {
        KSMC_fecha: fecha || KSMC_gastoExistente.fecha,
        KSMC_detalle: detalle || KSMC_gastoExistente.detalle,
        KSMC_valor: valor ? parseFloat(valor) : KSMC_gastoExistente.valor
      });

      const KSMC_gastoActualizado = await KSMC_gastoModel.KSMC_obtenerPorId(KSMC_id);

      KSMC_res.status(200).json({
        KSMC_mensaje: 'Gasto actualizado exitosamente',
        KSMC_gasto: KSMC_gastoActualizado
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al actualizar gasto:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al actualizar el gasto' });
    }
  },

  async KSMC_eliminar(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_gastoExistente = await KSMC_gastoModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_gastoExistente) {
        return KSMC_res.status(404).json({ KSMC_error: 'Gasto no encontrado' });
      }

      await KSMC_gastoModel.KSMC_eliminar(KSMC_id);

      KSMC_res.status(200).json({ KSMC_mensaje: 'Gasto eliminado exitosamente' });
    } catch (KSMC_error) {
      console.error('KSMC_error al eliminar gasto:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al eliminar el gasto' });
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

      const KSMC_gastos = await KSMC_gastoModel.KSMC_filtrarPorFecha(KSMC_fechaInicio, KSMC_fechaFin);
      KSMC_res.status(200).json(KSMC_gastos);
    } catch (KSMC_error) {
      console.error('KSMC_error al filtrar gastos por fecha:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al filtrar gastos por fecha' });
    }
  }
};

module.exports = KSMC_gastoController;
