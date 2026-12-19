'use client';

import { useEffect, useState } from 'react';

import {
  Autocomplete,
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  Modal,
  TextField,
  Typography
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import Swal from 'sweetalert2';

import { getClientes } from '@/api';
import TokenValidator from '@/components/TokenValidator';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip';
import clienteAxiosCloud from '@/config/axiosCloud';
import { timedSwal } from '@/helpers/swalHelpers';

const styleBox = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '40vw',
  minHeight: '80vh',
  maxHeight: '98vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: '8px',
  p: 2
};

const usuarioInicial = {
  nombres: '',
  apellidos: '',
  perfil_id: '',
  email: '',
  password: '',
  repeatPassword: '',
  cliente: ''
};

const CrearPerfilModalV2 = ({ perfil, titulo, perfiles, fetchData }) => {
  const [open, setOpen] = useState(false);
  const [clientes, setClientes] = useState([]);
  const [clientesAsociados, setClientesAsociados] = useState([]);
  const [usuario, setUsuario] = useState(usuarioInicial);

  useEffect(() => {
    if (!open) return;

    obtenerClientes();

    if (perfil) {
      if (perfil.empresas_asociadas?.length > 0) {
        setClientesAsociados([...perfil.empresas_asociadas]);
      }

      setUsuario({
        nombres: perfil.nombres || '',
        apellidos: perfil.apellidos || '',
        perfil_id: perfil.perfil?._id || '',
        email: perfil.email || '',
        password: '',
        repeatPassword: '',
        cliente: ''
      });
    } else {
      setUsuario(usuarioInicial);
      setClientesAsociados([]);
    }
  }, [open, perfil]);

  async function obtenerClientes() {
    try {
      const dataClientes = await getClientes();
      if (Array.isArray(dataClientes)) {
        setClientes(dataClientes.length > 0 ? dataClientes : []);
      }
    } catch (error) {
      console.error(error);
    }
  }

  function agregarClienteRestriccion() {
    if (usuario.cliente && usuario.cliente !== '') {
      if (!clientesAsociados.find((restringido) => restringido.cliente === usuario.cliente)) {
        setClientesAsociados([...clientesAsociados, { cliente: usuario.cliente }]);
        setUsuario({ ...usuario, cliente: '' });
      }
    }
  }

  function quitarClienteDelListado(nombreCliente) {
    if (nombreCliente) {
      setClientesAsociados(
        clientesAsociados.filter((el) => el.cliente !== nombreCliente)
      );
    }
  }

  const validaPassword = () => {
    if (!usuario.password && !usuario.repeatPassword) return true;

    if (usuario.password === usuario.repeatPassword) return true;

    Swal.fire({
      icon: 'warning',
      title: 'Contraseñas No Coinciden',
      text: 'Las contraseñas ingresadas no son idénticas.'
    });
    return false;
  };

  const validarInputs = () => {
    const esEdicion = titulo === 'Editar Usuario';
    const incompleto = esEdicion
      ? !usuario.nombres || !usuario.apellidos || !usuario.email
      : !usuario.nombres ||
        !usuario.apellidos ||
        !usuario.perfil_id ||
        !usuario.email ||
        !usuario.password ||
        !usuario.repeatPassword;

    if (incompleto) {
      Swal.fire({
        icon: 'warning',
        title: 'Falta Información',
        text: esEdicion
          ? 'Todos los campos son obligatorios a excepción de Nueva Contraseña.'
          : 'Debe completar todos los campos solicitados.'
      });
      return false;
    }

    return true;
  };

  const handleChange = (event) => {
    setUsuario({ ...usuario, [event.target.name]: event.target.value });
  };

  const handleChangeAutocomplete = (nombre, value) => {
    setUsuario({ ...usuario, [nombre]: value });
  };

  const onSubmit = async () => {
    if (titulo === 'Editar Usuario') {
      if (!validarInputs() || !validaPassword()) return;

      const obj = {
        id: perfil?._id,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        email: usuario.email,
        perfil_id: usuario.perfil_id || perfil?.perfil?._id,
        empresas_asociadas: clientesAsociados
      };

      if (usuario.password) obj.password = usuario.password;

      try {
        const response = await clienteAxiosCloud.put('/usuarios', obj);

        if (response.status === 200) {
          Swal.fire({
            icon: 'success',
            title: 'Usuario Modificado',
            text: 'Se han guardado los cambios realizados al usuario.'
          }).then((result) => {
            if (result) {
              fetchData();
              cerrarModal();
            }
          });
        } else {
          timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
        }
      } catch (error) {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }

      return;
    }

    if (!validarInputs() || !validaPassword()) return;

    const obj = {
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      email: usuario.email,
      perfil_id: usuario.perfil_id,
      password: usuario.password,
      vigencia: true,
      empresas_asociadas: clientesAsociados
    };

    try {
      const response = await clienteAxiosCloud.post('/usuarios/create', obj);

      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Usuario Creado',
          text: 'Se ha creado el usuario con éxito.'
        }).then((result) => {
          if (result) {
            fetchData();
            cerrarModal();
          }
        });
      } else if (response.status === 400) {
        Swal.fire({
          icon: 'warning',
          title: 'Usuario duplicado',
          text: 'El correo ya se encuentra en uso'
        }).then((result) => {
          if (result) cerrarModal();
        });
      } else {
        timedSwal('error', 'Ocurrió un error con la creación', 'Por favor reintenta.');
      }
    } catch (error) {
      timedSwal('error', 'Ocurrió un error general', 'Por favor reintenta.');
    }
  };

  function cerrarModal() {
    setUsuario(usuarioInicial);
    setClientesAsociados([]);
    setOpen(false);
  }

  return (
    <>
      <TokenValidator />
      {titulo === 'Crear Usuario' ? (
        <Button
          sx={{ mr: 2 }}
          variant="contained"
          endIcon={<PersonRoundedIcon />}
          onClick={() => setOpen(true)}
        >
          {titulo}
        </Button>
      ) : (
        <Button
          sx={{ mr: 2 }}
          variant="outlined"
          endIcon={<PersonRoundedIcon />}
          onClick={() => setOpen(true)}
          disabled={perfil?.vigencia === false}
        >
          {titulo}
        </Button>
      )}
      <Modal open={open} onClose={cerrarModal}>
        <Box sx={styleBox}>
          <Grid container sx={{ maxHeight: '94vh', overflowY: 'auto' }}>
            <Grid item xs={11} sx={{ my: 1 }}>
              <Typography color="#00ab55" variant="h5">
                {perfil ? 'Editar Usuario' : 'Crear Usuario'}
              </Typography>
            </Grid>
            <Grid item xs={1}>
              <IconButton onClick={cerrarModal} aria-label="Cerrar">
                <CloseRoundedIcon />
              </IconButton>
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Nombre</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="text"
                size="small"
                fullWidth
                name="nombres"
                value={usuario.nombres}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Apellido</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="text"
                size="small"
                fullWidth
                name="apellidos"
                value={usuario.apellidos}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Perfil</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <Autocomplete
                sx={{ borderRadius: '10px' }}
                id="auto-complete-perfiles"
                style={{ width: '100%' }}
                options={perfiles || []}
                value={
                  (perfiles || []).find(
                    (option) => option?._id === usuario.perfil_id
                  ) || null
                }
                getOptionLabel={(option) => option?.nombre || ''}
                isOptionEqualToValue={(option, value) =>
                  (option?._id || option?.nombre) === (value?._id || value?.nombre)
                }
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" size="small" />
                )}
                onChange={(_, value) =>
                  handleChangeAutocomplete(
                    'perfil_id',
                    value?._id || (typeof value === 'string' ? value : '')
                  )
                }
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Email</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="text"
                size="small"
                fullWidth
                name="email"
                value={usuario.email}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>
                {titulo === 'Editar Usuario' ? 'Nueva Contraseña' : 'Contraseña'}
              </Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="password"
                size="small"
                fullWidth
                name="password"
                value={usuario.password}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Repetir contraseña</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="password"
                size="small"
                fullWidth
                name="repeatPassword"
                value={usuario.repeatPassword}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} sx={{ my: 2 }}>
              <Divider sx={{ my: 1 }} />
            </Grid>

            <Grid item xs={4}>
              <Typography fontSize={14}>Añadir cliente</Typography>
            </Grid>
            <Grid item xs={7} sx={{ textAlign: 'right' }}>
              <Autocomplete
                sx={{ borderRadius: '10px' }}
                id="auto-complete-clientes"
                style={{ width: '100%' }}
                options={clientes}
                value={usuario.cliente || null}
                getOptionLabel={(option) => option || ''}
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" size="small" />
                )}
                onChange={(_, value) => handleChangeAutocomplete('cliente', value || '')}
              />
            </Grid>
            <Grid item xs={1}>
              <LightTooltipComponent
                title="Añadir cliente a lista de asociados"
                placement="top"
              >
                <IconButton onClick={agregarClienteRestriccion} aria-label="Añadir cliente">
                  <AddCircleIcon />
                </IconButton>
              </LightTooltipComponent>
            </Grid>

            {clientesAsociados.length > 0 && (
              <Grid item xs={12} sx={{ mt: 2 }}>
                {clientesAsociados.map((cliente, index) => (
                  <Grid
                    container
                    key={`${cliente.cliente}-${index}`}
                    sx={{ backgroundColor: '#cceedd', borderRadius: '8px', mt: 0.5 }}
                  >
                    <Grid
                      item
                      xs={11}
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                    >
                      <Typography fontSize={14}>{cliente.cliente}</Typography>
                    </Grid>
                    <Grid item xs={1}>
                      <LightTooltipComponent
                        title="Quitar cliente de la lista de asociados"
                        placement="top"
                      >
                        <IconButton
                          onClick={() => quitarClienteDelListado(cliente.cliente)}
                          aria-label="Quitar cliente"
                        >
                          <RemoveCircleIcon />
                        </IconButton>
                      </LightTooltipComponent>
                    </Grid>
                  </Grid>
                ))}
              </Grid>
            )}

            <Grid item xs={12} mt={4} textAlign="center">
              <Button variant="contained" onClick={onSubmit}>
                Guardar
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </>
  );
};

export default CrearPerfilModalV2;
