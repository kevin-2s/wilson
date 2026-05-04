import React from 'react';
import './KSMC_Button.css';

const KSMC_Button = ({
  KSMC_variant = 'primario',
  KSMC_tamano = 'mediano',
  KSMC_desactivado = false,
  KSMC_tipo = 'button',
  KSMC_alClic,
  KSMC_hijos
}) => {
  const KSMC_clases = `KSMC_Button KSMC_Button--${KSMC_variant} KSMC_Button--${KSMC_tamano}`;
  return (
    <button
      type={KSMC_tipo}
      className={KSMC_clases}
      disabled={KSMC_desactivado}
      onClick={KSMC_alClic}
    >
      {KSMC_hijos}
    </button>
  );
};

export default KSMC_Button;
