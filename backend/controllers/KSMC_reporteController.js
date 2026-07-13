const KSMC_reporteModel = require('../models/KSMC_reporteModel');
const PDFDocument = require('pdfkit');

const KSMC_reporteController = {
  async KSMC_resumenGeneral(KSMC_req, KSMC_res) {
    try {
      const KSMC_resumen = await KSMC_reporteModel.KSMC_resumenGeneral();
      KSMC_res.status(200).json(KSMC_resumen);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener resumen:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el resumen general' });
    }
  },

  async KSMC_flujoDeCaja(KSMC_req, KSMC_res) {
    try {
      const { KSMC_fechaInicio, KSMC_fechaFin } = KSMC_req.query;

      if (!KSMC_fechaInicio || !KSMC_fechaFin) {
        return KSMC_res.status(400).json({
          KSMC_error: 'Los parametros fechaInicio y fechaFin son obligatorios'
        });
      }

      const KSMC_flujo = await KSMC_reporteModel.KSMC_flujoDeCaja(KSMC_fechaInicio, KSMC_fechaFin);
      KSMC_res.status(200).json(KSMC_flujo);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener flujo de caja:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener el flujo de caja' });
    }
  },

  async KSMC_creditosEnMora(KSMC_req, KSMC_res) {
    try {
      const KSMC_creditos = await KSMC_reporteModel.KSMC_creditosEnMora();
      KSMC_res.status(200).json(KSMC_creditos);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener creditos en mora:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener creditos en mora' });
    }
  },

  async KSMC_totalPrestado(KSMC_req, KSMC_res) {
    try {
      const KSMC_total = await KSMC_reporteModel.KSMC_totalPrestado();
      KSMC_res.status(200).json({ KSMC_totalPrestado: KSMC_total });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener total prestado:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener total prestado' });
    }
  },

  async KSMC_totalRecaudado(KSMC_req, KSMC_res) {
    try {
      const KSMC_total = await KSMC_reporteModel.KSMC_totalRecaudado();
      KSMC_res.status(200).json({ KSMC_totalRecaudado: KSMC_total });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener total recaudado:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener total recaudado' });
    }
  },

  async KSMC_carteraPendiente(KSMC_req, KSMC_res) {
    try {
      const KSMC_total = await KSMC_reporteModel.KSMC_carteraPendiente();
      KSMC_res.status(200).json({ KSMC_carteraPendiente: KSMC_total });
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener cartera pendiente:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener cartera pendiente' });
    }
  },

  async KSMC_descargarPDF(KSMC_req, KSMC_res) {
    try {
      const { KSMC_tipo, KSMC_fecha, KSMC_usuarioId } = KSMC_req.query;

      if (!KSMC_tipo) {
        return KSMC_res.status(400).json({ KSMC_error: 'El parametro tipo es obligatorio' });
      }

      let KSMC_fechaInicio, KSMC_fechaFin, tituloReporte, descripcionPeriodo;
      let data;

      const formatCurrency = (val) => `$${parseFloat(val || 0).toFixed(2)}`;
      const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
      };

      if (KSMC_tipo === 'usuario') {
        if (!KSMC_usuarioId) {
          return KSMC_res.status(400).json({ KSMC_error: 'El parametro usuarioId es obligatorio' });
        }
        data = await KSMC_reporteModel.KSMC_obtenerDatosUsuario(parseInt(KSMC_usuarioId));
        if (!data) {
          return KSMC_res.status(404).json({ KSMC_error: 'Cliente no encontrado' });
        }
      } else {
        if (!KSMC_fecha) {
          return KSMC_res.status(400).json({ KSMC_error: 'El parametro fecha es obligatorio para este tipo de reporte' });
        }

        if (KSMC_tipo === 'diario') {
          KSMC_fechaInicio = KSMC_fecha;
          KSMC_fechaFin = KSMC_fecha;
          tituloReporte = 'REPORTE DIARIO DE OPERACIONES';
          descripcionPeriodo = formatDate(KSMC_fecha);
        } else if (KSMC_tipo === 'semanal') {
          const date = new Date(KSMC_fecha);
          const day = date.getDay();
          const diffToMonday = date.getDate() - day + (day === 0 ? -6 : 1);
          const monday = new Date(date.setDate(diffToMonday));
          const sunday = new Date(monday);
          sunday.setDate(monday.getDate() + 6);
          KSMC_fechaInicio = monday.toISOString().split('T')[0];
          KSMC_fechaFin = sunday.toISOString().split('T')[0];
          tituloReporte = 'REPORTE SEMANAL DE OPERACIONES';
          descripcionPeriodo = `Del ${formatDate(KSMC_fechaInicio)} al ${formatDate(KSMC_fechaFin)}`;
        } else if (KSMC_tipo === 'mensual') {
          const baseDateStr = KSMC_fecha.length === 7 ? KSMC_fecha + "-02" : KSMC_fecha;
          const date = new Date(baseDateStr);
          const year = date.getFullYear();
          const month = date.getMonth();
          const firstDay = new Date(year, month, 1);
          const lastDay = new Date(year, month + 1, 0);
          KSMC_fechaInicio = firstDay.toISOString().split('T')[0];
          KSMC_fechaFin = lastDay.toISOString().split('T')[0];
          
          const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
          tituloReporte = 'REPORTE MENSUAL DE OPERACIONES';
          descripcionPeriodo = `${meses[month]} de ${year}`;
        } else if (KSMC_tipo === 'anual') {
          const year = KSMC_fecha.length === 4 ? parseInt(KSMC_fecha) : new Date(KSMC_fecha).getFullYear();
          KSMC_fechaInicio = `${year}-01-01`;
          KSMC_fechaFin = `${year}-12-31`;
          tituloReporte = 'REPORTE ANUAL DE OPERACIONES';
          descripcionPeriodo = `Año ${year}`;
        } else {
          return KSMC_res.status(400).json({ KSMC_error: 'Tipo de reporte invalido' });
        }

        data = await KSMC_reporteModel.KSMC_obtenerDatosPeriodo(KSMC_fechaInicio, KSMC_fechaFin);
      }

      const doc = new PDFDocument({ size: 'LETTER', margin: 40 });
      
      let filename = `reporte_${KSMC_tipo}`;
      if (KSMC_tipo === 'usuario') {
        filename += `_${data.KSMC_persona.identificacion}`;
      } else {
        filename += `_${KSMC_fechaInicio}`;
      }
      
      KSMC_res.setHeader('Content-Type', 'application/pdf');
      KSMC_res.setHeader('Content-Disposition', `attachment; filename="${filename}.pdf"`);

      doc.pipe(KSMC_res);

      const drawTable = (startX, startY, headers, rows, columnWidths) => {
        let currentY = startY;
        const rowHeight = 20;

        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(10);
        let currentX = startX;
        for (let i = 0; i < headers.length; i++) {
          doc.text(headers[i], currentX, currentY, { width: columnWidths[i], align: 'left' });
          currentX += columnWidths[i];
        }
        
        currentY += 15;
        doc.moveTo(startX, currentY).lineTo(startX + columnWidths.reduce((a,b)=>a+b, 0), currentY).strokeColor('#2c5282').lineWidth(1).stroke();
        currentY += 5;

        doc.fillColor('#2d3748').font('Helvetica').fontSize(9);
        for (let r = 0; r < rows.length; r++) {
          if (currentY > 710) {
            doc.addPage();
            currentY = 40;
            
            doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(10);
            currentX = startX;
            for (let i = 0; i < headers.length; i++) {
              doc.text(headers[i], currentX, currentY, { width: columnWidths[i], align: 'left' });
              currentX += columnWidths[i];
            }
            currentY += 15;
            doc.moveTo(startX, currentY).lineTo(startX + columnWidths.reduce((a,b)=>a+b, 0), currentY).strokeColor('#2c5282').lineWidth(1).stroke();
            currentY += 10;
            doc.fillColor('#2d3748').font('Helvetica').fontSize(9);
          }

          currentX = startX;
          const row = rows[r];
          for (let c = 0; c < row.length; c++) {
            doc.text(String(row[c]), currentX, currentY, { width: columnWidths[c], align: 'left', lineBreak: false });
            currentX += columnWidths[c];
          }
          currentY += rowHeight;
        }
        return currentY;
      };

      if (KSMC_tipo === 'usuario') {
        const resumen = data.KSMC_resumen;
        
        doc.rect(0, 0, 612, 80).fill('#1a365d');
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(20).text('KSMC - GESTIÓN DE CRÉDITOS', 40, 22);
        doc.fontSize(10).font('Helvetica').text('Reporte Consolidado de Cliente', 40, 47);
        doc.fontSize(10).fillColor('#ffffff').text(`Fecha Emisión: ${formatDate(new Date())}`, 440, 32, { align: 'right' });

        doc.fillColor('#2d3748').font('Helvetica-Bold').fontSize(14).text(`CLIENTE: ${data.KSMC_persona.nombres}`, 40, 100);
        doc.fillColor('#718096').font('Helvetica').fontSize(10);
        doc.text(`Identificación: ${data.KSMC_persona.identificacion}`, 40, 120);
        doc.text(`Teléfono: ${data.KSMC_persona.telefono || 'N/A'}`, 240, 120);
        doc.text(`Dirección: ${data.KSMC_persona.direccion || 'N/A'}`, 40, 135);
        doc.text(`Calificación: ${data.KSMC_persona.calificacion || 'N/A'}`, 240, 135);

        doc.rect(40, 160, 532, 60).fill('#f7fafc').stroke('#e2e8f0');
        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(9);
        doc.text('TOTAL PRESTADO', 45, 170, { width: 100, align: 'center' });
        doc.text('TOTAL FUTURO', 150, 170, { width: 100, align: 'center' });
        doc.text('TOTAL ABONADO', 255, 170, { width: 100, align: 'center' });
        doc.text('SALDO PENDIENTE', 360, 170, { width: 100, align: 'center' });
        doc.text('SALDO VENCIDO', 465, 170, { width: 100, align: 'center' });

        doc.fillColor('#2d3748').fontSize(10);
        doc.text(formatCurrency(resumen.KSMC_totalPrestado), 45, 188, { width: 100, align: 'center' });
        doc.text(formatCurrency(resumen.KSMC_totalFuturo), 150, 188, { width: 100, align: 'center' });
        doc.text(formatCurrency(resumen.KSMC_totalPagado), 255, 188, { width: 100, align: 'center' });
        doc.text(formatCurrency(resumen.KSMC_totalPendiente), 360, 188, { width: 100, align: 'center' });

        if (resumen.KSMC_totalVencido > 0) {
          doc.fillColor('#e53e3e');
        } else {
          doc.fillColor('#2d3748');
        }
        doc.text(formatCurrency(resumen.KSMC_totalVencido), 465, 188, { width: 100, align: 'center' });

        let currentY = 240;

        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(12).text('Detalle de Préstamos', 40, currentY);
        currentY += 15;

        if (data.KSMC_prestamos.length === 0) {
          doc.fillColor('#718096').font('Helvetica-Oblique').fontSize(10).text('Este cliente no registra préstamos.', 40, currentY);
          currentY += 30;
        } else {
          const loanHeaders = ['ID', 'Fecha', 'Valor Prestado', 'Valor Futuro', 'Abonado', 'Pendiente', 'Estado'];
          const loanRows = data.KSMC_prestamos.map(p => [
            p.id_prestamo,
            formatDate(p.fecha_prestamo),
            formatCurrency(p.valor_prestado),
            formatCurrency(p.valor_futuro),
            formatCurrency(p.total_pagado),
            formatCurrency(p.total_pendiente),
            p.estado.toUpperCase()
          ]);
          const loanWidths = [30, 70, 90, 90, 90, 90, 72];
          currentY = drawTable(40, currentY, loanHeaders, loanRows, loanWidths);
          currentY += 25;
        }

        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(12).text('Historial de Pagos Realizados', 40, currentY);
        currentY += 15;

        if (data.KSMC_pagos.length === 0) {
          doc.fillColor('#718096').font('Helvetica-Oblique').fontSize(10).text('No se registran abonos realizados por este cliente.', 40, currentY);
        } else {
          const paymentsHeaders = ['Nro Pago', 'Fecha Pago Recibido', 'ID Préstamo', 'Cuota Nro', 'Valor Abonado'];
          const paymentsRows = data.KSMC_pagos.map(c => [
            c.id_cuota,
            formatDate(c.fecha_recaudo),
            c.prestamo,
            `Cuota ${c.nro_cuota}`,
            formatCurrency(c.valor)
          ]);
          const paymentsWidths = [80, 130, 100, 100, 122];
          currentY = drawTable(40, currentY, paymentsHeaders, paymentsRows, paymentsWidths);
        }
      } else {
        const resumen = data.KSMC_resumen;

        doc.rect(0, 0, 612, 80).fill('#1a365d');
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(20).text('KSMC - GESTIÓN DE CRÉDITOS', 40, 22);
        doc.fontSize(10).font('Helvetica').text('Reporte Financiero de Operaciones', 40, 47);
        doc.fontSize(10).fillColor('#ffffff').text(`Fecha Emisión: ${formatDate(new Date())}`, 440, 32, { align: 'right' });

        doc.fillColor('#2d3748').font('Helvetica-Bold').fontSize(14).text(tituloReporte, 40, 100);
        doc.fillColor('#718096').font('Helvetica').fontSize(10).text(`Periodo: ${descripcionPeriodo}`, 40, 120);

        doc.rect(40, 145, 532, 60).fill('#f7fafc').stroke('#e2e8f0');
        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(10);
        doc.text('TOTAL PRESTADO', 50, 155, { width: 120, align: 'center' });
        doc.text('TOTAL RECAUDADO', 180, 155, { width: 120, align: 'center' });
        doc.text('TOTAL GASTOS', 310, 155, { width: 120, align: 'center' });
        doc.text('BALANCE NETO', 440, 155, { width: 120, align: 'center' });

        doc.fillColor('#2d3748').fontSize(12);
        doc.text(formatCurrency(resumen.KSMC_totalPrestado), 50, 175, { width: 120, align: 'center' });
        doc.text(formatCurrency(resumen.KSMC_totalRecaudado), 180, 175, { width: 120, align: 'center' });
        doc.text(formatCurrency(resumen.KSMC_totalGastos), 310, 175, { width: 120, align: 'center' });

        if (resumen.KSMC_balance >= 0) {
          doc.fillColor('#38a169');
        } else {
          doc.fillColor('#e53e3e');
        }
        doc.text(formatCurrency(resumen.KSMC_balance), 440, 175, { width: 120, align: 'center' });

        let currentY = 225;

        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(12).text('Préstamos Otorgados', 40, currentY);
        currentY += 15;

        if (data.KSMC_prestamos.length === 0) {
          doc.fillColor('#718096').font('Helvetica-Oblique').fontSize(10).text('No se registraron préstamos en este periodo.', 40, currentY);
          currentY += 30;
        } else {
          const prestamosHeaders = ['ID', 'Fecha', 'Cliente', 'Valor Prestado', 'Interés', 'Plazo', 'Estado'];
          const prestamosRows = data.KSMC_prestamos.map(p => [
            p.id_prestamo,
            formatDate(p.fecha_prestamo),
            p.nombre_persona.substring(0, 18),
            formatCurrency(p.valor_prestado),
            `${p.interes}%`,
            `${p.tiempo} cuotas`,
            p.estado.toUpperCase()
          ]);
          const prestamosWidths = [30, 70, 130, 90, 50, 80, 82];
          currentY = drawTable(40, currentY, prestamosHeaders, prestamosRows, prestamosWidths);
          currentY += 25;
        }

        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(12).text('Pagos Recibidos (Cuotas)', 40, currentY);
        currentY += 15;

        if (data.KSMC_pagos.length === 0) {
          doc.fillColor('#718096').font('Helvetica-Oblique').fontSize(10).text('No se registraron cobros en este periodo.', 40, currentY);
          currentY += 30;
        } else {
          const pagosHeaders = ['Nro Pago', 'Fecha Recaudo', 'Cliente', 'Préstamo', 'Cuota Nro', 'Valor Pagado'];
          const pagosRows = data.KSMC_pagos.map(c => [
            c.id_cuota,
            formatDate(c.fecha_recaudo),
            c.nombre_persona.substring(0, 18),
            c.prestamo,
            `Cuota ${c.nro_cuota}`,
            formatCurrency(c.valor)
          ]);
          const pagosWidths = [60, 90, 150, 70, 70, 92];
          currentY = drawTable(40, currentY, pagosHeaders, pagosRows, pagosWidths);
          currentY += 25;
        }

        doc.fillColor('#1a365d').font('Helvetica-Bold').fontSize(12).text('Gastos Registrados', 40, currentY);
        currentY += 15;

        if (data.KSMC_gastos.length === 0) {
          doc.fillColor('#718096').font('Helvetica-Oblique').fontSize(10).text('No se registraron gastos en este periodo.', 40, currentY);
        } else {
          const gastosHeaders = ['ID', 'Fecha', 'Tipo', 'Detalle', 'Valor'];
          const gastosRows = data.KSMC_gastos.map(g => [
            g.id_gasto,
            formatDate(g.fecha),
            g.tipo.toUpperCase(),
            g.detalle.substring(0, 25),
            formatCurrency(g.valor)
          ]);
          const gastosWidths = [40, 80, 90, 220, 102];
          currentY = drawTable(40, currentY, gastosHeaders, gastosRows, gastosWidths);
        }
      }

      doc.end();

    } catch (KSMC_error) {
      console.error('KSMC_error al descargar reporte PDF:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al generar el reporte PDF' });
    }
  },

  async KSMC_obtenerDashboard(KSMC_req, KSMC_res) {
    try {
      const KSMC_dashboard = await KSMC_reporteModel.KSMC_datosDashboard();
      KSMC_res.status(200).json(KSMC_dashboard);
    } catch (KSMC_error) {
      console.error('KSMC_error al obtener datos del dashboard:', KSMC_error);
      KSMC_res.status(500).json({ KSMC_error: 'Error al obtener datos del dashboard' });
    }
  }
};

module.exports = KSMC_reporteController;
