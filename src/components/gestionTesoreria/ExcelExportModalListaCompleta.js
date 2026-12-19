
//React


//ConexiÃ³n
import clienteAxios, { cloudEndpoint } from '@/config/axios';

//Material-ui
import { IconButton, SvgIcon, CircularProgress, Button } from '@mui/material';

//Complementos
import { formatearFechaHoraMinuto } from '@/components/GenericActions/index';
import { useState } from 'react';
import { Fragment } from 'react';




const ExcelExportModalListaCompleta = ({ index, nombreUsuario, dataSet, _id, todos = false}) => {

   let nombreDocumento = ''
   todos ?
    nombreDocumento = 'Exportacion-facturas-pendientes'
    :
    nombreDocumento = `facturas_pendientes_${nombreUsuario}`

   const [loading, setLoading] = useState(false)

   let filtro = {}
   todos ?
   filtro = {
      habilitado: true,
      limit: 50,
      skip: 0,
      sort_fecha_solicitud: -1,
      factura_pendiente: true,
      numero_despacho: '',
      dirigidoA: '',
      usuario_creacion: '',
      id: _id,
   }
   :
   filtro = {
      habilitado: true,
      limit: 50,
      skip: 0,
      sort_fecha_solicitud: -1,
      factura_pendiente: true,
      numero_despacho: '',
      dirigidoA: '',
      usuario_creacion: nombreUsuario,
      id: _id,
   }

   const obtenerPendientes = async () => {
      setLoading(true);
      dataSet[0].data = [];

      const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/search_by_sigad'), {...filtro, limit: 2000});

      if (response.status === 200) {
            //console.log(response);

            const dataExcel = response.data.result

            if (dataExcel) {
               dataExcel.map((element) => {
                  let datos = [
                     { value: "", style: { font: { sz: "12", bold: true } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                  ]
                  let numerosDespacho = ''
                  element?.detalle.map((detalle) => (numerosDespacho += detalle.numero_despacho + " "))
                  datos[0].value = numerosDespacho || 'sin informaciÃ³n'
                  datos[1].value = element?.pagar || 'sin informaciÃ³n'
                  datos[2].value = element?.usuario_creacion || 'sin informaciÃ³n'
                  datos[3].value = element?.dirigidoA || 'sin informaciÃ³n'
                  datos[4].value = `${element?.monto_total.toLocaleString()}` || 'sin informaciÃ³n'
                  datos[5].value = formatearFechaHoraMinuto(element?.fecha_solicitud) || 'sin informaciÃ³n'
                  datos[6].value = element?.num_comp_egreso || 'sin informaciÃ³n'
                  datos[7].value = element?.estado || 'sin informaciÃ³n'
                  datos[8].value = element?.estado_sigad || 'sin informaciÃ³n'

                  let cantidadFacturas

                  if (element.detalle) {
                     let cantidad = 0
                     element.detalle.forEach(detalle => {
                        if (detalle.num_factura) cantidad++
                     });
                     cantidadFacturas = cantidad
                  }

                  datos[9].value = `${cantidadFacturas}/${element.detalle?.length}` || 'sin informaciÃ³n'
                  datos[10].value = element?.motivo || 'sin informaciÃ³n'

                  dataSet[0].data.push(datos);
               })
                const botonExcel = document.getElementById(`excelFile_${index}`)
                setTimeout(() => {
                   botonExcel.click()
                   setLoading(false);
                }, 3000);
            }
      }
   }

   const obtenerTodos = async () => {
      setLoading(true);
      dataSet[0].data = [];

      const response = await clienteAxios.post(cloudEndpoint('/pagos/v2/search_by_sigad'), {...filtro, limit: 2000});

      if (response.status === 200) {
            //console.log(response);
            const dataExcel = response.data.result

            if (dataExcel) {
               dataExcel.map((element) => {
                  let datos = [
                     { value: "", style: { font: { sz: "12", bold: true } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                     { value: "", style: { font: { sz: "12", bold: false } } },
                  ]
                  let numerosDespacho = ''
                  element?.detalle.map((detalle) => (numerosDespacho += detalle.numero_despacho + " "))
                  datos[0].value = numerosDespacho || 'sin informaciÃ³n'
                  datos[1].value = element?.pagar || 'sin informaciÃ³n'
                  datos[2].value = element?.usuario_creacion || 'sin informaciÃ³n'
                  datos[3].value = element?.dirigidoA || 'sin informaciÃ³n'
                  datos[4].value = `${element?.monto_total.toLocaleString()}` || 'sin informaciÃ³n'
                  datos[5].value = formatearFechaHoraMinuto(element?.fecha_solicitud) || 'sin informaciÃ³n'
                  datos[6].value = element?.num_comp_egreso || 'sin informaciÃ³n'
                  datos[7].value = element?.estado || 'sin informaciÃ³n'
                  datos[8].value = element?.estado_sigad || 'sin informaciÃ³n'

                  let cantidadFacturas

                  if (element.detalle) {
                     let cantidad = 0
                     element.detalle.forEach(detalle => {
                        if (detalle.num_factura) cantidad++
                     });
                     cantidadFacturas = cantidad
                  }

                  datos[9].value = `${cantidadFacturas}/${element.detalle?.length}` || 'sin informaciÃ³n'
                  datos[10].value = element?.motivo || 'sin informaciÃ³n'

                  dataSet[0].data.push(datos);
               })
                const botonExcel = document.getElementById(`todos`)
                setTimeout(() => {
                   botonExcel.click()
                   setLoading(false);
                }, 3000);
            }
      }
   }


   return (
      <Fragment>
         {
            !loading
               ?
                todos
                  ?
                  <IconButton
                     size='small'
                     color='primary'
                     variant='contained'
                     onClick={obtenerTodos}
                  >
                     <SvgIcon>
                        <path fill="currentColor" d="M21.17 3.25Q21.5 3.25 21.76 3.5 22 3.74 22 4.08V19.92Q22 20.26 21.76 20.5 21.5 20.75 21.17 20.75H7.83Q7.5 20.75 7.24 20.5 7 20.26 7 19.92V17H2.83Q2.5 17 2.24 16.76 2 16.5 2 16.17V7.83Q2 7.5 2.24 7.24 2.5 7 2.83 7H7V4.08Q7 3.74 7.24 3.5 7.5 3.25 7.83 3.25M7 13.06L8.18 15.28H9.97L8 12.06L9.93 8.89H8.22L7.13 10.9L7.09 10.96L7.06 11.03Q6.8 10.5 6.5 9.96 6.25 9.43 5.97 8.89H4.16L6.05 12.08L4 15.28H5.78M13.88 19.5V17H8.25V19.5M13.88 15.75V12.63H12V15.75M13.88 11.38V8.25H12V11.38M13.88 7V4.5H8.25V7M20.75 19.5V17H15.13V19.5M20.75 15.75V12.63H15.13V15.75M20.75 11.38V8.25H15.13V11.38M20.75 7V4.5H15.13V7Z" />
                     </SvgIcon>
                  </IconButton>
                  :
                  <IconButton
                     size='small'
                     color='primary'
                     variant='contained'
                     onClick={obtenerPendientes}
                  >
                     <SvgIcon>
                        <path fill="currentColor" d="M21.17 3.25Q21.5 3.25 21.76 3.5 22 3.74 22 4.08V19.92Q22 20.26 21.76 20.5 21.5 20.75 21.17 20.75H7.83Q7.5 20.75 7.24 20.5 7 20.26 7 19.92V17H2.83Q2.5 17 2.24 16.76 2 16.5 2 16.17V7.83Q2 7.5 2.24 7.24 2.5 7 2.83 7H7V4.08Q7 3.74 7.24 3.5 7.5 3.25 7.83 3.25M7 13.06L8.18 15.28H9.97L8 12.06L9.93 8.89H8.22L7.13 10.9L7.09 10.96L7.06 11.03Q6.8 10.5 6.5 9.96 6.25 9.43 5.97 8.89H4.16L6.05 12.08L4 15.28H5.78M13.88 19.5V17H8.25V19.5M13.88 15.75V12.63H12V15.75M13.88 11.38V8.25H12V11.38M13.88 7V4.5H8.25V7M20.75 19.5V17H15.13V19.5M20.75 15.75V12.63H15.13V15.75M20.75 11.38V8.25H15.13V11.38M20.75 7V4.5H15.13V7Z" />
                     </SvgIcon>
                  </IconButton>
                  :
                  <CircularProgress size={20} />
         }

         <Button id={todos ? 'todos' : 'excelFile_' + index} sx={{ display: 'none' }} />

      </Fragment>
   );
};

export default ExcelExportModalListaCompleta




