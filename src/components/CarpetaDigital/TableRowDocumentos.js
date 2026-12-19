import { Fragment, useEffect, useState } from 'react'

import { Badge, IconButton, TableCell, TableRow, Typography } from '@mui/material'
import { formatearFechaHoraMinuto } from '../GenericActions'
import { abrirDocumentoUrl } from '@/utils/abrirDocumentoUrl'
import { getDespachos } from '@/api'
import LightTooltipComponent from '../Tooltip/LightTooltip'
import useGetDespachosData from '@/hooks/api/home/useGetDespachosData'

//ICONS -IMG
import SearchOffIcon from '@mui/icons-material/SearchOff';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';
import VisibilityIcon from '@mui/icons-material/Visibility';


const TableRowDocumentos = ({ despacho, actualizarSolicitudes, actualizarDocumentos }) => {
   const { nombres, apellidos } = JSON.parse(localStorage.UserLogged)
   const nombreUsuarioLogeado = `${nombres} ${apellidos}`

   const params = {
      numero_despacho: despacho.numero_despacho,
      skip: 0,
      sort_eta: -1,
      limit: 50
   }


   return (
      <Fragment>
         {despacho
            ?
            despacho.documentos.map((item, index) => item.url &&
               < TableRow key={index}>
                  <TableCell sx={{ display: 'flex' }}>
                     {item.url.includes('.pdf') && <PictureAsPdfIcon color='error' sx={{ mr: 1 }} />}
                     {item.url.includes('.docx') && <DescriptionIcon color='primary' sx={{ mr: 1 }} />}
                     {item.url.includes('.html') && <IntegrationInstructionsIcon color='warning' sx={{ mr: 1 }} />}
                     {item.titulo}
                  </TableCell>
                  <TableCell>
                     {/* {item.solicitado} */}No disponible
                  </TableCell>
                  <TableCell>
                     {formatearFechaHoraMinuto(item.fecha_creacion)}
                  </TableCell>
                  <TableCell>
                     {item.titulo === 'Documentación Completa'
                        ?
                        <Badge
                           badgeContent={`+ ${item.documentos_solicitados.length}`}
                           color={'primary'}
                           children={
                              <LightTooltipComponent
                                 placement={'top'}
                                 title={item.documentos_solicitados.map((documento, documentoIndex) => <Typography key={documentoIndex}>- {documento}</Typography>)}
                                 children={<Typography fontSize={'14px'} sx={{ cursor: 'pointer' }}>Documentación Completa</Typography>}
                              />
                           }
                        />
                        : item.titulo
                     }
                  </TableCell>
                  <TableCell>
                     <IconButton children={<VisibilityIcon />} onClick={() => abrirDocumentoUrl(item.url)} />
                  </TableCell>
               </TableRow>
            )
            :
            <TableRow>
               <TableCell colSpan={12} height={'100px'} align={'center'}>
                  <Typography fontSize={'12px'}><SearchOffIcon /> No se encontraron documentos para este despacho.</Typography>
               </TableCell>
            </TableRow>
         }
      </Fragment >
   )
}

export default TableRowDocumentos
