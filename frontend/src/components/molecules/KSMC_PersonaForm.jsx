import React, { useState, useEffect } from 'react';
import KSMC_Label from '../atoms/KSMC_Label';
import KSMC_Input from '../atoms/KSMC_Input';
import KSMC_Select from '../atoms/KSMC_Select';
import './KSMC_PersonaForm.css';

const KSMC_ROLES = [
  { valor: 'Administrador', etiqueta: 'Administrador' },
  { valor: 'Cliente', etiqueta: 'Cliente' },
  { valor: 'Cobrador', etiqueta: 'Cobrador' }
];

const KSMC_PersonaForm = ({
  KSMC_personaInicial = null,
  KSMC_alEnviar,
  KSMC_cancelando = false
}) => {
  const KSMC_formularioVacio = {
    identificacion: '',
    nombres: '',
    direccion: '',
    telefono: '',
    calificacion: '',
    rol: '',
    observacion: ''
  };

  const [KSMC_formulario, KSMC_setFormulario] = useState(KSMC_formularioVacio);
  const [KSMC_errores, KSMC_setErrores] = useState({});

  useEffect(() => {
    if (KSMC_personaInicial) {
      KSMC_setFormulario({
        identificacion: KSMC_personaInicial.identificacion || '',
        nombres: KSMC_personaInicial.nombres || '',
        direccion: KSMC_personaInicial.direccion || '',
        telefono: KSMC_personaInicial.telefono || '',
        calificacion: KSMC_personaInicial.calificacion || '',
        rol: KSMC_personaInicial.rol || '',
        observacion: KSMC_personaInicial.observacion || ''
      });
    }
  }, [KSMC_personaInicial]);

  const KSMC_alCambiarCampo = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (name === 'identificacion' || name === 'telefono') {
      finalValue = value.replace(/\D/g, ''); // numbers only
    } else if (name === 'nombres') {
      finalValue = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''); // letters and spaces only
    }
    KSMC_setFormulario((prev) => ({ ...prev, [name]: finalValue }));
    if (KSMC_errores[name]) {
      KSMC_setErrores((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const KSMC_validar = () => {
    const KSMC_nuevosErrores = {};

    if (!KSMC_formulario.identificacion.trim()) {
      KSMC_nuevosErrores.identificacion = 'La identificacion es obligatoria';
    }

    if (!KSMC_formulario.nombres.trim()) {
      KSMC_nuevosErrores.nombres = 'El nombre es obligatorio';
    }

    if (!KSMC_formulario.telefono.trim()) {
      KSMC_nuevosErrores.telefono = 'El telefono es obligatorio';
    }

    if (!KSMC_formulario.rol) {
      KSMC_nuevosErrores.rol = 'El rol es obligatorio';
    }

    KSMC_setErrores(KSMC_nuevosErrores);
    return Object.keys(KSMC_nuevosErrores).length === 0;
  };

  const KSMC_alEnviarForm = (e) => {
    e.preventDefault();

    if (KSMC_validar()) {
      KSMC_alEnviar(KSMC_formulario);
      if (!KSMC_personaInicial) {
        KSMC_setFormulario(KSMC_formularioVacio);
      }
    }
  };

  return (
    <form className="KSMC_PersonaForm" onSubmit={KSMC_alEnviarForm}>
      <div className="KSMC_PersonaForm__grupo">
        <KSMC_Label KSMC_para="identificacion" KSMC_requerido>
          Identificacion
        </KSMC_Label>
        <KSMC_Input
          KSMC_nombre="identificacion"
          KSMC_valor={KSMC_formulario.identificacion}
          KSMC_placeholder="Ej: 12345678"
          KSMC_alCambiar={KSMC_alCambiarCampo}
          KSMC_error={KSMC_errores.identificacion}
        />
      </div>

      <div className="KSMC_PersonaForm__grupo">
        <KSMC_Label KSMC_para="nombres" KSMC_requerido>
          Nombres
        </KSMC_Label>
        <KSMC_Input
          KSMC_nombre="nombres"
          KSMC_valor={KSMC_formulario.nombres}
          KSMC_placeholder="Nombre completo"
          KSMC_alCambiar={KSMC_alCambiarCampo}
          KSMC_error={KSMC_errores.nombres}
        />
      </div>

      <div className="KSMC_PersonaForm__fila">
        <div className="KSMC_PersonaForm__grupo">
          <KSMC_Label KSMC_para="direccion">Direccion</KSMC_Label>
          <KSMC_Input
            KSMC_nombre="direccion"
            KSMC_valor={KSMC_formulario.direccion}
            KSMC_placeholder="Direccion"
            KSMC_alCambiar={KSMC_alCambiarCampo}
          />
        </div>

        <div className="KSMC_PersonaForm__grupo">
          <KSMC_Label KSMC_para="telefono" KSMC_requerido>
            Telefono
          </KSMC_Label>
          <KSMC_Input
            KSMC_nombre="telefono"
            KSMC_valor={KSMC_formulario.telefono}
            KSMC_placeholder="Telefono"
            KSMC_alCambiar={KSMC_alCambiarCampo}
            KSMC_error={KSMC_errores.telefono}
          />
        </div>
      </div>

      <div className="KSMC_PersonaForm__fila">
        <div className="KSMC_PersonaForm__grupo">
          <KSMC_Label KSMC_para="calificacion">Calificacion</KSMC_Label>
          <KSMC_Select
            KSMC_nombre="calificacion"
            KSMC_valor={KSMC_formulario.calificacion}
            KSMC_opciones={Array.from({ length: 10 }, (_, i) => ({
              valor: (i + 1).toString(),
              etiqueta: (i + 1).toString()
            }))}
            KSMC_placeholder="Sin calificar"
            KSMC_alCambiar={KSMC_alCambiarCampo}
          />
        </div>

        <div className="KSMC_PersonaForm__grupo">
          <KSMC_Label KSMC_para="rol" KSMC_requerido>
            Rol
          </KSMC_Label>
          <KSMC_Select
            KSMC_nombre="rol"
            KSMC_valor={KSMC_formulario.rol}
            KSMC_opciones={KSMC_ROLES}
            KSMC_placeholder="Seleccionar rol"
            KSMC_alCambiar={KSMC_alCambiarCampo}
            KSMC_error={KSMC_errores.rol}
          />
        </div>
      </div>

      <div className="KSMC_PersonaForm__grupo">
        <KSMC_Label KSMC_para="observacion">Observacion</KSMC_Label>
        <KSMC_Input
          KSMC_nombre="observacion"
          KSMC_valor={KSMC_formulario.observacion}
          KSMC_placeholder="Observacion (opcional)"
          KSMC_alCambiar={KSMC_alCambiarCampo}
        />
      </div>

      <div className="KSMC_PersonaForm__acciones">
        {KSMC_cancelando && (
          <button
            type="button"
            className="KSMC_Button KSMC_Button--texto"
            onClick={() => KSMC_setFormulario(KSMC_formularioVacio)}
          >
            Cancelar
          </button>
        )}
        <button type="submit" className="KSMC_Button KSMC_Button--primario KSMC_Button--mediano">
          {KSMC_personaInicial ? 'Actualizar' : 'Crear Persona'}
        </button>
      </div>
    </form>
  );
};

export default KSMC_PersonaForm;
