'use client';

import {
  Button,
  Chip,
  Grid,
  TableCell,
  TableRow,
  Typography
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import PersonOffRoundedIcon from '@mui/icons-material/PersonOffRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import Swal from 'sweetalert2';

import clienteAxiosCloud from '@/config/axiosCloud';
import { askSwal, timedSwal } from '@/helpers/swalHelpers';

import CrearEditarGrupoModal from './CrearEditarGrupoModal';
import MostrarUsuariosAsociados from './MostrarUsuariosAsociados';

export const RowGrupos = ({ grupo, fetchData }) => {
  const handleChangeOnOffUser = async () => {
    const users = grupo.usuarios?.length
      ? grupo.usuarios.map((item) => item.id_us)
      : [];
    const vigencia = !grupo?.vigencia;

    const obj = {
      id: grupo?._id,
      nombre: grupo.nombre,
      descripcion: grupo.descripcion,
      usuarios: users,
      vigencia
    };

    try {
      const response = await clienteAxiosCloud.put('/grupos_usuarios/grupo', obj);

      if (response.status === 200) {
        Swal.fire({
          icon: vigencia ? 'success' : 'warning',
          title: vigencia ? 'Habilitar Grupo' : 'Deshabilitar Grupo',
          text: vigencia
            ? 'Has habilitado el grupo seleccionado.'
            : 'Has deshabilitado el grupo seleccionado.'
        }).then((result) => {
          if (result) fetchData();
        });
      } else {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }
    } catch (error) {
      timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
    }
  };

  const handleChangeDeleteForever = async () => {
    if (grupo?.vigencia !== false) return;

    try {
      const response = await clienteAxiosCloud.delete('/grupos_usuarios/grupo', {
        data: {
          id: grupo?._id,
          nombre: grupo.nombre,
          descripcion: grupo.descripcion
        }
      });

      if (response.status === 200) {
        Swal.fire({
          icon: 'warning',
          title: 'Eliminar Grupo',
          text: 'Has eliminado el grupo seleccionado.'
        }).then((result) => {
          if (result) fetchData();
        });
      } else {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }
    } catch (error) {
      timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
    }
  };

  function consultarEliminarSolicitud() {
    askSwal(
      '¿Eliminar Grupo?',
      'El grupo será eliminado de forma permanente. Si desea continuar confirme con el botón.',
      handleChangeDeleteForever,
      'Si, eliminar',
      'Cancelar',
      'warning'
    );
  }

  return (
    <TableRow hover sx={{ borderBottom: '1px solid #f4f6f8' }}>
      <TableCell sx={{ paddingY: '8px' }}>
        <Typography fontSize={12}>{grupo?.nombre}</Typography>
      </TableCell>

      <TableCell sx={{ paddingY: '8px' }}>
        <Typography fontSize={12}>{grupo?.descripcion}</Typography>
      </TableCell>

      <TableCell>
        {grupo?.usuarios?.length > 0 ? (
          <MostrarUsuariosAsociados usuarios={grupo.usuarios} />
        ) : (
          <Chip
            label={<Typography fontSize={12}>Sin Usuarios Asociados</Typography>}
          />
        )}
      </TableCell>

      <TableCell sx={{ paddingY: '8px' }}>
        <Grid container direction="row" justifyContent="right">
          <CrearEditarGrupoModal
            data={grupo}
            titulo="Editar Grupo"
            fetchData={fetchData}
          />
          {grupo.vigencia === true ? (
            <Button
              variant="contained"
              endIcon={<PersonRoundedIcon />}
              onClick={handleChangeOnOffUser}
            >
              Activo
            </Button>
          ) : (
            <Button
              color="warning"
              variant="contained"
              endIcon={<PersonOffRoundedIcon />}
              onClick={handleChangeOnOffUser}
            >
              Desactivado
            </Button>
          )}
          {grupo.vigencia !== true && (
            <Button
              color="error"
              variant="contained"
              endIcon={<DeleteForeverIcon />}
              onClick={consultarEliminarSolicitud}
              sx={{ marginLeft: '10px' }}
            >
              Eliminar
            </Button>
          )}
        </Grid>
      </TableCell>
    </TableRow>
  );
};
