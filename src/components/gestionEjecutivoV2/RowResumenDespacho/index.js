"use client";

//React
import { useEffect, useState } from 'react';

//Material-ui
import { TableCell, TableRow, Typography, Grid, Checkbox, LinearProgress, IconButton } from '@mui/material';

import FolderIcon from '@mui/icons-material/Folder'; // o cualquier otro Ã­cono que prefieras

//ConexiÃ³n
import { useGetOnlyOneData } from '@/hooks/api/home/useGetOnlyOneData';
import { getDocumentosDetail } from '@/api';

//Componentes
import { DinActionIcon } from '@/components/ResumenDespachoV3/DinActionIcon';
import { TgrActionIcon } from '@/components/ResumenDespachoV3/TgrActionIcon';
import { TerminadoIcon } from '@/components/ActionIcon/TerminadoIcon';
import { CarpetaBlModal } from '@/components/gestionOperaciones/CarpetaBlModal';
import { EstadoUrgencia } from '@/components/ResumenDespachoV3/EstadoUrgencia';
import { ModalPistoleoV2 } from '@/components/Pistoleo/ModalPistoleoV2';
import { TooltipDespacho } from '@/components/ResumenDespachoV3/TooltipDespacho';
import { ActualizarDespacho } from '@/components/ResumenDespachoV3/ActualizarDespacho';
import CarpetaDigitalModal from '@/components/gestionOperaciones/CarpetaDigitalModal';

//Complementos
import { formateoFecha } from '@/utils/formateoFecha';
import { Fragment } from 'react';
import { EstadoRecepcion } from '@/components/ResumenDespachoV3/EstadoRecepcion';


const RowResumenDespacho = ({ despacho, indice, pestanaAbierta, setPestana, onClickSelected, isSelected, modulo, info }) => {
  const { data, fetchData, isFetching, error } = useGetOnlyOneData(despacho)

  const [open, setOpen] = useState(false);
  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)
  const [cantidadDocumentos, setCantidadDocumentos] = useState(0)
  const [arrayDocumentos, setArrayDocumentos] = useState([])
  const [dataDespacho, setDataDespacho] = useState(despacho)

  const isItemSelected = isSelected(despacho);


  useEffect(() => {
    if (despacho.documentos) {
      const documentosTodos = despacho.documentos
      const documentosExistentes = despacho.documentos.slice(0, 7).filter(el => el.url)
      setCantidadDocumentos(documentosExistentes.length)
      setArrayDocumentos(documentosTodos)
    }
  }, [despacho])


  useEffect(() => {
    if (data && data.status === 200) {
      const despachoActualizado = data.data[0]
      setDataDespacho(despachoActualizado)
    }
  }, [data])


  useEffect(() => {
        if (pestanaAbierta !== undefined && pestanaAbierta !== indice) {
      setOpen(false);
    }
    }, [pestanaAbierta]);


  useEffect(() => {
    if (modalCarpetaCerrado) {
      setModalCarpetaCerrado(false)
      consultarDespacho()
    }
  }, [modalCarpetaCerrado])


  // const handleChangeOpen = () => {
  //   if (open === false) {
        //     setPestana(indice);
  //   }
  //   else {
        //     setPestana(undefined);
  //   }
  //   setOpen(!open)
  // }


  async function consultarDespacho() {
    const res = await getDocumentosDetail(despacho.numero_despacho)
    if (res) {
      const documentosExistentes = res.slice(0, 7).filter(el => el.url)
      setCantidadDocumentos(documentosExistentes.length)
      setArrayDocumentos(res)
    }
  }


  return (
    <Fragment>
      {
        isFetching
          ?
          <TableCell sx={{ backgroundColor: '#ECF5FF', borderRadius: 3 }} colSpan={12} align='center' >
            <Typography mb={1}>
              Actualizando despacho
            </Typography>
            <LinearProgress />
          </TableCell>
          :
          <TableRow hover sx={{ borderBottom: "1px solid #f4f6f8" }} className="no-print">
            {/* checkbox */}
            <TableCell style={{ padding: '6px 0px 6px 24px' }} padding='checkbox' sx={{ paddingY: '6px' }}>
              <Checkbox
                checked={isItemSelected}
                color="primary"
                onClick={(event) => onClickSelected(event, dataDespacho)}
              />
            </TableCell>

            {/* despacho */}
            <TableCell sx={{ minWidth: '90px', paddingY: '6px' }} scope='row'>
              <Typography sx={{ fontSize: { xs: '11px', lg: '13px', fontWeight: 'bold' } }}>
                {dataDespacho.numero_despacho}
              </Typography>
              <Typography sx={{ fontSize: { xs: "10px", lg: "11px", } }}>
                {dataDespacho.referencia}
              </Typography>
            </TableCell>

            {/* tipo operacion */}
            <TableCell sx={{ minWidth: '120px', paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "11px", } }}>
                {dataDespacho.tipo_operacion}
              </Typography>
            </TableCell>

            {/* cliente */}
            <TableCell sx={{ minWidth: '90px', paddingY: '6px' }}>
              {
                dataDespacho.nombreCliente
                  ?
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    {dataDespacho.nombreCliente}
                  </Typography>
                  :
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    Sin Cliente
                  </Typography>
              }
            </TableCell>

            {/* Pedidor */}
            <TableCell sx={{ paddingY: '6px' }}>
              {
                dataDespacho.pedidorNombre
                  ?
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    {dataDespacho.pedidorNombre}
                  </Typography>
                  :
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    Sin Pedidor
                  </Typography>
              }
            </TableCell>

            {/* aduana */}
            <TableCell sx={{ paddingY: '6px' }}>
              {
                dataDespacho.AduanaNombre
                  ?
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    {dataDespacho.AduanaNombre}
                  </Typography>
                  :
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    Sin Aduana
                  </Typography>
              }
            </TableCell>

            {/* Fecha recepcion */}
            <TableCell sx={{ paddingY: '6px' }}>
              <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                {modulo ?
                  info?.fecha_solicitud && formateoFecha(info?.fecha_solicitud)
                  :
                  dataDespacho?.fecha_recepcion && formateoFecha(dataDespacho.fecha_recepcion)
                }
              </Typography>
            </TableCell>

            {/* ETA */}
            <TableCell>
              <TooltipDespacho despacho={dataDespacho} />
            </TableCell>

            {/* Enviado a */}
            {/* {modulo &&
              <TableCell sx={{ paddingY: '6px' }}>
                {(dataDespacho && dataDespacho.usuario_responsable && dataDespacho.usuario_responsable.length > 0) ? dataDespacho.usuario_responsable.map((item) => 
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    {item}
                  </Typography>
                )
                  :
                  <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
                    {'Sin Nombre'}
                  </Typography>
                }
              </TableCell>
            } */}

            {/* estado */}
            <TableCell align='center' sx={{ paddingY: '6px' }}>
              {modulo ?
                <EstadoRecepcion despacho={info} modulo={modulo} />
                :
                <EstadoUrgencia despacho={dataDespacho} />
              }
            </TableCell>

            <TableCell align='center' sx={{ paddingY: '6px' }} >
              {cantidadDocumentos}/7
            </TableCell>


            {/* acciones */}
            <TableCell align='center' sx={{ paddingY: '6px', minWidth: '260px' }}>
              <Grid container sx={{ display: 'flex', flexWrap: 'nowrap' }}>

                {/* BL */}
                <CarpetaBlModal despacho={dataDespacho} fetchData={undefined} soloIcono={true} />

                {/* DIN */}
                <DinActionIcon despacho={dataDespacho} fetchData={fetchData} />

                {/* TGR */}
                <TgrActionIcon despacho={dataDespacho} fetchData={fetchData} />

                {/* Terminado */}
                <TerminadoIcon despacho={dataDespacho} />

                {/* Carpeta Digital*/}
                <CarpetaDigitalModal
                  despacho={dataDespacho}
                  soloIcono={true}
                  setModalCarpetaCerrado={setModalCarpetaCerrado}
                  perfil={'ejecutivo'}
                  arrayDocumentos={arrayDocumentos}
                  cantidadDocumentos={cantidadDocumentos}
                  fetchData={() => fetchData()}
                />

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
                <ModalPistoleoV2 despacho={dataDespacho} />

                <ActualizarDespacho despacho={dataDespacho} fetchData={fetchData} />

                {/* <span onClick={handleChangeOpen}>
              <OpenDetail />
            </span> */}


                {/* <LightTooltip title="Modificar Despacho" placement="top">
              <IconButton size='small' component={Link} to={`/modificar-despacho-ejecutivo/${despacho.numero_despacho}`} aria-label='menu'>
                <MoreVertIcon />
              </IconButton>
            </LightTooltip> */}
              </Grid>
            </TableCell>
          </TableRow>
      }
    </Fragment>
  )
}

export default RowResumenDespacho;


