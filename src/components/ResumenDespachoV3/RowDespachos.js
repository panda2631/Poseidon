import { useState, useEffect, Fragment } from 'react';
import tenant from '@/tenants';
import {
  Checkbox,
  Grid,
  TableCell,
  TableRow,
  Typography,
  LinearProgress,
  Table,
  TableHead,
  TableBody,
  Box,
  Chip,
  Collapse,
  IconButton,
  Button
} from "@mui/material"
import { TooltipDespacho } from './TooltipDespacho';
import { formateoFecha } from '@/utils/formateoFecha';
import { formatearFechaHoraMinuto } from '@/components/GenericActions/index';
import { ActualizarDespacho } from './ActualizarDespacho';
import { useGetOnlyOneData } from '@/hooks/api/home/useGetOnlyOneData';
import { getDocumentosDetail } from '@/api';
import CarpetaDigitalModal from '../gestionOperaciones/CarpetaDigitalModal';

import { DinActionIcon } from './DinActionIcon';
import { TgrActionIcon } from './TgrActionIcon';
import { EstadoUrgencia } from './EstadoUrgencia';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LightTooltipComponent from '../Tooltip/LightTooltip';
import { CarpetaBlModal } from '../gestionOperaciones/CarpetaBlModal';
import { TerminadoIcon } from '../ActionIcon/TerminadoIcon';
import { ModalPistoleoV2 } from '../Pistoleo/ModalPistoleoV2';
import { EstadoRecepcion } from './EstadoRecepcion';
import OpenDetail from '../despachos/OpenDetail';
import { CloudDownload } from '@mui/icons-material';
import { Button as LoadingButton } from '@mui/material';
import clienteAxiosCloud from '@/config/axiosCloud';
import { timedSwal } from '@/helpers/swalHelpers';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat';
import NumbersIcon from '@mui/icons-material/Numbers';
import FolderIcon from '@mui/icons-material/Folder'; // o cualquier otro Ã­cono que prefieras

export const RowDespachos = ({ despacho, onClickSelected, isSelected, modulo = undefined, info, fetch }) => {
  const { data, fetchData, isFetching, error } = useGetOnlyOneData(despacho);
  const isItemSelected = isSelected(despacho);

  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)
  const [arrayDocumentos, setArrayDocumentos] = useState([])
  const [dataDespacho, setDataDespacho] = useState(undefined)
  const [open, setOpen] = useState(false);
  const [loadingZip, setLoadingZip] = useState(false)


  useEffect(() => {
    if (despacho) {
      setDataDespacho(despacho)
    }

    if (despacho.documentos) {
      const documentosTodos = despacho.documentos
      setArrayDocumentos(documentosTodos)
    }
  }, [despacho, arrayDocumentos])


  useEffect(() => {
    if (data && data.status === 200) {
      const despachoActualizado = data.data[0]
      setDataDespacho(despachoActualizado)
    }
  }, [data])


  useEffect(() => {
    if (modalCarpetaCerrado) {
      setModalCarpetaCerrado(false)
      consultarDespacho()
    }
  }, [modalCarpetaCerrado])


  async function consultarDespacho() {
    const res = await getDocumentosDetail(despacho.numero_despacho)
    if (res)
      setArrayDocumentos(res)
  }

  const handleOpen = () => {
    setOpen(!open);
  }


  const handleShowDocumento = (url) => {
    if (url) {
      let name_url = url.split('/o/').pop().split('?').shift();
      let vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`
      window.open(vizualizar_url, '_blank').focus();
    }
  }

  const handleDownloadZip = async (id) => {
    try {
      setLoadingZip(true)
      if (id) {
        const response = await clienteAxiosCloud.post('/solicitud_recepcion_zip', { id_solicitud: id })
        if (response.status === 200)
          window.open(`data:application/zip;base64,${response.data}`, '_blank', 'noreferrer');

      }
    } catch (e) {
      console.log("ðŸš€ -> handleDownloadZip -> e:", e)
      timedSwal("error", "OcurrÃ­o un error", "OcurrÃ­o un error al generar el zip, por favor reintenta.")
    } finally {
      setLoadingZip(false)
    }
  }


  return (
    <>
      <Fragment>
        {isFetching
          ?
          <TableCell sx={{ backgroundColor: '#ECF5FF', borderRadius: 3 }} colSpan={12} align='center' >
            <Typography mb={1}>
              Actualizando despacho
            </Typography>
            <LinearProgress />
          </TableCell>
          :
          <>
            <TableRow hover sx={{ borderBottom: "1px solid #f4f6f8" }} className="no-print">
              {/* checkbox */}
              {!modulo &&
                <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
                  <Checkbox
                    checked={isItemSelected}
                    color="primary"
                    onClick={(event) => onClickSelected(event, despacho)}
                  />
                </TableCell>
              }

              {/* despacho */}
              <TableCell sx={{ minWidth: '90px', paddingY: '6px' }} scope='row'>
                <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
                  {dataDespacho?.numero_despacho}
                </Typography>
                <Typography sx={{ fontSize: { xs: "10px", lg: "11px", } }}>
                  {dataDespacho?.referencia}
                </Typography>
              </TableCell>

              {/* tipo operacion */}
              {!modulo &&
                <TableCell sx={{ minWidth: '120px', paddingY: '6px' }}>
                  <Typography sx={{ fontSize: { xs: "11px", lg: "11px", } }}>
                    {dataDespacho?.tipo_operacion}
                  </Typography>
                </TableCell>
              }

              {/* cliente */}
              <TableCell sx={{ minWidth: '90px', paddingY: '6px' }}>
                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                  {dataDespacho?.nombreCliente ? dataDespacho.nombreCliente : 'Sin Cliente'}
                </Typography>
              </TableCell>

              {/* aduana */}
              <TableCell sx={{ paddingY: '6px' }}>
                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                  {dataDespacho?.AduanaNombre ? dataDespacho.AduanaNombre : 'Sin Aduana'}
                </Typography>
              </TableCell>

              {/* nave y manifiesto */}
              <TableCell sx={{ paddingY: '6px' }}>
                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                  <Chip
                    sx={{
                      fontSize: '12px',
                      fontWeight: '600'
                    }}
                    label={(dataDespacho?.nave ? dataDespacho.nave : 'Sin Nave') + ' - ' + (dataDespacho?.manifiesto ? dataDespacho.manifiesto : 'Sin MFTO')}
                    color='default'
                    icon={<DirectionsBoatIcon />}
                    variant="outlined"
                  />
                  {(dataDespacho?.nave !== dataDespacho?.nombre_nave && dataDespacho?.nave.length > 1 && dataDespacho?.nombre_nave?.length > 1) ?
                    <LightTooltipComponent
                      title={'Nave en SIGAD diferente con Nave Aduana'}
                      placement={'top'}
                      children={
                        <Chip
                          sx={{
                            fontSize: '12px',
                            fontWeight: '600'
                          }}
                          label={'Sugerida ' + dataDespacho?.nombre_nave}
                          color='error'
                          icon={<ContactSupportIcon />}
                          variant="outlined"
                        />
                      } />
                    :
                    <></>
                  }
                </Typography>
              </TableCell>

              {/* Ejecutivo y Pedidor */}
              <TableCell sx={{ paddingY: '6px' }}>
                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                  {dataDespacho?.ejecutivoNombre ? `E: ${dataDespacho.ejecutivoNombre}` : 'Sin Ejecutivo'}
                </Typography>
                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                  {dataDespacho?.pedidorNombre ? `P: ${dataDespacho.pedidorNombre}` : 'Sin Pedidor'}
                </Typography>
              </TableCell>

              {/* Fecha Solicitud */}
              <TableCell sx={{ paddingY: '6px' }}>
                <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                  {modulo ?
                    info?.fecha_solicitud && formatearFechaHoraMinuto(info?.fecha_solicitud)
                    :
                    dataDespacho?.fecha_solicitud && formatearFechaHoraMinuto(dataDespacho.fecha_solicitud)
                  }
                </Typography>
              </TableCell>

              {/* ETA */}
              <TableCell>
                <TooltipDespacho despacho={dataDespacho ?? despacho} />
              </TableCell>

              {/* Solicitado por */}
              {modulo &&
                <TableCell sx={{ paddingY: '6px' }}>
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    {dataDespacho?.usuario_creacion ? dataDespacho.usuario_creacion : 'Sin Nombre'}
                  </Typography>
                </TableCell>
              }

              {/* Enviado a */}
              {modulo &&
                <TableCell sx={{ paddingY: '6px' }}>
                  {(dataDespacho && dataDespacho.usuario_responsable && dataDespacho.usuario_responsable.length > 0) ? dataDespacho.usuario_responsable.map((item) =>
                    <Typography key={item} sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                      {item}
                    </Typography>
                  )
                    :
                    <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                      {'Sin Nombre'}
                    </Typography>
                  }

                </TableCell>
              }

              {/* estado */}
              <TableCell align='center' sx={{ paddingY: '6px' }} >
                {modulo ?
                  <EstadoRecepcion despacho={dataDespacho ?? info} modulo={modulo} fetchData={fetch} />
                  :
                  <EstadoUrgencia despacho={dataDespacho ?? despacho} />
                }
              </TableCell>

              {/* acciones */}
              <TableCell align='center' sx={{ paddingY: '6px', minWidth: '210px' }}>
                <Grid container sx={{ display: 'flex', flexWrap: 'nowrap' }}>
                  {/* BL */}
                  <CarpetaBlModal despacho={dataDespacho ?? despacho} fetchData={() => fetchData()} soloIcono={true} />

                  {/* DIN */}
                  <DinActionIcon despacho={dataDespacho ?? despacho} fetchData={() => fetchData()} />

                  {/* TGR */}
                  <TgrActionIcon despacho={dataDespacho ?? despacho} fetchData={() => fetchData()} />

                  {/* Terminado */}
                  <TerminadoIcon despacho={dataDespacho ?? despacho} />

                  {/* Carpeta Digital */}
                  <CarpetaDigitalModal
                    despacho={dataDespacho ?? despacho}
                    soloIcono={true}
                    setModalCarpetaCerrado={setModalCarpetaCerrado}
                    arrayDocumentos={arrayDocumentos}
                    fetchData={() => fetchData()}
                  />

                  {/* Carpeta Digital */}
                  {/* <IconButton
                    color="primary"
                    onClick={() => {
                      localStorage.setItem("numeroDespacho", dataDespacho.numero_despacho);

                      const numero = dataDespacho.numero_despacho;
                      const url = `/gestion-documentos/gestion?numeroDespacho=${encodeURIComponent(numero)}`;
                      window.open(url, '_blank');
                    }}
                    title="Ir a Carpeta Digital"
                  >
                    <FolderIcon />
                  </IconButton> */}


                  {/* Pistoleo */}
                  <ModalPistoleoV2 despacho={dataDespacho ?? despacho} />

                  {/* Actualizar */}
                  <ActualizarDespacho despacho={dataDespacho ?? despacho} fetchData={fetchData} modulo={modulo} />
                  {modulo &&
                    <Grid onClick={handleOpen} sx={{ marginLeft: 'auto' }}>
                      <OpenDetail />
                    </Grid>
                  }
                </Grid>
              </TableCell>
            </TableRow>
            {modulo &&
              <TableRow>
                <TableCell style={{ padding: 0 }} colSpan={12}>
                  <Collapse in={open} timeout="auto" unmountOnExit>
                    <Box margin={1}>
                      <Table aria-label="Contenedores">
                        {/* <TableHeader headers={contenedores_operaciones} /> */}
                        <TableHead>
                          <TableRow>
                            <TableCell>
                              Documentos solicitados
                            </TableCell>
                            <TableCell>
                              Ver
                            </TableCell>
                            <TableCell align="right">
                              <LoadingButton
                                sx={{ marginRight: 1 }}
                                variant="outlined"
                                endIcon={<CloudDownload />}
                                onClick={() => handleDownloadZip(info._id)}
                                disabled={loadingZip}
                              >
                                Descargar
                              </LoadingButton>
                            </TableCell>
                          </TableRow>
                        </TableHead >
                        <TableBody>
                          {info?.documentos_solicitados[0]?.documentos?.map((doc, i) =>
                            <DocumentosSolicitados key={doc._id} doc={doc} handleShowDocumento={handleShowDocumento} />
                          )}
                        </TableBody>
                      </Table>
                      <Box borderBottom={2} borderColor="#BFC9CA" sx={{ mt: 2 }} />

                    </Box>
                  </Collapse>
                </TableCell>
              </TableRow>
            }
          </>
        }
      </Fragment>
    </>
  )
}

const DocumentosSolicitados = ({ doc, handleShowDocumento }) => {
  const [open, setOpen] = useState(false)

  const handleOpen = () => {
    setOpen(!open);
  }

  return (
    <Fragment>
      <TableRow key={doc._id}>
        <TableCell>
          {doc.titulo}
        </TableCell>

        <TableCell>
          {`${doc.documentos.length} archivos`}
        </TableCell>

        <TableCell align="right" sx={{ borderLeft: "0px" }}>
          <Grid onClick={handleOpen} sx={{ marginLeft: 'auto' }}>
            <OpenDetail />
          </Grid>
        </TableCell>
      </TableRow>
      {open &&
        doc?.documentos?.map((doc, i) =>
          <DetalleDocumentosSolicitados key={doc._id} doc={doc} handleShowDocumento={handleShowDocumento} />
        )
      }
    </Fragment>
  )
}

const DetalleDocumentosSolicitados = ({ doc, handleShowDocumento }) => {
  return (
    <TableRow key={doc._id}>
      <TableCell>
        <Typography sx={{ fontSize: { xs: "11px", lg: "12px", }, paddingLeft: 4 }}>
          {doc.nombre}
        </Typography>
      </TableCell>

      <TableCell sx={{ borderLeft: "0px" }}>
        <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleShowDocumento(doc.url)}>
          <VisibilityIcon style={{ fontSize: '20px' }} />
        </IconButton>
      </TableCell>
      <TableCell>
      </TableCell>
    </TableRow>
  )
}



