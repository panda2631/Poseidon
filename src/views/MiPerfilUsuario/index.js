'use client';

import { useEffect, useState } from 'react';
import NextLink from 'next/link';

import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  IconButton,
  InputBase,
  Link,
  Modal,
  TextField,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Swal from 'sweetalert2';

import Page from '@/components/Page';
import clienteAxiosCloud from '@/config/axiosCloud';
import { shadowContainer } from '@/components/containerStyle';
import { timedSwal } from '@/helpers/swalHelpers';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90%', md: '28%' },
  maxHeight: '90vh',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: '10px'
};

const greyInputSx = {
  padding: '8px 20px',
  border: 'none',
  backgroundColor: '#e6e9ec',
  borderRadius: '8px',
  fontSize: '16px',
  width: '100%'
};

const GreyInput = ({ value }) => (
  <InputBase value={value || ''} readOnly sx={greyInputSx} />
);

const MiPerfilUsuario = () => {
  const [open, setOpen] = useState(false);
  const user = getUsuarioLogeado() || {};
  const [usuario, setUsuario] = useState({
    password: '',
    repeatPassword: ''
  });

  useEffect(() => {
    if (!getUsuarioLogeado()) {
      window.location.href = '/login';
    }
  }, []);

  const validaPassword = () => {
    if (usuario.password || usuario.repeatPassword) {
      if (usuario.password === usuario.repeatPassword) return true;

      Swal.fire({
        icon: 'warning',
        title: 'Contraseñas No Coinciden',
        text: 'Las contraseñas ingresadas no son idénticas.'
      });
      return false;
    }

    return false;
  };

  const validarInputs = () => {
    if (usuario.password === '' || usuario.repeatPassword === '') {
      Swal.fire({
        icon: 'warning',
        title: 'Falta Información',
        text: 'Debe completar todos los campos solicitados.'
      });
      return false;
    }

    return true;
  };

  const handleChange = (event) => {
    setUsuario({ ...usuario, [event.target.name]: event.target.value });
  };

  const onSubmit = async () => {
    if (!validarInputs() || !validaPassword()) return;

    try {
      const obj = {
        id: user._id,
        password: usuario.password
      };

      const response = await clienteAxiosCloud.put('/usuarios', obj);

      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Usuario Modificado',
          text: 'Se han guardado los cambios realizados al usuario.'
        }).then((result) => {
          if (result) {
            localStorage.clear();
            window.location.href = '/login';
          }
        });
      } else {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }
    } catch (error) {
      timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
    }
  };

  return (
    <Page title="Mi Perfil | Workflow Moya">
      <Container maxWidth="xl">
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ fontSize: '14px', marginBottom: '24px' }}
        >
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Perfiles
          </Typography>
        </Breadcrumbs>

        <Grid container sx={{ ...shadowContainer }}>
          <Grid
            item
            xs={12}
            sx={{
              backgroundColor: 'rgba(145, 158, 171, 0.08)',
              borderRadius: '12px',
              marginBottom: '40px',
              p: '12px',
              display: 'flex',
              justifyContent: 'space-between'
            }}
          >
            <Button variant="contained" color="primary" onClick={() => setOpen(true)}>
              Modificar contraseña
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={6}>
            <Grid item xs={12} mb={2} sx={{ pl: 1 }}>
              <Typography sx={{ fontWeight: 'bold', pl: '10px' }}>
                Información basica
              </Typography>
            </Grid>
            <LayoutData name="Nombre" value={user.nombres} />
            <LayoutData name="Apellido" value={user.apellidos} />
            <LayoutData name="Perfil" value={user?.perfil?.nombre} />
            <Grid item xs={12} mb={2} sx={{ pl: 1 }}>
              <Typography sx={{ fontWeight: 'bold', pl: '10px' }}>
                Información cuenta
              </Typography>
            </Grid>
            <LayoutData name="Correo" value={user.email} />
          </Grid>
        </Grid>
      </Container>

      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={style}>
          <Grid container>
            <Grid item xs={6} mb={4}>
              <Typography color="#00AB55" variant="h5">
                Editar contraseña
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ textAlign: 'right' }}>
              <IconButton onClick={() => setOpen(false)} aria-label="Cerrar">
                <CloseRoundedIcon />
              </IconButton>
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography>Nueva contraseña</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="password"
                size="small"
                name="password"
                value={usuario.password}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography>Repetir contraseña</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="password"
                size="small"
                name="repeatPassword"
                value={usuario.repeatPassword}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} mt={4} sx={{ textAlign: 'right' }}>
              <Button
                variant="contained"
                sx={{ ml: { xs: 1, md: 3 }, my: 'auto', mt: '2px' }}
                onClick={onSubmit}
              >
                Guardar
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </Page>
  );
};

export default MiPerfilUsuario;

export const LayoutData = ({ name, value }) => (
  <Grid container pl={3} my={2} xs={12}>
    <Grid item xs={5}>
      <Typography color="#717f8c" display="inline" mr={4}>
        {name}
      </Typography>
    </Grid>
    <Grid item xs={7} my="auto">
      <GreyInput value={value} />
    </Grid>
  </Grid>
);
