import { IconButton } from '@mui/material';
import { storageDocumentUrl } from '@/config/axios';
import FindInPageIcon from '@mui/icons-material/FindInPage';
import { LightTooltip } from '@/views/MiGestionViewV2';

import Swal from 'sweetalert2';
const VerDocumentoIcon = ({ documento }) => {

  const handleShowDocumento = () => {
    if (documento) {
      let name_url = documento.split('/o/').pop().split('?').shift();
      let vizualizar_url = storageDocumentUrl(decodeURIComponent(name_url))
      window.open(vizualizar_url, '_blank').focus();

    }
  }

  const handleAlertDocumento = () => {
      Swal.fire({
        icon: 'info',
        title: 'Documento no encontrado',
        text: 'El documento de mandato aÃºn no estÃ¡ disponible.',
      })
  }

  return (
    <>
      {
        documento ?
          <LightTooltip title="Documento Disponible / Clic para Ver" placement="top">
            <IconButton size='small' onClick={() => handleShowDocumento()}>
              <FindInPageIcon color={'primary'} />
            </IconButton>
          </LightTooltip>
          :
          <LightTooltip title="Documento No Disponible" placement="top">
            <IconButton size='small' onClick={() => handleAlertDocumento()}>
              <FindInPageIcon />
            </IconButton>
          </LightTooltip>
      }
    </>
  )
}
export default VerDocumentoIcon

