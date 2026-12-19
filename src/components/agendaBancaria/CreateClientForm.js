import { Form, FormikProvider, useFormik } from 'formik';
import { Button, Grid, MenuItem, Select, TextField, Typography, TextareaAutosize } from '@mui/material';
import { CreateClientSchema } from '../../utils/validationSchemas';
import useCreateClient from '../../hooks/api/agenda-bancaria/useCreateClient';
import useEditarCliente from '@/hooks/api/agenda-bancaria/useEditarCliente';
import useEnviarCorreoPendientes from '@/hooks/api/agenda-bancaria/useEnviarCorreoPendientes';
import { formateaRut } from '@/utils/validaciones';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

// ----------------------------------------------------------------------

export default function CreateClientForm({ banks, accountTypes, reload, cliente }) {
  const { post } = useCreateClient(() => reload());
  const { postCorreo } = useEnviarCorreoPendientes()
  const { put } = useEditarCliente(() => reload());
  const { _id: idUsuario } = getUsuarioLogeado() || {};

  const formik = useFormik({
    initialValues: {

      nombre: cliente ? cliente.nombre : "",
      alias: cliente ? cliente.alias : "",
      rut: cliente ? cliente.rut : "",
      banco: cliente ? cliente.banco : "",
      num_cuenta: cliente ? cliente.num_cuenta : "",
      tipo_cuenta: cliente ? cliente.tipo_cuenta : "",
      correo: cliente ? cliente.correo : "",
      comentario: cliente ? cliente.comentario : '',
      status: cliente ? cliente.status : false,
      habilitado: cliente ? cliente.habilitado : true,
      id_usuario: idUsuario,
    },
    validationSchema: CreateClientSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        setSubmitting(true);

        if (cliente) {
          await put({...values, rut: values.rut.replaceAll(".","")}, cliente._id)
        } else {
          await post({...values, rut: values.rut.replaceAll(".","")})
          // await postCorreo({...values, rut: values.rut.replaceAll(".","")})
        }

        setSubmitting(false);
        resetForm();
      } catch (error) {
        console.error(error);
        resetForm();
        setSubmitting(false);
      }
    },
  });


  const { errors, touched, isSubmitting, handleSubmit, getFieldProps, isValid, setFieldValue } = formik;


  return (
    <FormikProvider value={formik}>
      <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
        <Grid container>
          <Grid item xs={6}>
            <Grid container>
              <Grid item xs={12} md={4}>
                <Typography>Nombre</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <TextField
                  sx={{ width: '100%', mb: 2 }}
                  name='search'
                  id="outlined-search"
                  label="Ingresar nombre de cliente"
                  variant="outlined"
                  {...getFieldProps("nombre")}
                  size={'small'}
                  error={Boolean(touched.nombre && errors.nombre)}
                  helperText={touched.nombre && errors.nombre}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography>Alias</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <TextField
                  {...getFieldProps("alias")}
                  sx={{ width: '100%', mb: 2 }}
                  id="outlined-search"
                  label="Ingresar alias de cliente"
                  variant="outlined"
                  size={'small'}
                  error={Boolean(touched.alias && errors.alias)}
                  helperText={touched.alias && errors.alias}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography>RUT</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <TextField
                  {...getFieldProps("rut")}
                  sx={{ width: '100%', mb: 2 }}
                  id="outlined-rut"
                  label="Ingresar RUT"
                  variant="outlined"
                  size={'small'}
                  onChange={(e) => {
                    setFieldValue('rut', formateaRut(e.target.value, 'GUION'))
                  }}
                  error={Boolean(touched.rut && errors.rut)}
                  helperText={touched.rut && errors.rut}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography>Banco</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <Select
                  sx={{ width: '100%', mb: 2 }}
                  size='small'
                  {...getFieldProps("banco")}
                  error={Boolean(touched.banco && errors.banco)}
                  helperText={touched.banco && errors.banco}
                >
                  <MenuItem value=''>Seleccionar banco</MenuItem>
                  {banks && banks.length > 0 && banks.map(el => (
                    <MenuItem key={el} value={el}>{el}</MenuItem>
                  ))}
                </Select>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography>Tipo de cuenta</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <Select
                  sx={{ width: '100%', mb: 2 }}
                  size='small'
                  {...getFieldProps("tipo_cuenta")}
                  error={Boolean(touched.tipo_cuenta && errors.tipo_cuenta)}
                  helperText={touched.tipo_cuenta && errors.tipo_cuenta}
                >
                  <MenuItem value=''>Seleccionar Tipo de cuenta</MenuItem>
                  {accountTypes.map(el => (
                    <MenuItem key={el} value={el}>{el}</MenuItem>
                  ))}
                </Select>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography>NÃºmero de cuenta</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <TextField
                  sx={{ width: '100%', mb: 2 }}
                  {...getFieldProps("num_cuenta")}
                  type='number'
                  id="outlined-accountNumber"
                  label="Ingresar numero de cuenta"
                  variant="outlined"
                  size={'small'}
                  error={Boolean(touched.num_cuenta && errors.num_cuenta)}
                  helperText={touched.num_cuenta && errors.num_cuenta}
                />
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={6}>
            <Grid container>
              <Grid item xs={12} md={4} align='center'>
                <Typography marginLeft={2}>Correo</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <TextField
                  sx={{ width: '100%', mb: 2 }}
                  {...getFieldProps("correo")}
                  type='text'
                  id="outlined-correo"
                  label="Ingresar correo"
                  variant="outlined"
                  size={'small'}
                  error={Boolean(touched.correo && errors.correo)}
                  helperText={touched.correo && errors.correo}
                />
              </Grid>
              <Grid item xs={12} md={4} align='center'>
                <Typography marginLeft={2}>Comentario</Typography>
              </Grid>
              <Grid item xs={12} md={8} align='right'>
                <TextareaAutosize
                  maxRows={2}
                  maxLength={50}
                  sx={{ borderRadius: '3px !important' }}
                  placeholder='Ingrese comentario'
                  {...getFieldProps("comentario")}
                  error={Boolean(touched.comentario && errors.comentario)}
                  helperText={touched.comentario && errors.comentario}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Button
          type="submit"
          color="primary"
          variant="contained"
          disabled={isSubmitting || !isValid}
          sx={{ display: "block", mx: "auto" }}
        >
          {isSubmitting && !cliente && 'Creando...'}
          {!isSubmitting && 'Enviar'}
          {isSubmitting && cliente && 'Actualizando...'}
        </Button>
      </Form>
    </FormikProvider>
  );
}

