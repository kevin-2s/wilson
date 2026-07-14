const KSMC_cuotaModel = require('../models/KSMC_cuotaModel');
const KSMC_movimientoModel = require('../models/KSMC_movimientoModel');

const KSMC_estadosValidos = ['pendiente', 'pagada', 'vencida'];

async function KSMC_recalcularEstadoPrestamo(KSMC_prestamoId) {
  const KSMC_prestamoModel = require('../models/KSMC_prestamoModel');
  const KSMC_cuotas = await KSMC_cuotaModel.KSMC_obtenerPorPrestamo(KSMC_prestamoId);
  if (KSMC_cuotas.length === 0) return;

  const totalCuotas = KSMC_cuotas.length;
  const pagadas = KSMC_cuotas.filter(c => c.estado === 'pagada').length;
  const vencidas = KSMC_cuotas.filter(c => c.estado === 'vencida').length;

  let nuevoEstado = 'activo';
  if (pagadas === totalCuotas) {
    nuevoEstado = 'finalizado';
  } else if (vencidas > 0) {
    nuevoEstado = 'en mora';
  } else {
    const hoy = new Date().toISOString().split('T')[0];
    const tieneVencidasOcultas = KSMC_cuotas.some(c => c.estado === 'pendiente' && c.fecha_pago < hoy);
    if (tieneVencidasOcultas) {
      nuevoEstado = 'en mora';
    }
  }

  await KSMC_prestamoModel.KSMC_actualizarEstado(KSMC_prestamoId, nuevoEstado);
}

const KSMC_cuotaController = {
  async KSMC_obtenerTodas(KSMC_req, KSMC_res) {
    try {
      await KSMC_cuotaModel.KSMC_actualizarVencidas();

      let KSMC_cuotas;
      if (KSMC_req.KSMC_usuario && KSMC_req.KSMC_usuario.rol === 'Cliente') {
        KSMC_cuotas = await KSMC_cuotaModel.KSMC_obtenerPorPersona(KSMC_req.KSMC_usuario.id_persona);
      } else {
        KSMC_cuotas = await KSMC_cuotaModel.KSMC_obtenerTodas();
      }

      KSMC_res.status(200).json(KSMC_cuotas);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener cuotas:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener las cuotas' });
    }
  },

  async KSMC_obtenerPorPrestamo(KSMC_req, KSMC_res) {
    try {
      const KSMC_prestamoId = parseInt(KSMC_req.params.KSMC_prestamoId);
      const KSMC_cuotas = await KSMC_cuotaModel.KSMC_obtenerPorPrestamo(KSMC_prestamoId);
      KSMC_res.status(200).json(KSMC_cuotas);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener cuotas:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener las cuotas' });
    }
  },

  async KSMC_obtenerPorId(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_cuota = await KSMC_cuotaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_cuota) {
        return KSMC_res.status(404).json({ KSMC_error: 'Cuota no encontrada' });
      }

      KSMC_res.status(200).json(KSMC_cuota);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener cuota:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener la cuota' });
    }
  },

  async KSMC_pagarCuota(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const { KSMC_sociedad, KSMC_caja } = KSMC_req.body;

      const KSMC_cuota = await KSMC_cuotaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_cuota) {
        return KSMC_res.status(404).json({ KSMC_error: 'Cuota no encontrada' });
      }

      if (KSMC_cuota.estado === 'pagada') {
        return KSMC_res.status(409).json({ KSMC_error: 'La cuota ya esta pagada' });
      }

      const KSMC_movimientoId = await KSMC_movimientoModel.KSMC_crear({
        KSMC_fecha: new Date(),
        KSMC_sociedad: KSMC_sociedad || null,
        KSMC_valor: KSMC_cuota.valor,
        KSMC_caja: KSMC_caja || '',
        KSMC_tipo: 'ingreso',
        KSMC_estado: 'activo'
      });

      await KSMC_cuotaModel.KSMC_actualizarEstado(
        KSMC_id,
        'pagada',
        new Date(),
        KSMC_movimientoId
      );

      await KSMC_recalcularEstadoPrestamo(KSMC_cuota.prestamo);

      const KSMC_cuotaActualizada = await KSMC_cuotaModel.KSMC_obtenerPorId(KSMC_id);

      KSMC_res.status(200).json({
        KSMC_mensaje: 'Cuota pagada exitosamente',
        KSMC_cuota: KSMC_cuotaActualizada,
        KSMC_movimiento: KSMC_movimientoId
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al pagar cuota:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al pagar la cuota' });
    }
  },

  async KSMC_actualizar(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const { KSMC_fechaPago, KSMC_nroCuota, KSMC_valor, KSMC_estado } = KSMC_req.body;

      if (KSMC_estado && !KSMC_estadosValidos.includes(KSMC_estado)) {
        return KSMC_res.status(400).json({
          KSMC_error: `El estado debe ser uno de: ${KSMC_estadosValidos.join(', ')}`
        });
      }

      const KSMC_cuotaExistente = await KSMC_cuotaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_cuotaExistente) {
        return KSMC_res.status(404).json({ KSMC_error: 'Cuota no encontrada' });
      }

      await KSMC_cuotaModel.KSMC_actualizar(KSMC_id, {
        KSMC_fechaPago: KSMC_fechaPago || KSMC_cuotaExistente.fecha_pago,
        KSMC_nroCuota: KSMC_nroCuota || KSMC_cuotaExistente.nro_cuota,
        KSMC_valor: KSMC_valor || KSMC_cuotaExistente.valor,
        KSMC_estado: KSMC_estado || KSMC_cuotaExistente.estado,
        KSMC_movimiento: null,
        KSMC_fechaRecaudo: null
      });

      await KSMC_recalcularEstadoPrestamo(KSMC_cuotaExistente.prestamo);

      const KSMC_cuotaActualizada = await KSMC_cuotaModel.KSMC_obtenerPorId(KSMC_id);

      KSMC_res.status(200).json({
        KSMC_mensaje: 'Cuota actualizada exitosamente',
        KSMC_cuota: KSMC_cuotaActualizada
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al actualizar cuota:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al actualizar la cuota' });
    }
  },

  async KSMC_obtenerRecibo(KSMC_req, KSMC_res) {
    try {
      const KSMC_id = parseInt(KSMC_req.params.KSMC_id);
      const KSMC_cuota = await KSMC_cuotaModel.KSMC_obtenerPorId(KSMC_id);

      if (!KSMC_cuota) {
        return KSMC_res.status(404).json({ KSMC_error: 'Cuota no encontrada' });
      }

      if (KSMC_cuota.estado !== 'pagada') {
        return KSMC_res.status(400).json({ KSMC_error: 'La cuota no esta pagada, no se puede generar recibo' });
      }

      const KSMC_prestamoModel = require('../models/KSMC_prestamoModel');
      const KSMC_prestamo = await KSMC_prestamoModel.KSMC_obtenerPorId(KSMC_cuota.prestamo);

      KSMC_res.status(200).json({
        KSMC_cuota: KSMC_cuota,
        KSMC_prestamo: KSMC_prestamo,
        KSMC_fechaEmision: new Date().toISOString()
      });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener recibo:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al generar el recibo' });
    }
  }
};

module.exports = KSMC_cuotaController;
