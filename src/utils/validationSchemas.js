import * as Yup from 'yup';
import { Fn, formateaRut } from './validaciones';

const validarRut = (rut) => {
  if (!rut) {
    return false;
  }

  const rutValido = Fn.validaRut(formateaRut(rut, 'GUION'));

  if (rut !== undefined && !rutValido) {
    return false;
  }

  return true;
};

Yup.addMethod(Yup.string, 'rutFormat', function rutFormat(errorMessage) {
  return this.test('is-rut', errorMessage, function isValidRut(value) {
    const { path, createError } = this;

    return validarRut(value) || createError({ path, message: errorMessage });
  });
});

export const CreateClientSchema = Yup.object().shape({
  nombre: Yup.string().required('Este campo es requerido'),
  alias: Yup.string().required('Este campo es requerido'),
  banco: Yup.string().required('Este campo es requerido'),
  rut: Yup.string()
    .rutFormat('Ingrese un rut válido')
    .required('Este campo es requerido'),
  num_cuenta: Yup.number().required('Este campo es requerido'),
  tipo_cuenta: Yup.string().required('Este campo es requerido')
});

export const CreateClientOnlySigadSchema = Yup.object().shape({
  nombre: Yup.string().required('Este campo es requerido'),
  alias: Yup.string().required('Este campo es requerido')
});
