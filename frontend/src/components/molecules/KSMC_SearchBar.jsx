import React from 'react';
import KSMC_Input from '../atoms/KSMC_Input';
import './KSMC_SearchBar.css';

const KSMC_SearchBar = ({ KSMC_valor, KSMC_alCambiar, KSMC_alBuscar }) => {
  const KSMC_alEnviar = (e) => {
    e.preventDefault();
    if (KSMC_alBuscar) {
      KSMC_alBuscar(KSMC_valor);
    }
  };

  return (
    <form className="KSMC_SearchBar" onSubmit={KSMC_alEnviar}>
      <div className="KSMC_SearchBar__input">
        <KSMC_Input
          KSMC_tipo="text"
          KSMC_valor={KSMC_valor}
          KSMC_placeholder="Buscar por nombre o identificacion..."
          KSMC_alCambiar={KSMC_alCambiar}
        />
      </div>
      <button type="submit" className="KSMC_Button KSMC_Button--secundario KSMC_Button--mediano">
        Buscar
      </button>
    </form>
  );
};

export default KSMC_SearchBar;
