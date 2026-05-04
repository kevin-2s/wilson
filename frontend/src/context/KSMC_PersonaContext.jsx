import React, { createContext, useContext } from 'react';
import KSMC_usePersonas from '../hooks/KSMC_usePersonas';

const KSMC_PersonaContext = createContext(null);

export const KSMC_PersonaProvider = ({ KSMC_hijos }) => {
  const KSMC_personasState = KSMC_usePersonas();

  return (
    <KSMC_PersonaContext.Provider value={KSMC_personasState}>
      {KSMC_hijos}
    </KSMC_PersonaContext.Provider>
  );
};

export const KSMC_usePersonaContext = () => {
  const KSMC_contexto = useContext(KSMC_PersonaContext);
  if (!KSMC_contexto) {
    throw new Error('KSMC_usePersonaContext debe usarse dentro de KSMC_PersonaProvider');
  }
  return KSMC_contexto;
};

export default KSMC_PersonaContext;
