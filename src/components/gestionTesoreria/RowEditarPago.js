import { useEffect, useRef, useState } from 'react';
import { useQuery } from 'react-query';

import {
  TableCell,
  TableRow,
  Chip,
  Autocomplete,
  TextField,
  Input
} from '@mui/material';


import { sxInputMui } from './CrearSolicitud';
import { LightTooltip } from '@/views/MiGestionViewV2';
import { removeLeadingZeros, tipeoSoloNumero } from '@/utils/validaciones';
import { getClientes, NO_REFRESH } from '@/api';
import { addCommas, removeNonNumeric } from '../../utils/validaciones'
//import { tipoSolicitud, codigoFactura } from './dataComplementaria';
import { formatearFecha, formatearFechaConGuionYYYYMMDD } from '../GenericActions';
import { toDateInputValue } from '@/utils/dateInput';
import Swal from 'sweetalert2';
import clienteAxios, { cloudEndpoint, storageDocumentUrl } from '@/config/axios';
import UploadDocument from './UploadDocument';

//icons
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import Delete from '@mui/icons-material/Delete';
import { IconButton } from '@mui/material';


function RowEditarPago({ pago, setPagos, pagos, index, setEditaSoloDocumento, errorFechaFactura, setErrorFechaFactura, nombreUsuarioLogeado }) {
  // USE-STATE
  const [errorCliente, setErrorCliente] = useState(false);
  const { data: clientes } = useQuery('Clientes', getClientes, NO_REFRESH);
  const [openModal, setOpenModal] = useState(false);
  const [cliente, setCliente] = useState(undefined);
  const [despacho2000, setDespacho2000] = useState(false);
  const [stateOriginal, setStateOriginal] = useState(pago)
  const fechaFactRef = useRef();
  const montoRef = useRef();
  const [tipoSolicitud, setTipoSolicitud] = useState([]);
  const [codigoFactura, setCodigoFactura] = useState([]);

  // CONST
  const bordeRojo = errorCliente
    ? { border: '1px solid #FF0000' }
    : { border: '1px solid #e3e3e3' };


  // LET
  // Usamos una variable let como state para guardar valores dentro del componente
  // Luego remplazaremos el objeto completo en el array de pagos utilizando el id
  let state = {
    ...pago,
    numero_despacho: pago.numero_despacho,
    nombreCliente: pago.nombreCliente,
    tipo_solicitud: pago.tipo_solicitud,
    tipo_solicitud_cod: pago.tipo_solicitud_cod ?? '',
    cod_factura: pago.cod_factura,
    cod_factura_cod: pago.cod_factura_cod,
    num_factura: pago.num_factura ?? '',
    fecha_factura: pago.fecha_factura !== '' ? pago.fecha_factura : '',
    monto: pago.monto,
    documento: pago.documento,
    key: pago.key
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Llamada a la primera API
        const resConcepto = await clienteAxios.get(
          cloudEndpoint('/pagos/v2/get_concepto')
        );
        console.log("Concepto:", resConcepto.data);

        // Llamada a la segunda API
        const resOperacion = await clienteAxios.get(
          cloudEndpoint('/pagos/v2/get_tipo_operacion')
        );
        console.log("Tipo OperaciÃ³n:", resOperacion.data);

        // Actualizar estados (ajusta las propiedades segÃºn la estructura real de la respuesta)
        setTipoSolicitud(resConcepto.data?.data);
        setCodigoFactura(resOperacion.data?.data);
      } catch (error) {
        console.error("Error al traer datos:", error);
      }
    };

    fetchData();
  }, []); // se ejecuta solo al montar el componente



  useEffect(() => {
    setStateOriginal(pago)
    const el = document.getElementById(`numeroDespacho${pago.key}`)
    el.focus()
  }, [])

  useEffect(() => {
    const element = fechaFactRef.current;

    if (!element) return;

    const handleKeyDown = (e) => {

      if (e.key.toLowerCase() === 'enter') {
        montoRef.current?.focus();
      }
    };

    element.addEventListener("keydown", handleKeyDown);
  }, [fechaFactRef]);

  useEffect(() => {
    if (pago && pago.documento !== stateOriginal.documento) {
      if (pago.numero_despacho === stateOriginal.numero_despacho &&
        pago.nombreCliente === stateOriginal.nombreCliente &&
        pago.tipo_solicitud === stateOriginal.tipo_solicitud &&
        pago.cod_factura === stateOriginal.cod_factura &&
        pago.num_factura === stateOriginal.num_factura &&
        pago.fecha_factura === formatearFechaConGuionYYYYMMDD(stateOriginal.fecha_factura) &&
        pago.monto === stateOriginal.monto) {
        setEditaSoloDocumento(true)
      } else {
        setEditaSoloDocumento(false)
      }
    }
  }, [pago])


  // FUNCTION
  function handleChange(variable, value) {
    if (variable === 'monto' && value) {
      const montoSinPuntos = value;
      state[variable] = montoSinPuntos;
      const newArray = [...pagos];
      newArray[index] = state;
      setPagos(newArray);
    }

    if (variable === 'fecha_factura' && value) {
      const dateToLocaleString = formatearFecha(value)
      const correctYearFormat = dateToLocaleString.substring(6).length === 4

      if (correctYearFormat && dateToLocaleString !== 'Invalid Date') {
        //Validacion del aÃ±o de fecha factura en formato correcto. Marca el input con rojo cuando hay error.
        setErrorFechaFactura(false)
      } else {
        setErrorFechaFactura(true)
      }

      // state[variable] = formatearFechaConGuionYYYYMMDD(value)
      state[variable] = value
      const newArray = [...pagos]
      newArray[index] = state
      setPagos(newArray)
      return
    } else if (variable === 'fecha_factura' && !value) {
      setErrorFechaFactura(false)
    }
    if (variable === 'documento') {
      if (value !== stateOriginal.documento) {
        state['usuario_subida'] = nombreUsuarioLogeado
        state['usuario_subida_doc'] = nombreUsuarioLogeado
      } else {
        state['usuario_subida'] = undefined
        state['usuario_subida_doc'] = undefined
      }
    }
    if (variable === 'num_factura' && value) {
      value = removeLeadingZeros(removeNonNumeric(value))
    }
    if (variable === 'monto' && value) {
      value = removeLeadingZeros(removeNonNumeric(value))
    }


    state[variable] = value;
    const newArray = [...pagos];
    newArray[index] = state;
    setPagos(newArray);
  }


  function handleDelete() {
    if (pagos.length === 1) {
      setPagos([]);
    } else {
      const newArray = [...pagos];
      newArray.splice(index, 1);
      setPagos(newArray);
      setEditaSoloDocumento(false)
    }
  }


  async function handleDespachoCliente(value) {
    if (value === '') {
      state.nombreCliente = '';
      const newArray = [...pagos];
      newArray[index] = state;
      setPagos(newArray);
      setErrorCliente(true);
    }

    if (value === '2000' || value === '2022') {
      setDespacho2000(true);
      setErrorCliente(false);
    } else {
      setDespacho2000(false);
    }

    if (value.length > 3) {
      const numeroDespacho = { numero_despacho: value };
      const response = await clienteAxios.post(
        'pagos/getCliente',
        numeroDespacho
      );
      if (response.status === 200 && response.data[0]) {
        const cliente = response.data[0];
        if (cliente?.nombreCliente) {
          state.nombreCliente = cliente.nombreCliente;
          const newArray = [...pagos];
          newArray[index] = state;
          setPagos(newArray);
          setErrorCliente(false);
        } else {
          state.nombreCliente = 'No Disponible';
          const newArray = [...pagos];
          newArray[index] = state;
          setPagos(newArray);
          setErrorCliente(true);
          Swal.fire({
            icon: 'warning',
            title: 'Nombre no disponible',
            text:
              'El cliente existe en nuestros registros pero no posee un nombre asignado.',
          });
        }
      } else {
        state.nombreCliente = 'No Encontrado';
        const newArray = [...pagos];
        newArray[index] = state;
        setPagos(newArray);
        setErrorCliente(true);
      }
    }
  }


  async function uploadFile(file) {
    const fileExt = file.name.split('.').pop();
    const name = file.name.split('.').shift();
    const body = new FormData();
    body.append('filename', name);
    body.append('extension', fileExt);
    body.append('file', file);
    const res = await clienteAxios.post(
      'file/upload',
      body,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (res.data.status === 200) {
      handleChange('documento', res.data.url);
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Carga Erronea',
        text: 'No se pudo subir el archivo seleccionado, por favor intente nuevamnete.'
      })
    }
  }


  function handleShowDocumento() {
    if (state.documento) {
      const url = state.documento;
      let name_url = url.split('/o/').pop().split('?').shift();
      let visualizar_url = storageDocumentUrl(decodeURIComponent(name_url))
      window.open(visualizar_url, '_blank').focus();
    }
  }


  function eliminarDocumento() {
    handleChange('documento', undefined);
  }


  function handlerEnter(event, value, buscarCliente, isDatePicker = false) {
    if (event.key.toLowerCase() === "tab") {
      event.preventDefault();
      event.stopPropagation();
    }
    if (event.key.toLowerCase() === 'enter' || event.key.toLowerCase() === 'tab') {
      if (buscarCliente) {
        handleDespachoCliente(event.target.value)
      }
      if (!isDatePicker) {
        const el = document.getElementById(value)
        el.focus()
      } else {
        fechaFactRef.current?.focus();
      }
    }
  }


  return (
    <TableRow>
      <TableCell sx={{ p: 0.2, width: 100 }}>
        <Input
          id={`numeroDespacho${pago.key}`}
          type='text'
          disableUnderline
          onKeyDown={e => handlerEnter(e, despacho2000 ? `clienteInput${pago.key}` : `tipoSolicitudInput${pago.key}`, true)}
          sx={sxInputMui}
          value={state.numero_despacho}
          style={bordeRojo}
          onKeyPress={tipeoSoloNumero}
          onChange={e => handleChange('numero_despacho', e.target.value)}
        />
      </TableCell>
      <TableCell sx={{ width: 220, p: 0.2 }}>
        {despacho2000
          ?
          <Autocomplete
            id={`clienteInput${pago.key}`}
            onKeyDown={e => handlerEnter(e, `tipoSolicitudInput${pago.key}`)}
            options={clientes ?? []}
            inputValue={cliente}
            onChange={(_, value) => handleChange('nombreCliente', value)}
            onInputChange={(_, value) => setCliente(value)}
            getOptionLabel={option => option}
            renderInput={params => (
              <TextField
                {...params}
                variant='outlined'
                color='success'
                size='small'
              />
            )}
          />
          :
          <Input
            type='text'
            disabled
            disableUnderline
            sx={sxInputMui}
            value={pago.nombreCliente}
          />
        }
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 220 }}>
        <Autocomplete
          id={`tipoSolicitudInput${pago.key}`}
          options={tipoSolicitud.map(e => e.valor) ?? []}
          getOptionLabel={option => option}
          value={state.tipo_solicitud}
          renderInput={params => (<TextField {...params} color='success' variant='outlined' size='small' />)}
          onKeyDown={e => handlerEnter(e, `codigoFacturaInput${pago.key}`)}
          onChange={(_, value) => handleChange('tipo_solicitud', value)}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 220 }}>
        <Autocomplete
          id={`codigoFacturaInput${pago.key}`}
          options={codigoFactura.map(e => e.valor) ?? []}
          getOptionLabel={option => option}
          value={state.cod_factura}
          renderInput={params => (<TextField {...params} color='success' variant='outlined' size='small' />)}
          onKeyDown={e => handlerEnter(e, `nroFacturaInput${pago.key}`)}
          onChange={(_, value) => handleChange('cod_factura', value)}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 130 }}>
        <Input
          type='text'
          disableUnderline
          id={`nroFacturaInput${pago.key}`}
          onKeyDown={e => handlerEnter(e, `fechaFacturaInput${pago.key}`, false, true)}
          sx={sxInputMui}
          value={state.num_factura}
          onKeyPress={tipeoSoloNumero}
          onChange={e => handleChange('num_factura', e.target.value)}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 200 }}>
        <TextField
          type='date'
          size='small'
          id={`fechaFacturaInput${pago.key}`}
          value={toDateInputValue(state.fecha_factura)}
          onChange={e => handleChange('fecha_factura', e.target.value)}
          inputRef={fechaFactRef}
          error={errorFechaFactura}
          onKeyDown={e => handlerEnter(e, `montoParcialInput${pago.key}`)}
          InputLabelProps={{ shrink: true }}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 150 }}>
        {state.monto === ''
          ?
          <Input
            type='text'
            id={`montoParcialInput${pago.key}`}
            onKeyDown={e => handlerEnter(e, `deleteRow${pago.key}`)}
            // onKeyDown={e => handlerEnter(e, state.documento ? `seeImage${index}` : `uploadImage${index}`)}
            disableUnderline
            inputRef={montoRef}
            sx={{ border: '1px solid #FF0000', borderRadius: '3px', height: 36 }}
            value={removeNonNumeric(state.monto)}
            onChange={e => handleChange('monto', e.target.value)}
          />
          :
          <Input
            type='text'
            id={`montoParcialInput${pago.key}`}
            onKeyDown={e => handlerEnter(e, `deleteRow${pago.key}`)}
            // onKeyDown={e => handlerEnter(e, state.documento ? `seeImage${index}` : `uploadImage${index}`)}
            disableUnderline
            sx={sxInputMui}
            inputRef={montoRef}
            value={removeNonNumeric(state.monto)}
            onChange={e => handleChange('monto', e.target.value)}
          />
        }
      </TableCell>
      <TableCell sx={{ p: 0.2, width: '1vw' }}>
        {state.documento
          ?
          <Chip
            id={`seeImage${pago.key}`}
            color='primary'
            sx={{ ml: 1, color: '#FFF', width: 70, fontWeight: 'bold' }}
            label='Ver'
            onClick={handleShowDocumento}
            deleteIcon={<HighlightOffIcon />}
            onDelete={eliminarDocumento}
          />
          :
          <UploadDocument toggler={openModal} setToggler={setOpenModal} fn={uploadFile} factura={state.num_factura ? false : true} />

          // <Button
          //   component='label'
          //   variant='contained'
          //   color='success'
          //   sx={{ ml: 1, color: '#FFF' }}
          //   disabled={state.documento && true}
          // >
          //   <BackupIcon />
          //   <input
          //     hidden
          //     type='file'
          //     accept=".pdf,.doc,.docx,.xml,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          //     onChange={e => uploadFile(e.target.files[0])}
          //   />
          // </Button>
        }
      </TableCell>
      <TableCell sx={{ padding: 0, width: '1vw' }}>
        <LightTooltip title='Elimina la fila completa.'>
          <IconButton
            id={`deleteRow${pago.key}`}
            onKeyDown={e => e.key.toLowerCase() === 'enter' && handleDelete()}
            onClick={handleDelete}
          >
            <Delete
              sx={{ cursor: 'pointer', marginLeft: 'auto', marginRight: 'auto' }}
              color='error'
            />
          </IconButton>
        </LightTooltip>
      </TableCell>
    </TableRow>
  );
}

export default RowEditarPago;


