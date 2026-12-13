import {
  Box,
  Grid,
  IconButton,
  Modal,
  Typography,
  CircularProgress,
  TableRow,
  TableBody,
  TableCell,
  TableContainer,
  Table,
  TableHead,
  TextField,
  Button
} from "@mui/material"
import { useState } from 'react';
import { LightTooltip } from '@/components/Tooltip/LightTooltip';
import { timedSwal } from '@/helpers/swalHelpers';
import clienteAxios from '@/config/axios';
import useGetDataPistoleo from '@/hooks/api/home/useGetDataPistoleo';

import SpeakerNotesOffIcon from '@mui/icons-material/SpeakerNotesOff';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import MessageIcon from '@mui/icons-material/Message';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '80%',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: '24px',
  borderRadius: '12px'
};


export const ModalPistoleoV2 = ({ despacho, disableClick = false }) => {
  const usuarioLoggeado = JSON.parse(localStorage.getItem('UserLogged'));
  const perfilUsuario = usuarioLoggeado.perfil.nombre

  const [show, setShow] = useState(false);
  const { dataPistoleo, dataNotas, fetchDataPistoleo, isFetching } = useGetDataPistoleo(despacho)
  const [apunte, setApunte] = useState(undefined);//Guarda el nuevo comentario ingresado

  const handleShowPistoleo = () => {
    setShow(true)
    fetchDataPistoleo()
  }


  const handleAddApunte = async () => {
    if (apunte && apunte.length > 0) {
      const id = usuarioLoggeado ? usuarioLoggeado._id : undefined;

      const nuevoApunte = {
        emisor: id,
        tipo: perfilUsuario,
        nota: apunte,
        numero_despacho: despacho.numero_despacho
      };

      const response = await clienteAxios.post('notas', nuevoApunte);
      if (response.status === 200) {
        fetchDataPistoleo()
        setApunte(undefined)
      } else
        timedSwal("error", "Error al enviar", "Ocurrio un error al intentar enviar el comentario, por favor reintente.");
    }
    else
      timedSwal("error", "OcurrÃ­o un error", "No puedes agregar un apunte vacÃ­o.");
  }

  const handleChangeApunte = ({ target: { value } }) => {
    setApunte(value);
  }

  async function deleteNota(idNota) {
    const objBorrar = { _id: idNota }
    const response = await clienteAxios.post('/notas/delete', objBorrar)
    if (response.status === 200)
      fetchDataPistoleo()
    else
      timedSwal('error', 'Error al eliminar', 'No pudimos eliminar la nota seleccionada. Intentelo mÃ¡s tarde.')
  }


  const handleChangeClosed = () => {
    setShow(false)
    setApunte(undefined);
  }

  if (!despacho) return null;


  return (
    <>

      <LightTooltip title='Notas y Seguimiento' placement='top'>
        <IconButton size="small" onClick={disableClick ? null : handleShowPistoleo}>
          <MessageIcon sx={{ color: (despacho?.notas?.length > 0) ? 'rgb(16, 176, 95)' : 'default' }} />
        </IconButton>
      </LightTooltip>

      <Modal open={show} onClose={() => setShow(false)}>
        <Box sx={style}>
          {isFetching ?
            (
              <Grid item xs={12} align="center" my={3}>
                <CircularProgress size={70} />
                <Typography sx={{ pt: 3 }}>
                  Cargando
                </Typography>
              </Grid>
            )
            :
            (
              <>
                <Grid container sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color='primary' sx={{ fontSize: '1.2rem' }}>InformaciÃ³n Despacho</Typography>
                  <IconButton onClick={handleChangeClosed}>
                    <CloseIcon />
                  </IconButton>
                </Grid>

                <Grid container gap={3} mb={2} sx={{ display: 'flex', flexWrap: 'nowrap' }}>
                  <Grid item xs={6}>

                    <Table size="small" >
                      <TableBody>
                        <TableRow>
                          <TableCell>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              Numero despacho
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.numero_despacho}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              Referencia
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Referencia ? dataPistoleo?.Referencia : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              OperaciÃ³n
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Operacion ? dataPistoleo?.Operacion : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell sx={{ minWidth: '190px' }}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              Conocimiento Embarque
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Conocimiento ? dataPistoleo?.Conocimiento : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              Observaciones
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Bultos} / {dataPistoleo?.Observaciones}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              Mercaderia
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Mercaderia ? dataPistoleo?.Mercaderia : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>

                  </Grid>

                  <Grid item xs={6}>
                    <Table size="small" >
                      <TableBody>
                        <TableRow>
                          <TableCell width={180}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              RecepciÃ³n Pedidor
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Recepcion_Pedidor ? dataPistoleo?.Recepcion_Pedidor : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell width={180}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              RecepciÃ³n Revisor
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Recepcion_Revisor ? dataPistoleo?.Recepcion_Revisor : 'No disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell width={180}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              RecepciÃ³n Verifica
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Recepcion_Verifica ? dataPistoleo?.Recepcion_Verifica : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell width={180}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              ImpresiÃ³n Etiqueta
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Impresion_Etiqueta ? dataPistoleo?.Impresion_Etiqueta : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell width={180}>
                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                              Fecha AceptaciÃ³n
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: '11px' }}>
                              {dataPistoleo?.Fecha_Aceptacion ? dataPistoleo?.Fecha_Aceptacion : 'No Disponible'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>

                  </Grid>
                </Grid>


                <Grid container gap={3} sx={{ display: 'flex', flexWrap: 'nowrap' }}>

                  {/* Pistoleo */}
                  <Grid item xs={6}>
                    <Typography mb={2} sx={{ fontSize: '1.1rem' }} color='primary'>Seguimiento</Typography>

                    <TableContainer sx={{ maxHeight: 300 }} >
                      <Table size="small" aria-label="a dense table">
                        <TableHead>
                          <TableRow>
                            <TableCell>
                              Usuario
                            </TableCell>
                            <TableCell>
                              Detalle
                            </TableCell>
                            <TableCell sx={{ minWidth: '140px' }}>
                              Fecha
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {
                            dataPistoleo?.historial?.map((element, i) => (
                              <TableRow
                                key={i}
                                hover
                                sx={{ borderBottom: "1px solid #EFEFEF" }}
                              >
                                <TableCell sx={{ maxWidth: '100px' }} component='th' scope='row'>
                                  <Typography sx={{ fontWeight: 'bold', fontSize: '12px' }}>
                                    {element?.Usuario?.toUpperCase()}
                                  </Typography>
                                </TableCell>
                                <TableCell sx={{ maxWidth: '200px' }}>
                                  {element?.Proceso.trim() === 'PRESENTADO' ?
                                    <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                                      {element.Proceso}
                                    </Typography>
                                    :
                                    <Typography sx={{ fontSize: '11px' }}>
                                      {element.Proceso}
                                    </Typography>
                                  }
                                </TableCell>
                                <TableCell sx={{ minWidth: '140px' }}>
                                  <Typography sx={{ fontSize: '11px' }}>
                                    {element.Fecha}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))
                          }
                        </TableBody>
                      </Table>
                    </TableContainer>

                  </Grid>

                  {/* Notas */}
                  <Grid item xs={6}>

                    <Typography mb={2} sx={{ fontSize: '1.1rem' }} color='primary'>Notas</Typography>

                    <TableContainer sx={{ maxHeight: 300 }}>

                      <Table size="small" aria-label="a dense table">
                        <TableHead>
                          <TableRow>
                            <TableCell align="center">
                              Tipo
                            </TableCell>
                            <TableCell>
                              Usuario
                            </TableCell>
                            <TableCell>
                              Mensaje
                            </TableCell>
                            <TableCell sx={{ minWidth: '140px' }}>
                              Fecha
                            </TableCell>
                            {/* Celda vacia */}
                            {perfilUsuario === 'Controller' &&
                              < TableCell />
                            }
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dataNotas && dataNotas?.length === 0 ?
                            (
                              <TableCell colSpan={4}>
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', mt: 4 }}>
                                  <SpeakerNotesOffIcon />
                                  <Typography align="center">
                                    Sin Notas
                                  </Typography>
                                </Box>
                              </TableCell>
                            )
                            :
                            <>
                              {
                                dataNotas?.map((element, i) => (
                                  <TableRow
                                    key={i}
                                    hover
                                    sx={{ borderBottom: "1px solid #EFEFEF" }}
                                  >
                                    <TableCell sx={{ maxWidth: '30px' }}>

                                      <Box sx={{ borderRadius: '20px', display: 'flex', justifyContent: 'center' }}>
                                        <PersonIcon />
                                      </Box>

                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', maxWidth: '100px' }} component='th' scope='row'>
                                      <Typography sx={{ fontWeight: 'bold', fontSize: '12px' }}>
                                        {element?.usuario_emisor?.nombres?.toUpperCase()} {element?.usuario_emisor?.apellidos?.toUpperCase()}
                                      </Typography>
                                      <Typography sx={{ fontSize: '12px' }}>
                                        {element?.tipo?.toUpperCase()}
                                      </Typography>
                                    </TableCell>
                                    <TableCell sx={{ maxWidth: '180px' }}>
                                      <Typography sx={{ fontSize: '11px' }}>
                                        {element.nota}
                                      </Typography>
                                    </TableCell>
                                    <TableCell sx={{ minWidth: '140px' }}>
                                      <Typography sx={{ fontSize: '11px' }}>
                                        {formatearFechaRestarHora(element.fecha, 4)}
                                      </Typography>
                                    </TableCell>
                                    {perfilUsuario === 'Controller' &&
                                      <TableCell>
                                        <IconButton
                                          color="error"
                                          children={<DeleteRoundedIcon color="error" fontSize="small" />}
                                          onClick={() => deleteNota(element._id)}
                                        />
                                      </TableCell>
                                    }
                                  </TableRow>
                                ))
                              }
                            </>
                          }
                        </TableBody>
                      </Table>
                    </TableContainer>


                    <Grid container mt={2} spacing={2} >

                      <Grid item xs={10}>

                        <TextField
                          size='small'
                          placeholder='Agregar nota'
                          value={apunte}
                          onChange={handleChangeApunte}
                          sx={{ width: '100%', backgroundColor: '#E6E9EC', fontSize: '11px' }}
                        />

                      </Grid>
                      <Grid item xs={2} display='flex'>
                        <Button
                          fullWidth
                          variant="contained"
                          onClick={handleAddApunte}
                        >
                          Grabar
                        </Button>
                      </Grid>
                    </Grid>

                  </Grid>


                </Grid>
              </>
            )
          }
        </Box>
      </Modal>
    </>
  )
}


