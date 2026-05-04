import React from 'react';
import './KSMC_Select.css';

const KSMC_Select = ({
  KSMC_valor = '',
  KSMC_nombre = '',
  KSMC_opciones = [],
  KSMC_placeholder = 'Seleccionar...',
  KSMC_desactivado = false,
  KSMC_requerido = false,
  KSMC_alCambiar,
  KSMC_error = ''
}) => {
  const KSMC_clases = `KSMC_Select ${KSMC_error ? 'KSMC_Select--error' : ''}`;

  return (
    <div className="KSMC_Select__wrapper">
      <select
        name={KSMC_nombre}
        value={KSMC_valor}
        className={KSMC_clases}
        disabled={KSMC_desactivado}
        required={KSMC_requerido}
        onChange={KSMC_alCambiar}
      >
        <option value="">{KSMC_placeholder}</option>
        {KSMC_opciones.map((KSMC_opcion) => (
          <option key={KSMC_opcion.valor} value={KSMC_opcion.valor}>
            {KSMC_opcion.etiqueta}
          </option>
        ))}
      </select>
      {KSMC_error && <span className="KSMC_Select__error">{KSMC_error}</span>}
    </div>
  );
};

export default KSMC_Select;
