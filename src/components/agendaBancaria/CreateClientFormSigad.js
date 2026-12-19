import { Form, FormikProvider, useFormik } from 'formik';
import { Button, Grid, MenuItem, Select, TextField, Typography, TextareaAutosize } from '@mui/material';
import { CreateClientOnlySigadSchema } from '../../utils/validationSchemas';
import useCreateClientOnlySigad from '../../hooks/api/agenda-bancaria/useCreateClientOnlySigad';
import useEditarCliente from '@/hooks/api/agenda-bancaria/useEditarCliente';
import useEnviarCorreoPendientes from '@/hooks/api/agenda-bancaria/useEnviarCorreoPendientes';
import { formateaRut } from '@/utils/validaciones';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

// ----------------------------------------------------------------------

export default function CreateClientFormSigad({ banks, accountTypes, reload, cliente }) {
  const { post } = useCreateClientOnlySigad(() => reload());
  //const { postCorreo } = useEnviarCorreoPendientes()
  const { put } = useEditarCliente(() => reload());
  const { _id: idUsuario } = getUsuarioLogeado() || {};

  const formik = useFormik({
    initialValues: {

      nombre: cliente ? cliente.nombre : "",
      alias: cliente ? cliente.alias : "",
      rut: cliente ? cliente.rut : "1-9",
      banco: cliente ? cliente.banco : "No Banco",
      num_cuenta: cliente ? cliente.num_cuenta : "8888",
      tipo_cuenta: cliente ? cliente.tipo_cuenta : "",
      //correo: cliente ? cliente.correo : "",
      //comentario: cliente ? cliente.comentario : '',
      status: cliente ? cliente.status : true,
      habilitado: cliente ? cliente.habilitado : true,
      id_usuario: idUsuario
      //only_sigad: true
    },
    validationSchema: CreateClientOnlySigadSchema,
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
          <Grid item xs={12}>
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
        </Grid>
        <Button
          type="submit"
          color="primary"
          variant="contained"
          disabled={isSubmitting || !isValid}
          sx={{ display: "block", mx: "auto" }}
        >
          {isSubmitting && !cliente && 'Creando...'}
          {!isSubmitting && 'Crear'}
          {isSubmitting && cliente && 'Actualizando...'}
        </Button>
      </Form>
    </FormikProvider>
  );
}

