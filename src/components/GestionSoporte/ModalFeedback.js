'use client';

import { Box, Button, FormControl, Grid, IconButton, InputLabel, MenuItem, Modal, Select, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import clienteAxios from '@/config/axios';
import { timedSwal } from '@/helpers/swalHelpers';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90vw', sm: '60vw', md: '30vw' },
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 3,
  borderRadius: '10px'
};

const listValues = ['Dejar un comentario', 'Informar de un error', 'Sugerir una mejora'];

export const ModalFeedback = ({ show, setShow }) => {
  const [listItemValue, setListItemValue] = useState('');
  const [coment, setComent] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('UserLogged');
      setUser(raw ? JSON.parse(raw) : null);
    } catch (e) { setUser(null); }
  }, [show]);

  const handleChangeReset = () => { setShow(false); setListItemValue(''); setComent(''); };

  const onSentForm = async (event) => {
    event.preventDefault();
    if (listItemValue.trim().length <= 1) return timedSwal('error', 'Ocurrió un error', 'Debes seleccionar una opción.');
    if (coment.trim().length <= 1) return timedSwal('error', 'Ocurrió un error', 'Debes escribir un comentario');

    try {
      Swal.fire({ title: 'Cargando', icon: 'info', text: 'Se está guardando el comentario, por favor espera.', allowOutsideClick: false, allowEscapeKey: false, showCancelButton: false, showConfirmButton: false });
      const payload = { id_usuario: user?._id, name: `${user?.nombres || ''} ${user?.apellidos || ''}`.trim(), tema: listItemValue, descripcion: coment };
      const resp = await clienteAxios.post('/feedback', payload);
      Swal.close();
      if (resp.status === 200) {
        Swal.fire({ icon: 'success', title: 'Perfecto', text: 'Comentario guardado exitosamente', showConfirmButton: false, timer: 4000, timerProgressBar: true });
        handleChangeReset();
      } else {
        timedSwal('error', 'Ocurrió un error', 'Ocurrió un error al enviar el comentario');
      }
    } catch (error) {
      Swal.close();
      timedSwal('error', 'Ocurrió un error', 'Ocurrió un error al enviar el comentario');
    }
  };

  return (
    <Modal open={!!show} onClose={() => setShow(false)}>
      <Box sx={style}>
        <Grid container mb={4}>
          <Grid item xs={11} display="flex"><Typography variant="h4" color="#00AB55">Danos tu opinión</Typography></Grid>
          <Grid item xs={1} display="flex" justifyContent="flex-end">
            <IconButton onClick={() => setShow(false)}><CloseIcon style={{ fontSize: '20px' }} /></IconButton>
          </Grid>
        </Grid>

        <Box component="form" onSubmit={onSentForm}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel id="feedback-option-label">Opciones</InputLabel>
            <Select labelId="feedback-option-label" value={listItemValue} label="Opciones" onChange={(e) => setListItemValue(e.target.value)}>
              {listValues.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField fullWidth multiline minRows={4} label="Comentario" value={coment} onChange={(e) => setComent(e.target.value)} sx={{ mb: 2 }} />
          <Button type="submit" variant="contained">Enviar</Button>
        </Box>
      </Box>
    </Modal>
  );
};
