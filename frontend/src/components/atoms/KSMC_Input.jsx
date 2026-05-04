import React from 'react';
import './KSMC_Input.css';

const KSMC_Input = ({
  KSMC_tipo = 'text',
  KSMC_valor = '',
  KSMC_nombre = '',
  KSMC_placeholder = '',
  KSMC_desactivado = false,
  KSMC_requerido = false,
  KSMC_alCambiar,
  KSMC_error = ''
}) => {
  const KSMC_clases = `KSMC_Input ${KSMC_error ? 'KSMC_Input--error' : ''}`;

  return (
    <div className="KSMC_Input__wrapper">
      <input
        type={KSMC_tipo}
        name={KSMC_nombre}
        value={KSMC_valor}
        placeholder={KSMC_placeholder}
        className={KSMC_clases}
        disabled={KSMC_desactivado}
        required={KSMC_requerido}
        onChange={KSMC_alCambiar}
      />
      {KSMC_error && <span className="KSMC_Input__error">{KSMC_error}</span>}
    </div>
  );
};

export default KSMC_Input;
