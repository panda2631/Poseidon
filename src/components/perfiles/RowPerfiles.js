'use client';

import { useState } from 'react';

import {
  Autocomplete,
  Button,
  Chip,
  Grid,
  TableCell,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import PersonOffRoundedIcon from '@mui/icons-material/PersonOffRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import Swal from 'sweetalert2';

import clienteAxiosCloud from '@/config/axiosCloud';
import { timedSwal } from '@/helpers/swalHelpers';

import CrearPerfilModalV2 from './CrearPerfilModalV2';
import MostrarClientesAsociados from './MostrarClientesAsociados';

export const RowPerfiles = ({ perfil, perfiles, fetchData }) => {
  const [perfilSeleccionado, setPerfilSeleccionado] = useState(perfil?.perfil || null);
  const [inputValue, setInputValue] = useState('');

  const handleChangePerfil = async (newValue) => {
    if (!newValue) return;

    setPerfilSeleccionado(newValue);

    try {
      const response = await clienteAxiosCloud.put('/usuarios', {
        id: perfil._id,
        perfil_id: newValue._id
      });

      if (response.status === 200) {
        timedSwal(
          'success',
          'Perfecto',
          'Se han cambiado los roles de este usuario satisfactoriamente.'
        );
        fetchData();
      } else {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }
    } catch (error) {
      timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
    }
  };

  const handleChangeOnOffUser = async () => {
    const vigencia = !perfil?.vigencia;

    try {
      const response = await clienteAxiosCloud.put('/usuarios', {
        id: perfil._id,
        vigencia
      });

      if (response.status === 200) {
        Swal.fire({
          icon: vigencia ? 'success' : 'warning',
          title: vigencia ? 'Habilitar Usuario' : 'Deshabilitar Usuario',
          text: vigencia
            ? 'Has habilitado la cuenta seleccionada.'
            : 'Has deshabilitado la cuenta seleccionada.'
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

  return (
    <TableRow hover sx={{ borderBottom: '1px solid #f4f6f8' }}>
      <TableCell sx={{ paddingY: '8px' }}>
        <Typography fontSize={12}>
          {(perfil?.nombres || '').toUpperCase()} {(perfil?.apellidos || '').toUpperCase()}
        </Typography>
      </TableCell>

      <TableCell sx={{ paddingY: '8px' }}>
        <Typography fontSize={12}>{perfil?.email}</Typography>
      </TableCell>

      <TableCell sx={{ paddingY: '8px', minWidth: '200px' }}>
        <Autocomplete
          sx={{ backgroundColor: '#f3f4f5', borderRadius: '10px' }}
          id={`auto-complete-perfiles-${perfil?._id}`}
          style={{ width: '100%' }}
          options={perfiles || []}
          value={perfilSeleccionado}
          inputValue={inputValue}
          onInputChange={(_, newInputValue) => setInputValue(newInputValue)}
          getOptionLabel={(option) => option?.nombre || ''}
          isOptionEqualToValue={(option, value) => option?._id === value?._id}
          renderInput={(params) => (
            <TextField {...params} variant="outlined" size="small" />
          )}
          onChange={(_, newValue) => handleChangePerfil(newValue)}
          disabled={perfil?.vigencia === false}
        />
      </TableCell>

      <TableCell>
        {perfil?.empresas_asociadas?.length > 0 ? (
          <MostrarClientesAsociados empresasAsociadas={perfil.empresas_asociadas} />
        ) : (
          <Chip label={<Typography fontSize={12}>Sin Clientes Asociados</Typography>} />
        )}
      </TableCell>

      <TableCell sx={{ paddingY: '8px' }}>
        <Grid container direction="row" justifyContent="right">
          <CrearPerfilModalV2
            perfil={perfil}
            perfiles={perfiles}
            titulo="Editar Usuario"
            fetchData={fetchData}
          />
          {perfil?.vigencia === true ? (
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
        </Grid>
      </TableCell>
    </TableRow>
  );
};
