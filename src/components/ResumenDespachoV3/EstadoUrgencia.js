import tenant from '@/tenants';
import { LightTooltip } from '@/components/Tooltip/LightTooltip'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { useEffect, useState } from 'react';
import ErrorIcon from '@mui/icons-material/Error';

export const EstadoUrgencia = ({ despacho }) => {

  const [prioridad, setPrioridad] = useState(undefined)

  useEffect(() => {
    if (despacho.urgencia === 'Con Tiempo') {
      setPrioridad('#BABABA')
    } else if (despacho.urgencia === 'Poco Tiempo') {
      setPrioridad("#FFB700")
    } else if (despacho.urgencia === 'Urgente' || despacho.anulado === true) {
      setPrioridad("#FF4842")
    } else if (despacho.urgencia === 'Llegado') {
      setPrioridad("#E4810B")
    } else if (despacho.urgencia === 'Retirado') {
      setPrioridad(tenant.palette.primary.main)
    } else if (despacho.urgencia === 'Por Revision') {
      setPrioridad("#2C2C2C")
    } else if (despacho.urgencia === 'Sin ETA') {
      setPrioridad("#BABABA")
    } else {
      setPrioridad("#BABABA")
    }

  }, [despacho.urgencia])


  return (
    <>
      {
        despacho?.anulado === true ?
          <LightTooltip title='Anulado' placement='top'>
            <ErrorIcon style={{ color: prioridad }} />
          </LightTooltip>
          :
          <LightTooltip title={despacho?.urgencia} placement="top">
            <FiberManualRecordIcon fontSize="2px" style={{ color: prioridad, borderRadius: 10, boxShadow: `0px 0px 2px 2px ${prioridad}` }} />
          </LightTooltip>
      }
    </>
  )
}


