//React
import { useEffect, Fragment, useState } from 'react';

//ConexiÃ³n
import { obtenerBancosTEF } from '@/api';

//Material-ui
import { IconButton, Paper, Typography, Box, Modal } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditRounded from '@mui/icons-material/EditRounded';

//Componentes
import CreateClientForm from '../../components/agendaBancaria/CreateClientForm'
import LightTooltipComponent from '../Tooltip/LightTooltip';


//Complementos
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


export default function EditarCliente({ actualizar, cliente }) {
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
      actualizar(true)
      setShow(false)
   }


   return (
      <Fragment>
         <LightTooltipComponent
            title='Editar informaciÃ³n del cliente'
            placement={'top'}
            children={
               <IconButton onClick={() => setShow(!show)} children={<EditRounded fontSize="small" />} />
            }
         />
         <Modal open={show} onClose={() => closeModal()}>
            <Paper elevation={2} sx={style}>
               <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant='h5' color='primary'>Editar Cliente Banco</Typography>
                  <IconButton onClick={() => setShow(false)}>
                     <CloseIcon />
                  </IconButton>
               </Box>
               <Typography variant='body1' sx={{ mb: 4, fontWeight: 'bold' }}>InformaciÃ³n del cliente</Typography>
               <CreateClientForm reload={() => closeModal()} accountTypes={accountTypes} banks={bancos} cliente={cliente} />
            </Paper>
         </Modal>
      </Fragment>
   )
}

