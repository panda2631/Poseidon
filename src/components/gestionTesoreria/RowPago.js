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
import Swal from 'sweetalert2';
import clienteAxios, { cloudEndpoint, storageDocumentUrl } from '@/config/axios';
//import { tipoSolicitud, codigoFactura } from './dataComplementaria';
import { getClientes, getProgresoDespacho, NO_REFRESH, } from '@/api';
import { removeLeadingZeros, tipeoSoloNumero } from '@/utils/validaciones';
import { sxInputMui } from './CrearSolicitud';
import LightTooltipComponent from '../Tooltip/LightTooltip';

import Delete from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import CircularProgress from '@mui/material/CircularProgress';

import { addCommas, removeNonNumeric } from '../../utils/validaciones'
import { IconButton } from '@mui/material';
import UploadDocument from './UploadDocument';
import _ from 'lodash';
import { formatearFecha } from '../GenericActions';
import { toDateInputValue } from '@/utils/dateInput';


function RowPago({ infoCabecera, pago, setPagos, pagos, index, despachoEspecial, errorFechaFactura, setErrorFechaFactura, nombreUsuarioLogeado, errorValidacion, validacion }) {

  // USE-STATE
  const [errorCliente, setErrorCliente] = useState(false);
  const [despacho2000, setDespacho2000] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [loadingClientes, setLoadingClientes] = useState(false);
  const [errorRow, setErrorRow] = useState('');
  const [tipoSolicitud, setTipoSolicitud] = useState([]);
  const [codigoFactura, setCodigoFactura] = useState([]);

  //USE-QUERY
  const { data: clientes } = useQuery('Clientes', getClientes, NO_REFRESH);
  const fechaFactRef = useRef();
  const montoRef = useRef();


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



  //USE-EFFECT
  useEffect(() => {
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

  const [cliente, setCliente] = useState(undefined);
  // CONST
  const errorRowStyle = [
    { borderTop: '1px solid', borderBottom: '1px solid', borderLeft: '1px solid', borderColor: 'red' },
    { borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'red' },
    { borderTop: '1px solid', borderBottom: '1px solid', borderRight: '1px solid', borderColor: 'red' }
  ]
  const bordeRojo = errorCliente
    ? { border: '1px solid #FF0000' }
    : { border: '1px solid #e3e3e3' };

  const styleValidacion = { border: '1px solid #FF0000' };

  // LET
  // Usamos una variable let como state para guardar valores dentro del componente
  // Luego remplazaremos el objeto completo en el array de pagos utilizando el id
  let state = {
    numero_despacho: pago.numero_despacho,
    rut: infoCabecera.rut,
    nombreCliente: pago.nombreCliente,
    tipo_solicitud: pago.tipo_solicitud,
    cod_factura: pago.cod_factura,
    cod_factura_cod: pago.cod_factura_cod,
    num_factura: pago.num_factura ?? '',
    tipo_solicitud_cod: pago.tipo_solicitud_cod ?? '',
    fecha_factura: pago.fecha_factura ?? null,
    monto: pago.monto ?? '',
    documento: pago.documento,
    validado: pago.validado,
    key: pago.key
  };


  // FUNCTIONS
  function handleChange(variable, value) {
    if (variable === 'fecha_factura' && value) {
      //Validacion del aÃ±o de fecha factura en formato correcto. Marca el input con rojo cuando hay error.
      const dateToLocaleString = formatearFecha(value)
      const correctYearFormat = dateToLocaleString.substring(6).length === 4

      if (correctYearFormat && dateToLocaleString !== 'Invalid Date') {
        setErrorFechaFactura(false)
      } else {
        setErrorFechaFactura(true)
      }
    } else if (variable === 'fecha_factura' && !value) {
      setErrorFechaFactura(false)
    }
    if (variable === 'documento') {
      if (value) {
        state['usuario_subida'] = nombreUsuarioLogeado
      } else {
        state['usuario_subida'] = undefined
      }
    }
    if (variable === 'num_factura' && value) {
      value = removeLeadingZeros(removeNonNumeric(value))
    }
    if (variable === 'monto' && value) {
      value = removeLeadingZeros(removeNonNumeric(value))
    }

    state[variable] = value;

    if (variable === 'tipo_solicitud') {
      if (value) {
        state['tipo_solicitud'] = value.valor
        state['tipo_solicitud_cod'] = value.codigo
      } else {
        state['usuario_subida'] = undefined
      }
    }
    if (variable === 'cod_factura') {
      if (value) {
        state['cod_factura'] = value.valor
        state['cod_factura_cod'] = value.codigo
      } else {
        state['usuario_subida'] = undefined
      }
    }
    const newArray = [...pagos];
    newArray[index] = state;
    setPagos(newArray);
  }


  function handleDelete() {
    if (pagos.length === 1) {
      setPagos([]);
    } else {
      const newArray = [...pagos].filter((item, idx) => idx !== index);
      // newArray.splice(index, 1);
      setPagos(newArray);
    }
  }

  // console.log(pagos);


  async function handleDespachoCliente(value) {
    // if (value === '') {
    let valueTmp = '';
    handleChange('nombreCliente', '');
    setErrorCliente(false);
    // }

    if (value === '2000' || value === '2022')
      setDespacho2000(true);
    else
      setDespacho2000(false);


    if (value.length > 3 && !despachoEspecial) {
      setLoadingClientes(true)
      const numeroDespacho = { numero_despacho: value };
      const response = await clienteAxios.post(
        'pagos/getCliente',
        numeroDespacho
      );
      if (response.status === 200 && response.data[0]) {
        const cliente = response.data[0];
        if (cliente && cliente.nombreCliente) {
          setLoadingClientes(false)
          // console.log('cliente', cliente)
          valueTmp = cliente.nombreCliente
          // state.nombreCliente = cliente.nombreCliente;
          // const newArray = [...pagos];
          // newArray[index] = state;
          // setPagos(newArray);
          setErrorCliente(false);
        } else {
          const response_detail = await getProgresoDespacho(value)
          const data_sigad = response_detail.sigad_details
          if (response_detail && data_sigad && data_sigad.Nombre) {
            setLoadingClientes(false)
            // console.log('data_sigad 1', data_sigad)
            valueTmp = data_sigad.Nombre
            // state.nombreCliente = data_sigad.Nombre
            // const newArray = [...pagos];
            // newArray[index] = state;
            // setPagos(newArray);
            setErrorCliente(false);
          } else {
            setLoadingClientes(false)
            valueTmp = 'No Encontrado'
            // state.nombreCliente = 'No Encontrado';
            // const newArray = [...pagos];
            // newArray[index] = state;
            // setPagos(newArray);
            setErrorCliente(true);
          }
        }
      } else {
        const response_detail = await getProgresoDespacho(value)
        const data_sigad = response_detail.sigad_details
        if (response_detail && data_sigad && data_sigad.Nombre) {
          setLoadingClientes(false)
          console.log('data_sigad 2', data_sigad)
          valueTmp = data_sigad.Nombre
          // state.nombreCliente = data_sigad.Nombre
          // const newArray = [...pagos];
          // newArray[index] = state;
          // setPagos(newArray);
          setErrorCliente(false);
        } else {
          setLoadingClientes(false)
          valueTmp = 'No Encontrado'
          // state.nombreCliente = 'No Encontrado';
          // const newArray = [...pagos];
          // newArray[index] = state;
          // setPagos(newArray);
          setErrorCliente(true);
        }
      }
    }
    handleChange('nombreCliente', valueTmp);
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

  const handlerEnter = (event, value, isNumeroDespacho = false, isDatePicker = false) => {
    if (event.key.toLowerCase() === 'enter') {
      if (isNumeroDespacho === true) {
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

  const handleValidacionDetalle = async () => {
    try {
      const { numero_despacho, nombreCliente, tipo_solicitud, cod_factura, num_factura } = state;

      if (numero_despacho && nombreCliente && tipo_solicitud && cod_factura && num_factura) {

        const response = await clienteAxios.post(
          'traspaso/validador_detalle_tesoreria',
          state
        );
        if (response.status === 200) {
          let mensaje = response.data && response.data.mensaje ? response.data.mensaje : '';
          let newArray = [...pagos];
          setErrorRow(mensaje);
          if (mensaje) {
            newArray[index] = {
              ...state,
              validado: false,
              mensaje
            };
            setPagos(newArray);
          } else {
            newArray[index] = {
              ...state,
              validado: true,
              mensaje: null
            };
            setPagos(newArray);
          }
        } else {
          setErrorRow('Error no controlado, favor contactar con soporte')
        }
      } else {
        let newArray = [...pagos];
        newArray[index] = {
          ...state,
          validado: true,
          mensaje: null
        };
        setPagos(newArray);
        setErrorRow('');
      }
    } catch (error) {
      console.log(error)
      setErrorRow('Error no controlado, favor contactar con soporte')
    }

  }

  return (
    <TableRow
      style={{
        border: '1px solid blue',
      }}
    >
      {/*Nro Despacho */}
      <TableCell sx={{ p: 0.2, width: 100 }} style={errorRow ? errorRowStyle[0] : {}}>
        <Input
          id={`numeroDespacho${pago.key}`}
          type='text'
          disableUnderline
          sx={sxInputMui}
          value={state.numero_despacho}
          style={errorValidacion && errorValidacion.numero_despacho ? styleValidacion : bordeRojo}
          onKeyPress={tipeoSoloNumero}
          onKeyDown={e => handlerEnter(
            e,
            (despacho2000 || despachoEspecial)
              ? `clienteInput${pago.key}`
              : `tipoSolicitudInput${pago.key}`
            , true
          )}
          onChange={(e) => handleChange('numero_despacho', e.target.value)}
        //onBlur={()=> handleValidacionDetalle()}
        />
      </TableCell>
      {/* Cliente */}
      <TableCell sx={{ width: 220, p: 0.2 }} style={errorRow ? errorRowStyle[1] : {}}>
        {(despacho2000 && !loadingClientes) &&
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
                style={errorValidacion && errorValidacion.nombreCliente ? styleValidacion : {}}
              />
            )}
          //onBlur={()=> handleValidacionDetalle()}
          />
        }

        {(despachoEspecial && !despacho2000 && !loadingClientes) &&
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
                style={errorValidacion && errorValidacion.nombreCliente ? styleValidacion : {}}
              />
            )}
          //onBlur={()=> handleValidacionDetalle()}
          />
        }

        {(!despachoEspecial && !despacho2000 && !loadingClientes) &&
          <Input
            type='text'
            disabled
            disableUnderline
            placeholder='&#10094; Ingrese Despacho'
            sx={sxInputMui}
            value={state.nombreCliente}
            style={errorValidacion && errorValidacion.nombreCliente ? styleValidacion : bordeRojo}
          //onBlur={()=> handleValidacionDetalle()}
          />
        }

        {loadingClientes && <CircularProgress size={'2rem'} />}
      </TableCell>
      {/* Concepto */}
      <TableCell sx={{ p: 0.2, width: 220 }} style={errorRow ? errorRowStyle[1] : {}}>
        <Autocomplete
          id={`tipoSolicitudInput${pago.key}`}
          onKeyDown={e => handlerEnter(e, `codigoFacturaInput${pago.key}`)}
          options={tipoSolicitud}
          getOptionLabel={option => option.valor}
          inputValue={state.tipo_solicitud}
          renderInput={params => (
            <TextField {...params}
              // color='success'
              variant='outlined'
              size='small'
              style={errorValidacion && errorValidacion.tipo_solicitud ? styleValidacion : {}}
            />
          )}
          onChange={(_, value) => handleChange('tipo_solicitud', value)}
        //onBlur={()=> handleValidacionDetalle()}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 220 }} style={errorRow ? errorRowStyle[1] : {}}>
        <Autocomplete
          id={`codigoFacturaInput${pago.key}`}
          onKeyDown={e => handlerEnter(e, `nroFacturaInput${pago.key}`)}
          options={codigoFactura}
          getOptionLabel={option => option.valor}
          inputValue={state.cod_factura}
          renderInput={params => (
            <TextField {...params}
              // color='success'
              variant='outlined'
              size='small'
              style={errorValidacion && errorValidacion.cod_factura ? styleValidacion : {}} />
          )}
          onChange={(_, value) => handleChange('cod_factura', value)}
        //onBlur={()=> handleValidacionDetalle()}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 160 }} style={errorRow ? errorRowStyle[1] : {}}>
        <Input
          type='text'
          id={`nroFacturaInput${pago.key}`}
          onKeyDown={e => handlerEnter(e, `fechaFacturaInput${pago.key}`, false, true)}
          disableUnderline
          sx={sxInputMui}
          value={state.num_factura}
          onKeyPress={tipeoSoloNumero}
          onChange={e => handleChange('num_factura', e.target.value)}
          style={errorValidacion && errorValidacion.num_factura ? styleValidacion : {}}
        //onBlur={()=> handleValidacionDetalle()}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 160 }} style={errorRow ? errorRowStyle[1] : {}}>
        <TextField
          type='date'
          size='small'
          id={`fechaFacturaInput${pago.key}`}
          value={toDateInputValue(state.fecha_factura)}
          onChange={e => handleChange('fecha_factura', e.target.value)}
          inputRef={fechaFactRef}
          error={errorFechaFactura}
          onKeyDown={e => handlerEnter(e, `montoParcialInput${pago.key}`)}
          style={errorValidacion && errorValidacion.fecha_factura ? styleValidacion : {}}
          InputLabelProps={{ shrink: true }}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: 160 }} style={errorRow ? errorRowStyle[1] : {}}>
        <Input
          id={`montoParcialInput${pago.key}`}
          // onKeyDown={e => e.keyCode === 13 && setIrConfirmar(true)}
          type='text'
          disableUnderline
          sx={sxInputMui}
          inputRef={montoRef}
          value={removeNonNumeric(state.monto)}
          onChange={e => handleChange('monto', e.target.value)}
          style={errorValidacion && errorValidacion.monto ? styleValidacion : {}}
        />
      </TableCell>
      <TableCell sx={{ p: 0.2, width: '1vw' }} style={errorRow ? errorRowStyle[1] : {}}>
        {state.documento
          ?
          <Chip
            color='primary'
            id={`seeImage${pago.key}`}
            sx={{ ml: 1, color: '#FFF', width: 70, fontWeight: 'bold' }}
            label='Ver'
            onClick={handleShowDocumento}
            deleteIcon={<HighlightOffIcon />}
            onDelete={eliminarDocumento}
          />
          :
          <UploadDocument toggler={openModal} setToggler={setOpenModal} fn={uploadFile} validacion={errorValidacion ? true : false} factura={state.num_factura ? false : true} />
          // <Button
          //   component='label'
          //   variant='contained'
          //   color='success'
          //   id={`uploadImage${index}`}
          //   sx={{ml: 1, color: '#FFF'}}
          //   disabled={state.documento && true}
          // >
          //   <BackupIcon/>
          //   <input
          //     hidden
          //     type='file'
          //     accept=".pdf,.doc,.docx,.xml,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          //     onChange={e => uploadFile(e.target.files[0])}
          //   />
          // </Button>
        }
      </TableCell>
      <TableCell sx={{ padding: 0, width: '1vw' }} style={errorRow ? errorRowStyle[1] : {}}>
        <LightTooltipComponent
          title='Elimina la fila completa.'
          children={
            <IconButton onClick={handleDelete}>
              <Delete
                sx={{ cursor: 'pointer', marginLeft: 'auto', marginRight: 'auto' }}
                color='error'
              />
            </IconButton>
          }
        />
      </TableCell>
      {
        validacion && validacion.idx == index &&
        <TableCell sx={{ padding: 0, width: '1vw' }} style={errorRow ? errorRowStyle[2] : {}}>
          <LightTooltipComponent
            title={validacion.message}
            children={
              <WarningIcon color='error' />
            }
          />
        </TableCell>
      }
      <TableCell sx={{ padding: 0, width: '1vw' }} style={errorRow ? errorRowStyle[2] : {}}>
        {
          errorRow &&
          <LightTooltipComponent
            title={errorRow}
            children={
              <WarningIcon color='error' />
            }
          />
        }
      </TableCell>
    </TableRow>
  );
}

export default RowPago;


