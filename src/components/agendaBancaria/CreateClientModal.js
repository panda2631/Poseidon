import { useState, useEffect } from 'react';
import tenant from '@/tenants';

import { obtenerBancosTEF } from '@/api';
import { Box, Button, Modal } from '@mui/material';
import { IconButton, Paper, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CreateClientForm from '../../components/agendaBancaria/CreateClientForm'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '60vw',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
};

const accountTypes = [
  'Vista',
  'Corriente'
]

export default function CreateClientModal({ reload }) {
  const [show, setShow] = useState(false);
  const [bancos, setBancos] = useState(undefined)


  useEffect(() => {
    if (show) obtenerBancos()
  }, [show])


  async function obtenerBancos() {
    const res = await obtenerBancosTEF()
    setBancos(res)
  }

  function closeModal() {
    reload()
    setShow(false)
  }


  return (
    <div>
      <Button onClick={() => setShow(!show)} sx={{ mx: 5 }} variant="contained">PeticiÃ³n Cliente Banco<FormatListBulletedIcon
        sx={{ ml: 1 }} /></Button>
      <Modal
        open={show}
        onClose={() => closeModal()}
      >
        <Paper elevation={2} sx={style}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant='h5' color='primary'>
              Solicitud para la creaciÃ³n del Cliente Banco
            </Typography>
            <IconButton onClick={() => setShow(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Typography sx={{ mb: 4 }} fontSize={14}>
            Esta solicitud sera enviada a {tenant.texts.agendaBancariaContactName} <br /> Correo: {tenant.texts.agendaBancariaContactEmail}
          </Typography>
          <Typography variant='body1' sx={{ mb: 2, fontWeight: 'bold' }}>InformaciÃ³n del cliente</Typography>
          <CreateClientForm reload={() => closeModal()} accountTypes={accountTypes} banks={bancos} />
        </Paper>
      </Modal>
    </div>
  )
}

