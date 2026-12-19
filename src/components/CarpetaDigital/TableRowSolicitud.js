import { Fragment, useEffect, useState } from 'react'

import { CircularProgressBasic } from '../circularProgress'
import { formatearFechaHoraMinuto } from '../GenericActions'
import { TableCell, TableRow, Typography } from '@mui/material'
import { postObtenerSolicitudDocumentoPorDespacho } from '@/api'
import SubirUnDocumento from './SubirUnDocumento'
import SubirVariosDocumentos from './SubirVariosDocumentos'

//ICONS -IMG
import SearchOffIcon from '@mui/icons-material/SearchOff';


const TableRowSolicitud = ({ state, actualizarSolicitudes, actualizarDocumentos }) => {
   const { nombres, apellidos } = JSON.parse(localStorage.UserLogged)
   const nombreUsuarioLogeado = `${nombres} ${apellidos}`


   const [despachos, setDespachos] = useState(undefined)
   const [cargando, setCargando] = useState(false)


   async function buscarDespacho() {
      setCargando(true)
      const res = await postObtenerSolicitudDocumentoPorDespacho(state)

      if (res.status === 200) {
         const data = res.result
         const despachosSinTerminar = data.filter(element => !element.terminado)
         setDespachos(despachosSinTerminar)
         setCargando(false)
      }
   }


   useEffect(() => {
      if (state || actualizarSolicitudes) buscarDespacho()
   }, [state, actualizarSolicitudes, actualizarDocumentos])


   return (
      //Usar colSpan para definir ancho de las celdas. Juntas deben sumar 12.
      <Fragment>
         {despachos?.length > 0 && !cargando
            ?
            despachos.map((item, index) =>
               <TableRow key={index}>
                  <TableCell>
                     {item.documentos_solicitados?.[0]}
                  </TableCell>
                  <TableCell>
                     {formatearFechaHoraMinuto(item.fecha_creacion)}
                  </TableCell>
                  <TableCell>
                     {item.solicitante}
                  </TableCell>
                  <TableCell>
                     {item.solicitado}
                  </TableCell>
                  <TableCell>
                     {item.documentos_solicitados?.[0] === 'Documentación Completa'
                        ?
                        <SubirVariosDocumentos
                           nombreDocumento={item.documentos_solicitados?.[0]}
                           despacho={item}
                           usuarioLogeado={nombreUsuarioLogeado}
                           actualizarDocumentos={actualizarDocumentos}
                        />
                        :
                        <SubirUnDocumento
                           nombreDocumento={item.documentos_solicitados?.[0]}
                           despacho={item}
                           usuarioLogeado={nombreUsuarioLogeado}
                           actualizarDocumentos={actualizarDocumentos}
                        />
                     }
                  </TableCell>
               </TableRow>
            )
            : cargando
               ?
               <TableRow>
                  <TableCell colSpan={12} height={'100px'} align={'center'}>
                     <CircularProgressBasic />
                  </TableCell>
               </TableRow>
               :
               <TableRow>
                  <TableCell colSpan={12} height={'100px'} align={'center'}>
                     <Typography fontSize={'12px'}><SearchOffIcon /> No se encontraron solicitudes para este despacho.</Typography>
                  </TableCell>
               </TableRow>
         }
      </Fragment>
   )
}

export default TableRowSolicitud
