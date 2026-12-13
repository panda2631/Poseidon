import tenant from '@/tenants';
import { useState, useEffect } from 'react';
import { Typography, Grid } from '@mui/material';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { makeStyles } from '@/utils/makeStylesCompat';
import Chip from '@mui/material/Chip';

import { EstadoUrgencia } from '../../components/ResumenDespachoV3/EstadoUrgencia';

import { ActualizarDespacho } from '../../components/ResumenDespachoV3/ActualizarDespacho';
import { DinActionIcon } from '../../components/ResumenDespachoV3/DinActionIcon';
import { TgrActionIcon } from '../../components/ResumenDespachoV3/TgrActionIcon';
import { CarpetaBlModal } from '@/components/gestionOperaciones/CarpetaBlModal';
import { ModalPistoleoV2 } from '@/components/Pistoleo/ModalPistoleoV2';
import { TerminadoIcon } from '@/components/ActionIcon/TerminadoIcon';
import CarpetaDigitalModal from '@/components/gestionOperaciones/CarpetaDigitalModal';
import { formateoFecha } from '@/utils/formateoFecha';
import { useRouter } from 'next/navigation';
import FolderIcon from '@mui/icons-material/Folder';
import IconButton from '@mui/material/IconButton';
// Dentro de tu componente:
export const DrawerDetalle = ({ details, showDetails, setModalCarpetaCerrado, toggleDrawer, fetchData }) => {

  const useStyles = makeStyles({
    root: {
      flexGrow: 1,
      marginRight: 3,
      marginLeft: 3,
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
  const router = useRouter();

  const classes = useStyles();

  const [prioridad, setPrioridad] = useState([])

  useEffect(() => {
    if (details?.urgencia === 'Con Tiempo') {
      setPrioridad(['#BABABA', 'Con Tiempo'])
    } else if (details?.urgencia === 'Poco Tiempo') {
      setPrioridad(["#FFB700", "Poco Tiempo"])
    } else if (details?.urgencia === 'Urgente' || details?.anulado === true) {
      setPrioridad(["#FF4842", "Urgente"])
    } else if (details?.urgencia === 'Llegado') {
      setPrioridad(["#E4810B", "Llegado"])
    } else if (details?.urgencia === 'Retirado') {
      setPrioridad([tenant.palette.primary.main, "Retirado"])
    } else if (details?.urgencia === 'Por Revision') {
      setPrioridad(["#2C2C2C", "Por RevisiÃ³n"])
    } else if (details?.urgencia === 'Sin ETA') {
      setPrioridad(["#BABABA", "Sin ETA"])
    } else {
      setPrioridad(["#BABABA", "Sin ETA"])
    }

  }, [details?.urgencia])

  return (
    <>
      <SwipeableDrawer
        anchor={'bottom'}
        open={showDetails}
        onClose={toggleDrawer(false)}
        onOpen={toggleDrawer(true)}
      >
        {(details != null) &&
          <Grid container sx={{ padding: 5 }}>
            <Grid item sx={{ paddingBottom: 5 }}>
              {/* BL */}
              <CarpetaBlModal despacho={details} soloIcono={true} disableClick />

              {/* DIN */}
              <DinActionIcon despacho={details} disableClick />

              {/* TGR */}
              <TgrActionIcon despacho={details} disableClick />

              {/* Terminado */}
              <TerminadoIcon despacho={details} />

              {/* Carpeta Digital 
              <CarpetaDigitalModal
                despacho={details}
                soloIcono={true}
                setModalCarpetaCerrado={setModalCarpetaCerrado}
                arrayDocumentos={details.documentos}
                disableClick
              />
*/}
              {/* Carpeta Digital */}
              <IconButton
                color="primary"
                onClick={() => router.push(`/carpeta-digital/${details.numero_despacho}`)}
                title="Ir a Carpeta Digital"
              >
                <FolderIcon />
              </IconButton>


              {/* Pistoleo */}
              <ModalPistoleoV2 despacho={details} disableClick />

              {/* Actualizar */}
              <ActualizarDespacho despacho={details} fetchData={fetchData} disableClick />
            </Grid>


            <Grid item sx={{ paddingBottom: 5, flexGrow: 1, alignContent: 'flex-end' }} xs={12}>
              <Typography variant="h5" component="h2">
                {details.numero_despacho}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                OperaciÃ³n
              </Typography>
              <Typography variant="body2" component="p">
                {details.tipo_operacion}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                Cliente
              </Typography>
              <Typography variant="body2" component="p">
                {details.nombreCliente}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                Nave/MFTO
              </Typography>
              <Typography variant="body2" component="p">
                {details.nave} / {details.manifiesto}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                Encargados
              </Typography>
              <Typography variant="body2" component="p">
                <Typography sx={{ fontWeight: 'bold' }}>Ejecutivo: </Typography>  {details.ejecutivoNombre} <br />
                <Typography sx={{ fontWeight: 'bold' }}>Pedidor: </Typography> {details.pedidorNombre}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                Creacion
              </Typography>
              <Typography variant="body2" component="p">
                {details?.fecha_creacion && formateoFecha(details.fecha_creacion)}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                ETA
              </Typography>
              <Typography variant="body2" component="p">
                {details?.fecha_eta_final && formateoFecha(details.fecha_eta_final)}
              </Typography>
            </Grid>
            <Grid item xs={6} sx={{ paddingBottom: 5 }}>
              <Typography className={classes.pos} color="textSecondary">
                Estado
              </Typography>
              <Chip style={{ backgroundColor: prioridad[0] }} variant="Outlined" label={prioridad[1]} />
            </Grid>
          </Grid>
        }

      </SwipeableDrawer>
    </>
  )
}





