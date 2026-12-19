import { putSolicitudDocumentos } from '@/api';
import { formatearFechaHoraMinuto } from '../GenericActions'
import { Button, Chip, TableCell, TableRow } from '@mui/material'
import Swal from 'sweetalert2';
import SubirUnDocumento from '../CarpetaDigital/SubirUnDocumento';

//icons
import DeleteIcon from '@mui/icons-material/Delete';
import DoDisturbIcon from '@mui/icons-material/DoDisturb';
import SubirVariosDocumentos from '../CarpetaDigital/SubirVariosDocumentos';


const RowSolicitudes = ({ solicitud, opciones, fetchData }) => {
   const { nombres, apellidos } = JSON.parse(localStorage.UserLogged)
   const nombreUsuarioLogeado = `${nombres} ${apellidos}`


   async function anularSolicitud() {
      const updateSolicitud = {
         _id: solicitud._id,
         usuario_ultima_modificacion: nombreUsuarioLogeado,
         anulado: true
      }
      const res = await putSolicitudDocumentos(updateSolicitud)
      if (res) fetchData()
   }


   function consultaQuitarSolicitud() {
      Swal.fire({
         icon: 'warning',
         title: 'Â¿Desea quitar la solicitud del listado?',
         confirmButtonText: 'Si',
         showCancelButton: true,
         cancelButtonText: 'No'
      }).then(res => res.isConfirmed && anularSolicitud())
   }


   return (
      <TableRow>
         <TableCell>
            {solicitud?.numero_despacho}
         </TableCell>
         <TableCell>
            {solicitud?.solicitante}
         </TableCell>
         <TableCell>
            {solicitud?.solicitado}
         </TableCell>
         <TableCell>
            {formatearFechaHoraMinuto(solicitud?.fecha_creacion)}
         </TableCell>
         <TableCell>
            {solicitud?.documentos_solicitados[0]}
         </TableCell>
         {opciones.solicitudesRecibidas &&
            <TableCell>
               {solicitud?.documentos_solicitados?.[0] === 'DocumentaciÃ³n Completa'
                  ?
                  <SubirVariosDocumentos
                     nombreDocumento={solicitud.documentos_solicitados?.[0]}
                     despacho={solicitud}
                     usuarioLogeado={nombreUsuarioLogeado}
                     fetchData={() => fetchData()}
                  />
                  :
                  <SubirUnDocumento
                     nombreDocumento={solicitud.documentos_solicitados?.[0]}
                     despacho={solicitud}
                     usuarioLogeado={nombreUsuarioLogeado}
                     fetchData={() => fetchData()}
                  />
               }
               <Button variant="outlined" color="error" sx={{ ml: 1 }} onClick={consultaQuitarSolicitud}>
                  <DoDisturbIcon fontSize="small" /> Omitir
               </Button>
            </TableCell>
         }

         {opciones.solicitudesEnviadas &&
            <TableCell>
               <Button variant="outlined" color="error" onClick={consultaQuitarSolicitud}>
                  <DeleteIcon fontSize="small" /> Anular
               </Button>
            </TableCell>
         }

         {opciones.historial &&
            <TableCell>
               <Chip
                  label={solicitud?.terminado && !solicitud?.anulado ? 'Completada' : solicitud.anulado ? 'Eliminada' : 'Pendiente'}
                  color={solicitud?.terminado && !solicitud?.anulado ? 'primary' : solicitud.anulado ? 'warning' : 'default'}
               />
            </TableCell>
         }
      </TableRow>
   )
}

export default RowSolicitudes
