"use client";


import tenant from '@/tenants';
import { useState, useEffect, Fragment } from 'react';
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
  Collapse,
  IconButton
} from '@mui/material'
import { formateoFecha } from '@/utils/formateoFecha';
import { ActualizarDespacho } from './ActualizarDespacho';
import { useGetOnlyOneDataExpo } from '@/hooks/api/home/useGetOnlyOneDataExpo';
import { getDocumentosExpoDetail } from '@/api';
import CarpetaDigitalModalExpo from './CarpetaDigitalModalExpo';

import { Dus1ActionIcon } from './Dus1ActionIcon';
import { Dus2ActionIcon } from './Dus2ActionIcon';
import VisibilityIcon from '@mui/icons-material/Visibility';
import OpenDetail from '../despachos/OpenDetail';

export const RowDespachosExportacion = ({ despacho, onClickSelected, isSelected, modulo = undefined, info, fetch }) => {
  const { data, fetchData, isFetching, error } = useGetOnlyOneDataExpo(despacho)
  const isItemSelected = isSelected(despacho);

  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)
  const [arrayDocumentos, setArrayDocumentos] = useState([])
  const [dataDespacho, setDataDespacho] = useState(undefined)
  const [open, setOpen] = useState(false);


  useEffect(() => {
    if (despacho) {
      setDataDespacho(despacho)
    }

    if (despacho.documentos) {
      const documentosTodos = despacho.documentos
      setArrayDocumentos(documentosTodos)
    }
  }, [despacho])


  useEffect(() => {
    if (data && data.status === 200) {
      const despachoActualizado = data.despacho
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
    const res = await getDocumentosExpoDetail(despacho?.numero_despacho)
    if (res){
      setArrayDocumentos(res)
    }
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
            {/* {!modulo &&
              <TableCell padding='checkbox' sx={{ paddingY: '6px' }}>
                <Checkbox
                  checked={isItemSelected}
                  color="primary"
                  onClick={(event) => onClickSelected(event, despacho)}
                />
              </TableCell>
            } */}

            {/* despacho */}
            <TableCell sx={{ minWidth: '90px', paddingY: '6px' }} scope='row'>
              <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
                {dataDespacho?.numero_despacho}
              </Typography>
              <Typography sx={{ fontSize: { xs: "10px", lg: "11px", } }}>
                {dataDespacho?.Referencia}
              </Typography>
            </TableCell>

            {/* tipo operacion */}
            {!modulo &&
              <TableCell sx={{ minWidth: '120px', paddingY: '6px' }}>
                <Typography sx={{ fontSize: { xs: "11px", lg: "11px", } }}>
                  {dataDespacho?.Operacion}
                </Typography>
              </TableCell>
            }

            {/* cliente */}
            <TableCell sx={{ minWidth: '90px', paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.nombre_cliente ? dataDespacho.nombre_cliente : 'Sin Cliente'}
              </Typography>
            </TableCell>

            {/* aduana */}
            <TableCell sx={{ paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.nombre_aduana ? dataDespacho.nombre_aduana : 'Sin Aduana'}
              </Typography>
            </TableCell>

            {/* nave */}
            <TableCell sx={{ paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.nave ? dataDespacho.nave : 'Sin Nave'}
              </Typography>
            </TableCell>

             {/* Ejecutivo y Pedidor */}
            {/*
            <TableCell sx={{ paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.Ejecutivo ? `E: ${dataDespacho.Ejecutivo}` : 'Sin Ejecutivo'}
              </Typography>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.Pedidor ? `P: ${dataDespacho.Pedidor}` : 'Sin Pedidor'}
              </Typography>
            </TableCell> */}

            {/* NRO. DUS */}
            <TableCell sx={{ paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.num_acepta ? dataDespacho.num_acepta : ' Pendiente '}  
              </Typography>
            </TableCell>

            {/* Fecha recepcion */}
            <TableCell sx={{ paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {dataDespacho?.fecha_recepcion ? formateoFecha(dataDespacho.fecha_recepcion) : ' ??? '}  
              </Typography>
            </TableCell>

            {/* DUS 1 */}
            <TableCell>
            <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
            {dataDespacho?.dus_sigad_tipo1?.fecha  ? formateoFecha(dataDespacho?.dus_sigad_tipo1?.fecha) : ' Pendiente '}  
              </Typography>
            </TableCell>

            {/* DUS 2*/}
            <TableCell>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
              {dataDespacho?.dus_sigad_tipo2?.fecha  ? formateoFecha(dataDespacho?.dus_sigad_tipo2?.fecha)  : ' Pendiente '}  
              </Typography>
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
                {(dataDespacho && dataDespacho.usuario_responsable && dataDespacho.usuario_responsable.length > 0) ? dataDespacho.usuario_responsable.map((item, index) => 
                  <Typography key={`${item}-${index}`} sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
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

            {/* Doc DUS */}
            <TableCell align='center' sx={{ paddingY: '6px' }} >
              {/* DUS 1 */}
              <Dus1ActionIcon despacho={dataDespacho ?? despacho} fetchData={() => fetchData()} />
              {/* DUS 2 */}
              <Dus2ActionIcon despacho={dataDespacho ?? despacho} fetchData={() => fetchData()} />
            </TableCell>

            {/* acciones */}
            <TableCell align='center' sx={{ paddingY: '6px', minWidth: '100px' }}>
              <Grid container sx={{ display: 'flex', flexWrap: 'nowrap' }}>

                {/* Carpeta Digital */}
                <CarpetaDigitalModalExpo
                  despacho={dataDespacho ?? despacho}
                  soloIcono={true}
                  setModalCarpetaCerrado={setModalCarpetaCerrado}
                  arrayDocumentos={arrayDocumentos}
                  fetchData={() => fetchData()}
                />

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
                        </TableRow>
                      </TableHead >
                      <TableBody>
                        {info?.documentos_solicitados?.map((doc, i) =>
                          <TableRow key={doc._id}>
                            <TableCell>
                              {doc.titulo}
                            </TableCell>

                            <TableCell sx={{ borderLeft: "0px" }}>
                              <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleShowDocumento(doc.url)}>
                                <VisibilityIcon style={{ fontSize: '20px' }} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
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



