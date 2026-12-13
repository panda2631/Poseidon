'use client';

import { Button, Modal, Grid, Box, Typography, TextField, Divider, MenuItem } from '@mui/material';
import { Fragment, useState } from 'react';
import { postNave } from '@/api';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #fff',
  boxShadow: 24,
  p: 4,
  borderRadius: '8px'
};

const eventosEspeciales = ['Marejada', 'Cierre de puerto', 'Prueba Evento'];

const EventoEspecial = () => {
  const [openModal, setOpenModal] = useState(false);
  const [state, setState] = useState({ evento: '', fechaDesde: '', fechaHasta: '', fecha: '' });

  function cerrarModal() {
    setOpenModal(false);
    setState({ evento: '', fechaDesde: '', fechaHasta: '', fecha: '' });
  }

  async function confirmarEvento() {
    const nave = {
      nombre_aduana: 'Evento',
      nombre_nave: state.evento,
      fecha_estimada_arribo_aduana: state.fechaDesde,
      fecha_estimada_arribo_puerto: state.fechaDesde,
      fecha_eta_modificada: state.fecha
    };
    await postNave(nave);
  }

  function handleChange(variable, value) {
    setState({ ...state, [variable]: value });
  }

  return (
    <Fragment>
      <Button variant="outlined" color="error" onClick={() => setOpenModal(true)}>
        Evento Especial
        <ReportProblemRoundedIcon fontSize="small" sx={{ ml: 1 }} />
      </Button>
      <Modal open={openModal} onClose={cerrarModal}>
        <Box sx={style}>
          <Typography variant="h5" color="primary">Evento Especial</Typography>
          <Divider />
          <TextField select size='small' label='Tipo de evento' focused fullWidth sx={{ mt: 4 }} onChange={(e) => handleChange('evento', e.target.value)}>
            {eventosEspeciales.map((evento) => <MenuItem key={evento} value={evento}>{evento}</MenuItem>)}
          </TextField>
          <TextField size='small' fullWidth focused type='date' label='Fecha' sx={{ my: 2 }} onChange={(e) => handleChange('fecha', e.target.value)} />
          <Grid container direction="row" justifyContent="space-evenly" alignItems="center" sx={{ mt: 4 }}>
            <Grid item>
              <Button variant="outlined" onClick={confirmarEvento}>Confirmar<CheckRoundedIcon fontSize="small" /></Button>
            </Grid>
            <Grid item>
              <Button variant="outlined" color="error" onClick={cerrarModal}>Cancelar<ClearRoundedIcon fontSize="small" /></Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </Fragment>
  );
};

export default EventoEspecial;
