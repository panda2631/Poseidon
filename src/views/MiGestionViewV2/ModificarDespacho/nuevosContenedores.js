import React, { useState } from 'react';

import {
  Grid,
  TableCell,
  TableRow, InputBase, Button, TextField,
} from '@mui/material';
import { makeStyles, withStyles } from '@/utils/makeStylesCompat';
import tenant from '@/tenants';
import FileCopyOutlinedIcon from '@mui/icons-material/FileCopyOutlined';

import { alpha } from '@mui/material/styles';
import clienteAxios from '@/config/axios';
import imgDelete from '../../../icons/MiGestion/icono-delete.svg';
import { toDateInputValue, toTimeInputValue } from '@/utils/dateInput';


const ColorButtonDelete = withStyles(() => ({
  root: {
    boxShadow: "0px 3px 1px -2px rgb(0 0 0 / 20%), 0px 2px 2px 0px rgb(0 0 0 / 14%), 0px 1px 5px 0px rgb(0 0 0 / 12%)",
    background: '#FFF',
    border: 'none',

    paddingRight: 0,
    paddingLeft: 0,
    paddingTop: "8px !important",
    "&:hover": {
      background: '#e6e9ec',
      border: 'none',
    },
  },
}))(Button);

export const GreyInputModificarDespacho = withStyles((theme) => ({
  input: {
    padding: '4px 10px',
    border: 'none',
    backgroundColor: 'rgba(145, 158, 171, 0.24)',
    borderRadius: '8px',
    fontSize: '14px',
    width: '110px',
    '&:focus': {
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
      borderColor: theme.palette.primary.main,
    },
  }
}))(InputBase);

const useStyles = makeStyles((theme) => ({

  col: {
    [theme.breakpoints.down('md')]: {
      marginTop: "16px"
    },
    [theme.breakpoints.up('md')]: {
      marginLeft: "16px"
    },
  },
  buttons: {
    [theme.breakpoints.down('lg')]: {
      margin: "16px 0"
    }
  },
  yellowBack: {
    background: "#FFF1C6",
    borderRadius: "20px",
  },
  blueBack: {
    background: "#EFFBFF !important",
  },
  greyBack: {
    background: "#E6E9EC",
    marginTop: "20px !important",
  },
  root: {
    '& > *': {
      borderBottom: 'unset',
    },
  },
  buttonSave: {
    background: "#00AB55",
    color: "#FFFFFF",
    marginLeft: 10,
    height: 32,
  },
  disabledBtn: {
    backgroundColor: "grey",
  },
  imageIcon: {
    heigth: 15,
    width: 15,
  },
  datePicker: {
    backgroundColor: '#919eab3d',
    borderRadius: '8px',
    padding: '4px 10px',
    fontSize: '14px',
    border: 'none',
    width: '110px',
    '&:focus': {
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
      borderColor: theme.palette.primary.main,
    },

  },
}))

const FilaContenedor = ({ contenedorNuevo, despachosLlega, containersArray, setErrorValidar, setContenedorExiste, indice, setContenedoresNuevos, llegaSetBool, llegaBool, setNuevosContainers, nuevosContainers }) => {
  const classes = useStyles();
  const [errorValidaHijo, setErrorValidaHijo] = useState(false);
  const [bool, setBool] = useState(false);
  const handleChangeContainer = async (element) => {
    let count = 0;
    if (element.target.name === "numero") {
      await validaContainer(element.target.value).then((result) => {
        if (result === false && element.target.value.length > 0) {
          setErrorValidar(true);
          setErrorValidaHijo(true);
        }
        else {
          setErrorValidar(false);
          setErrorValidaHijo(false);
          despachosLlega && despachosLlega[0].containers.forEach((data) => {
            if (data.numero === element.target.value) {
              setContenedorExiste(true);
              setErrorValidar(true);
              setErrorValidaHijo(true);
            }
            else {
              setContenedorExiste(false);
              setErrorValidar(false);
              setErrorValidaHijo(false);
            }
          })
          containersArray.length > 1 && containersArray.forEach((data) => {
            if (data.numero === element.target.value && element.target.value.length > 0) {
              count = count + 1;
              if (count > 1) {
                setContenedorExiste(true);
                setErrorValidar(true);
                setErrorValidaHijo(true);
              }
              else if (count <= 1) {
                setContenedorExiste(false);
                setErrorValidar(false);
                setErrorValidaHijo(false);
              }
            }
          })
        }
      })
    }
  }

  const deleteFromArray = (index) => {

    let arr = containersArray;
    arr = arr.filter((c, i) => i !== index);
    setContenedoresNuevos(arr);

  }

  const validaContainer = async (numContainer) => {

    try {
      let respBool = await clienteAxios.post('/despachos/validar_container', { numero: numContainer });
      let dataBool = respBool.data.validacion;
      let bandera = false;

      if (dataBool === true) {
        bandera = true;
      }
      else {
        bandera = false;
      }

      return bandera;

    } catch (error) {
      return false;
    }
  }

  const copyData = (data) => {
    let obj = { ...data }
    delete obj._id;
    obj.numero = undefined;
    let containers = nuevosContainers;
    containers.push(obj);
    llegaSetBool(!llegaBool);
    setNuevosContainers(containers);
  }

  return (<>
    <TableRow sx={{ borderBottom: '1px solid #EAEDED', }}>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          sx={{ marginLeft: '10px' }}
          style={{ backgroundColor: 'transparent', height: '12px !important' }}
          onChange={(e) => {
            handleChangeContainer(e);
            let objContainer = contenedorNuevo;
            objContainer.numero = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;

            // setContenedoresHijos(arrays);

          }}
          className={errorValidaHijo ? "errorBackGeneric" : ""}
          name="numero"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          sx={{ width: '50px' }}
          style={{ backgroundColor: 'transparent', height: '12px !important' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.bulto = e.target.value;
            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);
            // setContenedoresHijos(arrayContainer);

          }}
          value={contenedorNuevo.bulto}
          className="txtFieldModifyDesp"
          name="bulto"
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          sx={{ width: '50px' }}
          style={{ backgroundColor: 'transparent', height: '12px !important' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.dato = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);

          }}
          value={contenedorNuevo.dato}
          className="txtFieldModifyDesp"
          name="dato"
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          sx={{ width: '90px' }}
          style={{ backgroundColor: 'transparent', height: '12px !important' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.peso = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);

          }}
          className="txtFieldModifyDesp"
          value={contenedorNuevo.peso}
          name="peso"
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          style={{ backgroundColor: 'transparent', height: '12px !important' }}
          sx={{ width: '90px' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.guia = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);;

          }}
          className="txtFieldModifyDesp"
          value={contenedorNuevo.guia}
          name="guia"
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          style={{ backgroundColor: 'transparent', height: '12px !important' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.devolucion_vacio = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);

          }}
          value={contenedorNuevo.devolucion_vacio}
          className="txtFieldModifyDesp"
          name="devolucion_vacio"
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          sx={{ width: '75px' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.tarjeton = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);

          }}
          value={contenedorNuevo.tarjeton}
          name="tarjeton"
          ize="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <Grid container justify="space-around">
          <TextField
            type="date"
            size="small"
            className={classes.datePicker}
            sx={{ width: '140px', cursor: 'pointer' }}
            value={toDateInputValue(contenedorNuevo.fecha_retiro)}
            onChange={(e) => {
              let objContainer = contenedorNuevo;
              objContainer.fecha_retiro = e.target.value;
              let arrays = containersArray;
              arrays[indice] = objContainer;
              setBool(!bool);
            }}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <Grid container justify="space-around">
          <TextField
            type="time"
            size="small"
            className={classes.datePicker}
            sx={{ width: '110px', cursor: 'pointer' }}
            value={toTimeInputValue(contenedorNuevo.hora_retiro)}
            onChange={(e) => {
              let objContainer = contenedorNuevo;
              objContainer.hora_retiro = e.target.value;

              let arrays = containersArray;
              arrays[indice] = objContainer;

              setBool(!bool);
            }}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.maquina = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;
            llegaSetBool(!llegaBool);

          }}
          value={contenedorNuevo.maquina}
          sx={{ width: '50px' }}
          name="maquina"
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }}>
        <GreyInputModificarDespacho
          sx={{ width: '75px' }}
          onChange={(e) => {

            let objContainer = contenedorNuevo;
            objContainer.eje = e.target.value;

            let arrays = containersArray;
            arrays[indice] = objContainer;

            llegaSetBool(!llegaBool);

          }}
          name="eje"
          value={contenedorNuevo.eje}
          size="small"
        />
      </TableCell>
      <TableCell sx={{ padding: '15px 5px!important' }} >
        <ColorButtonDelete
          variant="outlined"
          sx={{ marginRight: '10px' }}
          onClick={() => deleteFromArray(indice)}
        >
          <img className={classes.imageIcon} src={imgDelete} alt="delete" />
        </ColorButtonDelete>
        <ColorButtonDelete
          variant="outlined"
          sx={{ width: '20px' }}
          onClick={() => copyData(contenedorNuevo)}
        >
          <FileCopyOutlinedIcon style={{ color: "#637381", fontSize: "20px" }} />
        </ColorButtonDelete>
      </TableCell>
    </TableRow>
  </>)
}

export default FilaContenedor;
