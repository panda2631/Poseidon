import tenant from '@/tenants';
import { useState, useEffect, Fragment } from 'react';
import {
  Grid,
  TableCell,
  Typography,
  LinearProgress
} from "@mui/material"
import { formateoFecha } from '@/utils/formateoFecha';
import { useGetOnlyOneData } from '@/hooks/api/home/useGetOnlyOneData';
import { getDocumentosDetail } from '@/api';

import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import { makeStyles } from '@/utils/makeStylesCompat';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import { ModalPistoleoV2Mobile } from '../../components/Pistoleo/ModalPistoleoV2Mobile';
import CarpetaDigitalModal from '../gestionOperaciones/CarpetaDigitalModal';


export const RowDespachosMobile = ({ despacho, setShowDetails, setDetails }) => {
  const { data, fetchData, isFetching, error } = useGetOnlyOneData(despacho)

  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)
  const [arrayDocumentos, setArrayDocumentos] = useState([])
  const [dataDespacho, setDataDespacho] = useState(undefined)


  const useStyles = makeStyles({
    root: {
      flexGrow: 1,
      borderRadius: 3,
      marginRight: 5,
      marginLeft: 5,
      marginBottom: 10,
    },
    bullet: {
      display: 'inline-block',
      margin: '0 2px',
      transform: 'scale(0.8)',
    },
    title: {
      fontSize: 14,
    },
    pos: {
      fontSize: 15,
      marginBottom: 12,
    },
  });

  const classes = useStyles();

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

  const [prioridad, setPrioridad] = useState([])

  useEffect(() => {
    if (despacho.urgencia === 'Con Tiempo') {
      setPrioridad(['#BABABA', 'Con Tiempo'])
    } else if (despacho.urgencia === 'Poco Tiempo') {
      setPrioridad(["#FFB700", "Poco Tiempo"])
    } else if (despacho.urgencia === 'Urgente' || despacho.anulado === true) {
      setPrioridad(["#FF4842", "Urgente"])
    } else if (despacho.urgencia === 'Llegado') {
      setPrioridad(["#E4810B", "Llegado"])
    } else if (despacho.urgencia === 'Retirado') {
      setPrioridad([tenant.palette.primary.main, "Retirado"])
    } else if (despacho.urgencia === 'Por Revision') {
      setPrioridad(["#2C2C2C", "Por RevisiÃ³n"])
    } else if (despacho.urgencia === 'Sin ETA') {
      setPrioridad(["#BABABA", "Sin ETA"])
    } else {
      setPrioridad(["#BABABA", "Sin ETA"])
    }

  }, [despacho.urgencia])

  async function consultarDespacho() {
    const res = await getDocumentosDetail(despacho.numero_despacho)
    if (res)
      setArrayDocumentos(res)
  }


  return (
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
        <Grid item xs={12} sm={6} >
          <Card className={classes.root} >
            <CardActionArea>
              <Grid sx={{ justifyContent: 'space-between', paddingLeft: 2, paddingRight: 3, paddingTop: 2, paddingBottom: 2 }} container>
                <Grid sx={{ alignSelf: 'center' }} item xs={5}>
                  <Typography ml={1} className={{ fontSize: '15px', fontWeight: 600 }} variant='h5' component='h2'>
                    {despacho.numero_despacho}
                  </Typography>
                </Grid>
                <Grid item>
                  <CarpetaDigitalModal
                    soloIcono
                    mobile
                    despacho={despacho}
                    setModalCarpetaCerrado={setModalCarpetaCerrado}
                    arrayDocumentos={despacho.documentos}
                    fetchData={() => fetchData()}
                  />
                </Grid>

                <Grid item >
                  <ModalPistoleoV2Mobile despacho={despacho} />
                </Grid>
              </Grid>
            </CardActionArea>
            <Divider style={{ marginRight: 20, marginLeft: 20 }} />
            <CardActionArea onClick={() => { setShowDetails(true); setDetails(despacho); }}>
              <CardContent>
                <Grid sx={{ justifyContent: 'space-around' }} container>
                  <Grid item xs={6}>
                    <Typography sx={{ fontWeight: 'bold' }} className={classes.title}>
                      Cliente
                    </Typography>
                    <Typography className={classes.pos} >
                      {despacho.nombreCliente}
                    </Typography>
                    <Typography sx={{ fontWeight: 'bold' }} className={classes.title}>
                      Nave / MFTO
                    </Typography>
                    <Typography className={classes.pos} >
                      {despacho.nave} / {despacho.manifiesto}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography sx={{ fontWeight: 'bold' }} className={classes.title}>
                      ETA
                    </Typography>
                    <Typography className={classes.pos} >
                      {despacho?.fecha_eta_final && formateoFecha(despacho.fecha_eta_final)}
                    </Typography>
                    <Chip style={{ backgroundColor: prioridad[0] }} variant="Outlined" label={prioridad[1]} />
                  </Grid>
                </Grid>
              </CardContent>
            </CardActionArea>
          </Card>
          {/* pagination */}
        </Grid>
      }
    </Fragment>
  )
}


