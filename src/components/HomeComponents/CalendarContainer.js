'use client';

import { useState, Fragment, useEffect } from 'react';
import {
  Box, Chip, Grid, IconButton, Modal, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, TextField, Button
} from '@mui/material';
import { formateoFecha } from '@/utils/formateoFecha';
import { putNave, putNaveCalendar, deleteNave } from '@/api';
import { timedSwal } from '@/helpers/swalHelpers';
import Swal from 'sweetalert2';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  minHeight: 'auto',
  maxHeight: '90vh',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: { xs: 2, sm: 4 },
  borderRadius: '10px'
};

export const CalendarContainer = ({ open, setOpen, data, actualizarCalendario }) => {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null);
  const [editarEta, setEditarEta] = useState(false);
  const [etaModificada, setEtaModificada] = useState(undefined);
  const [noPuedeEditarNave, setNoPuedeEditarNave] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('UserLogged');
      setUsuarioLogueado(raw ? JSON.parse(raw) : null);
    } catch (e) { setUsuarioLogueado(null); }
  }, []);

  const perfilUsuarioLogueado = usuarioLogueado?.perfil?.nombre;
  const nombreAduana = data?.color === '#f9b471' ? 'San Antonio'
    : data?.color === '#2db7e2' ? 'Valparaiso'
      : 'Sin Aduana';

  useEffect(() => {
    if (perfilUsuarioLogueado === 'Controller' || perfilUsuarioLogueado === 'Gerencia' || perfilUsuarioLogueado === 'Sistemas') {
      setNoPuedeEditarNave(false);
    }
  }, [perfilUsuarioLogueado]);

  async function guardarEta() {
    const nave = { nombre_aduana: nombreAduana, nombre_nave: data.title, fecha_eta_modificada: etaModificada };
    const res = await putNave(nave);
    if (res?.status === 200) { actualizarCalendario(); setEditarEta(false); setOpen(false); }
  }

  async function guardarEtaCalendar() {
    const nave = { manifiesto: data.manifiesto, fecha_eta_modificada: etaModificada };
    const res = await putNaveCalendar(nave);
    if (res?.status === 200) { actualizarCalendario(); setEditarEta(false); setOpen(false); }
  }

  function cancelarEditarEta() { setEditarEta(false); setEtaModificada(undefined); }
  const cerrarModal = () => setOpen(false);

  function eliminarNave() {
    const nave = { nombre_aduana: nombreAduana, nombre_nave: data.title };
    Swal.fire({
      icon: 'warning',
      title: 'Eliminar del calendario',
      text: 'Se eliminará la nave seleccionada del calendario. Si confirma la eliminación se borrarán todas las fecha puerto de esta nave.',
      showCancelButton: true,
      confirmButtonText: 'Si, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteNave(nave);
        if (res?.status === 200) { actualizarCalendario(); setEditarEta(false); setOpen(false); }
        else { timedSwal('error', 'Ocurrió un error', 'Hubo un problema al intentar eliminar. Intente nuevamente.'); }
      }
    });
  }

  return (
    <Modal open={open} onClose={cerrarModal}>
      <Box sx={{ ...style, width: { xs: '98vw', sm: '80vw', md: '60vw', lg: '40vw' } }}>
        {editarEta && (
          <Grid container sx={{ mb: 4, mt: 2 }}>
            <Grid item xs={12} sm={6} mb={{ xs: 1, sm: 0 }}>
              <TextField label="Nueva ETA" type="date" size="small" focused fullWidth onChange={(e) => setEtaModificada(e.target.value)} />
            </Grid>
            <Grid item xs="auto" sm={4} align="center">
              <Button color="primary" variant="outlined" onClick={guardarEtaCalendar}>Confirmar fecha<CheckRoundedIcon /></Button>
            </Grid>
            <Grid item xs="auto" sm={2} pl={{ xs: 1, sm: 0 }}>
              <Button color="error" variant="outlined" onClick={cancelarEditarEta}>Cancelar<ClearRoundedIcon /></Button>
            </Grid>
          </Grid>
        )}

        <Grid container>
          <Grid item xs={2} sm={4} display={{ xs: 'none', sm: 'block' }}>
            <Typography>Nave</Typography>
          </Grid>
          {!editarEta && !noPuedeEditarNave && (
            <Grid item xs={6} sm={4} align="right" sx={{ mb: 1 }}>
              <LightTooltipComponent title="Editar fecha ETA" placement="top">
                <Button variant="outlined" onClick={() => setEditarEta(true)}>Modificar ETA <EditRoundedIcon fontSize="small" sx={{ ml: 1 }} /></Button>
              </LightTooltipComponent>
            </Grid>
          )}

          {data && (
            <>
              <Grid sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} item mb={2} xs={12}>
                <Typography sx={{ fontSize: '18px', fontWeight: 'bold' }}>{data.title} / {data.manifiesto}</Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  {data.gira && <Chip label='A LA GIRA' size='small' sx={{ backgroundColor: '#FFAB00', color: '#000', fontWeight: 'bold', fontSize: '11px' }} />}
                  {data.sitio && <Chip label={data.nombre_sitio} size='small' sx={{ backgroundColor: '#7A0CEE', color: '#FFFFFF', fontWeight: 'bold', fontSize: '11px' }} />}
                  <Chip label={nombreAduana} sx={{ backgroundColor: data.color, color: 'white' }} />
                </Box>
              </Grid>

              <Grid container mb={4} direction="row" justifyContent="space-between" alignItems="center">
                <Grid item><Typography sx={{ fontSize: '14px', fontWeight: 'bold' }}>ETA Aduana</Typography><Typography sx={{ fontSize: '14px' }}>{formateoFecha(data?.fecha_estimada_arribo_aduana)}</Typography></Grid>
                <Grid item><Typography sx={{ fontSize: '14px', fontWeight: 'bold' }}>ETA Puerto</Typography><Typography sx={{ fontSize: '14px' }}>{formateoFecha(data?.fecha_estimada_arribo_puerto)}</Typography></Grid>
                <Grid item><Typography sx={{ fontSize: '14px', fontWeight: 'bold' }}>Arribo Efectivo</Typography><Typography sx={{ fontSize: '14px' }}>{formateoFecha(data?.fecha_arribo_efectivo)}</Typography></Grid>
                <Grid item>
                  <Typography sx={{ fontSize: '14px', fontWeight: 'bold' }}>ETA Modificada</Typography>
                  <Typography sx={{ fontSize: '14px' }}>{formateoFecha(etaModificada || data.fecha_eta_modificada)}</Typography>
                </Grid>
              </Grid>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Nombre</TableCell>
                      <TableCell>Cantidad</TableCell>
                      <TableCell>Ver</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" scope="row">DIN Aceptadas</TableCell>
                      <TableCell>{data.din_aceptada}</TableCell>
                      <TableCell>{data.din_aceptada >= 1 && (
                        <IconButton onClick={() => window.open(`/busqueda-calendario/calendario/undefined/${data.manifiesto}/${data.nombre_nave}/${data.nombre_aduana}/true`, '_blank')} aria-label='filter' size='medium'>
                          <VisibilityIcon />
                        </IconButton>
                      )}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">DIN Retirados</TableCell>
                      <TableCell>{data.din_retirado}</TableCell>
                      <TableCell />
                    </TableRow>
                    <TableRow sx={{ backgroundColor: '#FFD8D8' }}>
                      <TableCell component="th" scope="row">DIN Pendientes</TableCell>
                      <TableCell>{data.din_pendiente}</TableCell>
                      <TableCell>{data.din_pendiente >= 1 && (
                        <IconButton onClick={() => window.open(`/busqueda-calendario/calendario/undefined/${data.manifiesto}/${data.nombre_nave}/${data.nombre_aduana}/false`, '_blank')} aria-label='filter' size='medium'>
                          <VisibilityIcon />
                        </IconButton>
                      )}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">Total Despachos</TableCell>
                      <TableCell>{data.count}</TableCell>
                      <TableCell>{data.count >= 1 && (
                        <IconButton onClick={() => window.open(`/busqueda-calendario/calendario/totales/${data.manifiesto}/${data.nombre_nave}/${data.nombre_aduana}`, '_blank')} aria-label='filter' size='medium'>
                          <VisibilityIcon />
                        </IconButton>
                      )}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </Grid>
      </Box>
    </Modal>
  );
};
