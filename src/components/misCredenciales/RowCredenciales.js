'use client';

import { Fragment, useEffect, useState } from 'react';

import {
  Box,
  Button,
  Grid,
  IconButton,
  Modal,
  TableCell,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Swal from 'sweetalert2';

import LightTooltip from '@/components/Tooltip/LightTooltip';
import clienteAxios from '@/config/axios';
import { timedSwal } from '@/helpers/swalHelpers';
import iconAlmacen from '@/imgs/icon_almacen.svg';
import iconPC from '@/imgs/icon_editar_credencial.svg';
import iconUser from '@/imgs/icon_user.svg';
import iconBarco from '@/imgs/Ship.svg';
import { formateoFecha } from '@/utils/formateoFecha';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const sx = { fontSize: { xs: 12, lg: 14 } };

const RowCredenciales = ({ credencial }) => {
  const [pass, setPass] = useState('**********');
  const password = credencial?.contraseña ?? credencial?.contrasena ?? '';
  const aduana =
    credencial?.aduana_id === '608b3fc9bc4481000a2d487b'
      ? 'Valparaiso'
      : 'San Antonio';

  return (
    <TableRow
      hover
      sx={{ align: 'left', cursor: 'pointer', borderBottom: '1px solid #f4f6f8' }}
    >
      <TableCell sx={{ paddingY: '5px', fontWeight: 'bold', ...sx }}>
        {aduana}
      </TableCell>

      <TableCell sx={{ paddingY: '8px', ...sx }}>{credencial?.nombre}</TableCell>

      <TableCell sx={{ paddingY: '8px', ...sx }}>{credencial?.usuario}</TableCell>

      <TableCell sx={{ paddingY: '8px', ...sx }}>{pass}</TableCell>

      <TableCell sx={{ paddingY: '8px', ...sx }}>
        {formateoFecha(credencial?.fecha_modificacion)}
      </TableCell>

      <TableCell sx={{ paddingY: '8px', ...sx }}>
        {credencial?.ultimo_usuario}
      </TableCell>

      <TableCell
        sx={{ paddingY: '5px', width: { xs: '120px', lg: 'auto' }, ...sx }}
      >
        <Grid container>
          <Grid item xs={6} lg="auto">
            <LightTooltip title="Ver Contraseña" placement="top">
              <IconButton
                onClick={() =>
                  setPass(pass === '**********' ? password : '**********')
                }
                aria-label="Ver contraseña"
                size="medium"
              >
                <VisibilityIcon />
              </IconButton>
            </LightTooltip>
          </Grid>
          <Grid item xs={6} lg="auto">
            <EditarCredencial credencial={credencial} />
          </Grid>
        </Grid>
      </TableCell>
    </TableRow>
  );
};

const EditarCredencial = ({ credencial }) => {
  const [stateModal, setStateModal] = useState(false);
  const [editarUsuario, setEditarUsuario] = useState(false);
  const [informacion, setInformacion] = useState({
    usuario: '',
    nuevaPassword: '',
    repetirNuevaPassword: ''
  });

  useEffect(() => {
    setInformacion({
      usuario: credencial?.usuario || '',
      nuevaPassword: '',
      repetirNuevaPassword: ''
    });
    setEditarUsuario(false);
  }, [credencial]);

  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '90%', md: '30%' },
    maxHeight: '90vh',
    overflowY: 'auto',
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 4,
    borderRadius: '10px'
  };

  const handleChange = (event) => {
    setInformacion({ ...informacion, [event.target.name]: event.target.value });
  };

  const validarNuevaPassword = () => {
    if (informacion.nuevaPassword || informacion.repetirNuevaPassword) {
      return informacion.nuevaPassword === informacion.repetirNuevaPassword;
    }

    return true;
  };

  const actualizarCredencial = async () => {
    if (!validarNuevaPassword()) {
      timedSwal(
        'warning',
        'Cambio de Contraseña',
        'Los valores ingresados en contraseña no son iguales.'
      );
      return;
    }

    const user = getUsuarioLogeado() || {};
    const fullName = `${user.nombres || ''} ${user.apellidos || ''}`.trim();

    try {
      const obj = {
        id: credencial?._id,
        usuario: informacion.usuario,
        contraseña:
          informacion.nuevaPassword ||
          credencial?.contraseña ||
          credencial?.contrasena ||
          '',
        ultimo_usuario: fullName
      };

      const response = await clienteAxios.put('/credenciales/update', obj);

      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Perfecto',
          text: 'Credencial actualizada correctamente.',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        }).then(() => {
          window.location.reload();
        });
      } else {
        timedSwal(
          'error',
          'Ocurrió un error',
          'No se logró actualizar la credencial correctamente, por favor reintenta.'
        );
      }
    } catch (error) {
      timedSwal(
        'error',
        'Ocurrió un error',
        'Actualización de credencial fallida, por favor reintenta.'
      );
    }
  };

  return (
    <Fragment>
      <LightTooltip title="Editar Credencial" placement="top">
        <IconButton
          onClick={() => setStateModal(true)}
          aria-label="Editar credencial"
          size="medium"
        >
          <EditIcon />
        </IconButton>
      </LightTooltip>
      <Modal open={stateModal} onClose={() => setStateModal(false)}>
        <Box sx={style}>
          <Grid container sx={{ textAlign: 'center' }}>
            <Grid
              item
              xs={12}
              mt={2}
              sx={{ display: 'flex', justifyContent: 'center' }}
            >
              <img alt="Icono de pc para editar información" src={iconPC} />
            </Grid>

            <Grid item xs={12}>
              <Typography
                sx={{ color: '#237FDB', fontSize: '24px', fontWeight: 'bold' }}
                my={4}
              >
                Modificar Usuario
              </Typography>
            </Grid>

            <Grid
              item
              xs={3}
              my={1}
              sx={{ display: 'flex', justifyContent: 'right' }}
            >
              <img src={iconBarco} width="26px" alt="icono barco" />
            </Grid>
            <Grid item xs={3} my={1}>
              <Typography align="left" ml={1}>
                Aduana
              </Typography>
            </Grid>
            <Grid item xs={6} my={1}>
              <Typography align="left" sx={{ fontWeight: 'bold' }}>
                Valparaiso
              </Typography>
            </Grid>

            <Grid
              item
              xs={3}
              my={1}
              sx={{ display: 'flex', justifyContent: 'right' }}
            >
              <img src={iconAlmacen} width="26px" alt="icono almacén" />
            </Grid>
            <Grid item xs={3} my={1}>
              <Typography align="left" ml={1}>
                Almacen
              </Typography>
            </Grid>
            <Grid item xs={6} my={1}>
              <Typography align="left" sx={{ fontWeight: 'bold' }}>
                {credencial?.almacen}
              </Typography>
            </Grid>

            <Grid
              item
              xs={3}
              my={1}
              sx={{ display: 'flex', justifyContent: 'right' }}
            >
              <img src={iconUser} width="26px" alt="icono usuario" />
            </Grid>
            <Grid item xs={3} my={1}>
              <Typography align="left" ml={1}>
                Usuario
              </Typography>
            </Grid>
            <Grid item xs={5} my={1}>
              {editarUsuario ? (
                <TextField
                  name="usuario"
                  variant="standard"
                  type="text"
                  size="small"
                  value={informacion.usuario}
                  onChange={handleChange}
                  sx={{
                    border: '1px solid #FF8000',
                    borderRadius: '8px',
                    paddingLeft: '2%'
                  }}
                />
              ) : (
                <Typography align="left" sx={{ fontWeight: 'bold' }}>
                  {informacion.usuario}
                </Typography>
              )}
            </Grid>
            <Grid item xs={1}>
              <LightTooltip title="Editar Usuario" placement="top">
                <IconButton
                  onClick={() => setEditarUsuario(true)}
                  aria-label="Editar usuario"
                >
                  <EditIcon />
                </IconButton>
              </LightTooltip>
            </Grid>

            <Grid item xs={12} mt={2}>
              <TextField
                name="nuevaPassword"
                variant="outlined"
                type="password"
                size="small"
                sx={{ width: '90%' }}
                label="Nueva Contraseña *"
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} my={2}>
              <TextField
                name="repetirNuevaPassword"
                variant="outlined"
                type="password"
                size="small"
                sx={{ width: '90%' }}
                label="Repita Contraseña *"
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={6} my={4}>
              <Button
                variant="contained"
                sx={{ backgroundColor: '#9B9B9B', color: '#FFF', width: '60%' }}
                onClick={() => setStateModal(false)}
              >
                Cancelar
              </Button>
            </Grid>

            <Grid item xs={6} my={4}>
              <Button
                variant="contained"
                sx={{ width: '60%' }}
                onClick={actualizarCredencial}
              >
                Guardar
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </Fragment>
  );
};

export default RowCredenciales;
