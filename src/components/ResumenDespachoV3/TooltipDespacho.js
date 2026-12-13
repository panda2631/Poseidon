import {
  Box,
  Tooltip,
  Typography,
} from "@mui/material"
import { styled } from '@mui/system';
import { formateoFecha } from '@/utils/formateoFecha';

//styled component
const StyledTooltip = styled(props => (
  <Tooltip classes={{ popper: props.className }} {...props} />
))`
  & .MuiTooltip-tooltip {
    background-color: #eeeeee;
    color: #000;
  } .MuiTooltip-arrow {
    color: #eeeeee;
  }
`;

export const TooltipDespacho = ({ despacho }) => {

  let creationDate = undefined;
  let etaDate = undefined;
  let aduanaDate = undefined;
  let arrivalDate = undefined;

  //validate focus date
  if (formateoFecha(despacho.fecha_eta_final) === formateoFecha(despacho.fecha_estimada_arribo_puerto) && despacho.fecha_estimada_arribo_puerto !== undefined) {
    arrivalDate = {
      backgroundColor: '#fafafa',
      borderRadius: '4px',
      fontWeight: 'bold'
    }
  } else if (formateoFecha(despacho.fecha_eta_final) === formateoFecha(despacho.fecha_estimada_arribo_aduana) && despacho.fecha_estimada_arribo_aduana !== undefined) {
    aduanaDate = {
      backgroundColor: '#fafafa',
      borderRadius: '4px',
      fontWeight: 'bold'
    }
  } else if (formateoFecha(despacho.fecha_eta_final) === formateoFecha(despacho.fecha_estimada_arribo) && despacho.fecha_estimada_arribo !== undefined) {
    etaDate = {
      backgroundColor: '#fafafa',
      borderRadius: '4px',
      fontWeight: 'bold'
    }
  } else {
    creationDate = {
      backgroundColor: '#fafafa',
      borderRadius: '4px',
      fontWeight: 'bold'
    }
  }


  return (
    <StyledTooltip
      arrow
      title={
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          padding: '6px 2px',
          fontWeight: '400'
        }}>

          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            padding: '10px',
            ...creationDate
          }}>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho?.fecha_recepcion ? '#000' : '#bdbdbd'
            }}>Fecha CreaciÃ³n:</Typography>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho?.fecha_recepcion ? '#000' : '#bdbdbd'
            }}>{formateoFecha(despacho?.fecha_recepcion)}</Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px',
              ...etaDate
            }}>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho.fecha_estimada_arribo ? '#000' : '#bdbdbd'
            }}>Fecha SIGAD:</Typography>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho.fecha_estimada_arribo ? '#000' : '#bdbdbd'
            }}>{formateoFecha(despacho.fecha_estimada_arribo)}</Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px',
              ...aduanaDate,
            }}>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho.fecha_estimada_arribo_aduana ? '#000' : '#bdbdbd'
            }}
            >Fecha Aduana:</Typography>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho.fecha_estimada_arribo_aduana ? '#000' : '#bdbdbd'
            }}>{formateoFecha(despacho.fecha_estimada_arribo_aduana)}</Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px',
              ...arrivalDate
            }}>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho.fecha_estimada_arribo_puerto ? '#000' : '#bdbdbd'
            }}>Fecha Puerto:</Typography>
            <Typography sx={{
              fontSize: "12px",
              fontWeight: 'inherit',
              color:
                despacho.fecha_estimada_arribo_puerto ? '#000' : '#bdbdbd'
            }}>{formateoFecha(despacho.fecha_estimada_arribo_puerto)}</Typography>
          </Box>

        </Box>
      }
    >
      <Typography sx={{ fontSize: { xs: "11px", lg: "12px", } }}>
        {formateoFecha(despacho.fecha_eta_final)}
      </Typography>
    </StyledTooltip>
  )
}


