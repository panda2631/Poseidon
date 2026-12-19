import { useState } from 'react';
import { Modal, Box, Grid, Typography, TextField, IconButton, Button } from '@mui/material'

import CloseRounded from '@mui/icons-material/CloseRounded';

const styleBox = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 500,
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: '8px',
  p: 4,
  pt: 2
};


const ModalAgregarPago = ({ abrirModal, setAbrirModalAgregarPago, pagos, setPagos, setDespachoEspecial }) => {
  const [cantidadPagos, setCantidadPagos] = useState(undefined)
  const [esDespachoEspecial, setEsDespachoEspecial] = useState(undefined)

  function handleAddPago() {
    const arrayCantidadPagos = []
    const nuevoPago = {
      numero_despacho: undefined,
      nombreCliente: undefined,
      tipo_solicitud: undefined,
      cod_factura: undefined,
      num_factura: undefined,
      fecha_factura: undefined,
      monto: undefined,
      documento: undefined,
      estado: 'Pendiente',
      habilitado: true,
      key: pagos.length + 1
    }

    if (pagos.length > 0)
      arrayCantidadPagos.push(pagos)

    for (let index = 0; index < cantidadPagos; index++) {
      arrayCantidadPagos.push(nuevoPago)
    }

    setPagos(arrayCantidadPagos)
    setAbrirModalAgregarPago(false)
  }


  function handlerEnter(event, value) {
    if (event.key.toLowerCase() === 'enter') {
      const el = document.getElementById(value)
      el.focus()
    }
  }

  function handleChange(value) {
    if (value && (value.toUpperCase() === 'N' || value.toUpperCase() === 'S')) {
      setEsDespachoEspecial(value.toUpperCase())

      if (value.toUpperCase() === 'S')
        setDespachoEspecial(true)

      if (value.toUpperCase() === 'N')
        setDespachoEspecial(false)
    } else {
      setEsDespachoEspecial(undefined)
    }
  }


  return (
    <Modal open={abrirModal}>
      <Box sx={styleBox}>
        <Grid container>
          <Grid item xs={12} align='right'>
            <IconButton onClick={() => setAbrirModalAgregarPago(false)} >
              <CloseRounded />
            </IconButton>
          </Grid>
          <Grid item xs={12}>
            <Typography variant='h6' color={'primary'} sx={{ fontWeight: 'bold' }}>
              Agregar pagos a la lista
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography sx={{ mb: 1 }}>
              Para continuar debe agregar al menos 1 pago a la lista. ¿Cuántos desea agregar?
            </Typography>
            <TextField
              autoFocus
              fullWidth
              type="text"
              size="small"
              id='cantidadPagos'
              label='Cantidad'
              placeholder="0"
              value={cantidadPagos}
              onChange={e => setCantidadPagos(e.target.value)}
              onKeyDown={e => handlerEnter(e, 'despacho-especial')}
              inputProps={{ maxLength: 2 }}
            />
          </Grid>
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant='h6' color={'primary'} sx={{ fontWeight: 'bold' }}>
              Despacho especial
            </Typography>
          </Grid>

          <Grid item xs={12} >
            <Typography sx={{ mb: 1 }}>
              Activar la opción de despacho especial le permite seleccionar un cliente sin tener el número de despacho.
              (Ingrese 'S' para Si y 'N' para No).
            </Typography>
            <TextField
              fullWidth
              type="text"
              id='despacho-especial'
              size="small"
              placeholder="N"
              label='Activar'
              inputProps={{ maxLength: 1 }}
              value={esDespachoEspecial}
              onKeyDown={e => handlerEnter(e, 'btn-agregar-pagos')}
              onChange={(e) => handleChange(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sx={{ mt: 1 }}>
            <Button
              id='btn-agregar-pagos'
              variant='contained'
              color='success'
              sx={{ height: '30px', color: '#FFF', textTransform: 'none', mt: 2 }}
              onClick={handleAddPago}
              disabled={(!cantidadPagos || !esDespachoEspecial) && true}
            >
              Agregar
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  )
}

export default ModalAgregarPago
