import React, { useState } from 'react';
import { KSMC_usePersonaContext } from '../../context/KSMC_PersonaContext';
import KSMC_PersonaTable from '../organisms/KSMC_PersonaTable';
import KSMC_PersonaModal from '../organisms/KSMC_PersonaModal';
import KSMC_SearchBar from '../molecules/KSMC_SearchBar';
import './KSMC_PersonasPage.css';

const KSMC_PersonasPage = () => {
  const {
    KSMC_personas,
    KSMC_cargando,
    KSMC_crearPersona,
    KSMC_actualizarPersona,
    KSMC_eliminarPersona,
    KSMC_buscarPersonas
  } = KSMC_usePersonaContext();

  const [KSMC_modalAbierto, KSMC_setModalAbierto] = useState(false);
  const [KSMC_personaEditando, KSMC_setPersonaEditando] = useState(null);
  const [KSMC_terminoBusqueda, KSMC_setTerminoBusqueda] = useState('');
  const [KSMC_mensaje, KSMC_setMensaje] = useState(null);

  const KSMC_alAbrirNuevo = () => {
    KSMC_setPersonaEditando(null);
    KSMC_setModalAbierto(true);
  };

  const KSMC_alCerrarModal = () => {
    KSMC_setModalAbierto(false);
    KSMC_setPersonaEditando(null);
  };

  const KSMC_alEditar = (KSMC_persona) => {
    KSMC_setPersonaEditando(KSMC_persona);
    KSMC_setModalAbierto(true);
  };

  const KSMC_alGuardar = async (KSMC_datos) => {
    let KSMC_resultado;

    if (KSMC_personaEditando) {
      KSMC_resultado = await KSMC_actualizarPersona(KSMC_personaEditando.id_persona, KSMC_datos);
    } else {
      KSMC_resultado = await KSMC_crearPersona(KSMC_datos);
    }

    if (KSMC_resultado.KSMC_exito) {
      KSMC_setMensaje({
        KSMC_tipo: 'exito',
        KSMC_texto: KSMC_personaEditando
          ? 'Persona actualizada correctamente'
          : 'Persona creada correctamente'
      });
      KSMC_alCerrarModal();
    } else {
      KSMC_setMensaje({
        KSMC_tipo: 'error',
        KSMC_texto: KSMC_resultado.KSMC_error
      });
    }

    setTimeout(() => KSMC_setMensaje(null), 4000);
  };

  const KSMC_alEliminar = async (KSMC_id) => {
    if (window.confirm('¿Esta seguro que desea eliminar esta persona?')) {
      const KSMC_resultado = await KSMC_eliminarPersona(KSMC_id);

      if (KSMC_resultado.KSMC_exito) {
        KSMC_setMensaje({ KSMC_tipo: 'exito', KSMC_texto: 'Persona eliminada correctamente' });
        setTimeout(() => KSMC_setMensaje(null), 4000);
      } else {
        KSMC_setMensaje({ KSMC_tipo: 'error', KSMC_texto: KSMC_resultado.KSMC_error });
        setTimeout(() => KSMC_setMensaje(null), 4000);
      }
    }
  };

  const KSMC_alBuscar = (KSMC_termino) => {
    if (KSMC_termino.trim()) {
      KSMC_buscarPersonas(KSMC_termino.trim());
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="KSMC_PersonasPage">
      <div className="KSMC_PersonasPage__encabezado">
        <h1 className="KSMC_PersonasPage__titulo">Gestion de Personas</h1>
        <button
          className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano"
          onClick={KSMC_alAbrirNuevo}
        >
          + Nueva Persona
        </button>
      </div>

      {KSMC_mensaje && (
        <div
          className={`KSMC_PersonasPage__mensaje KSMC_PersonasPage__mensaje--${KSMC_mensaje.KSMC_tipo}`}
        >
          {KSMC_mensaje.KSMC_texto}
        </div>
      )}

      <div className="KSMC_PersonasPage__busqueda">
        <KSMC_SearchBar
          KSMC_valor={KSMC_terminoBusqueda}
          KSMC_alCambiar={(e) => KSMC_setTerminoBusqueda(e.target.value)}
          KSMC_alBuscar={KSMC_alBuscar}
        />
      </div>

      {KSMC_cargando ? (
        <div className="KSMC_PersonasPage__cargando">Cargando...</div>
      ) : (
        <KSMC_PersonaTable
          KSMC_personas={KSMC_personas}
          KSMC_alEditar={KSMC_alEditar}
          KSMC_alEliminar={KSMC_alEliminar}
        />
      )}

      <KSMC_PersonaModal
        KSMC_abierto={KSMC_modalAbierto}
        KSMC_alCerrar={KSMC_alCerrarModal}
        KSMC_personaInicial={KSMC_personaEditando}
        KSMC_alGuardar={KSMC_alGuardar}
      />
    </div>
  );
};

export default KSMC_PersonasPage;
