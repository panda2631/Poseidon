import React, { useState, useEffect } from 'react';
import clienteAxios from '@/config/axios'
import {
  Button, Container, TableBody, FormControl, TableCell, Box, TableContainer, Table, Grid,
  TableHead, TableRow, Select, Typography, InputLabel, InputBase, Tooltip
} from '@mui/material';
import { makeStyles, withStyles } from '@/utils/makeStylesCompat';
import tenant from '@/tenants';
import { removeItemFromArr } from '../../../components/GenericActions';
// import Autocomplete from '@material-ui/lab/Autocomplete';
import { alpha } from '@mui/material/styles';
import FilaContenedor from './nuevosContenedores';
import HeaderContenedores from './headerContenedores';
import ContainerExistentes from './containersExistentes';
import cloneDeep from 'lodash/cloneDeep';
import Page from '@/components/Page';
import NextLink from 'next/link';
import Swal from 'sweetalert2';

// import aforoD from '@/icons/MiGestion/aforoDocumental.svg';
// import aforoF from '@/icons/MiGestion/AforoFisico.svg';
// import caidaP from '@/icons/MiGestion/caidaPiso.svg';
// import sag from '@/icons/MiGestion/SAG.svg'

import iconSeleccionarCarga from '../../../icons/MiGestion/icono-seleccionar-carga.svg';
import Bulto from './bulto';
import { timedSwal } from '@/helpers/swalHelpers';

const rows = ["NÂ° Despacho", "Referencia", "Cliente", "Aduana", "Nave", "ETA Naviera", "Manifiesto", "Almacen", "Transporte"];
const containerRows = ["Contenedor", "Bulto", "Dato", "Peso", "GuÃ­a", "Devol. VacÃ­o", "Tarjeton", "Fecha Retiro", "Hora Retiro", "Maq.", "Eje", "AcciÃ³n"];
const cargaRows = ["Carga suelta", "Tipo Bulto", "Dato", "Peso", "GuÃ­a", "Fecha Retiro", 'Hora Desde', 'Hora Hasta', 'Eje', ''];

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


export const LightTooltip = withStyles((theme) => ({
  tooltip: {
    backgroundColor: '#FFFFFF!important',
    color: 'black',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}))(Tooltip);

export const GreySelectModificarDespacho = withStyles((theme) => ({
  select: {
    padding: '4px 10px',
    border: 'none',
    backgroundColor: '#919eab3d',
    borderRadius: '8px',
    fontSize: '14px',
    width: '110px',
    '&:focus': {
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
      borderColor: theme.palette.primary.main,
    },
  }
}))(Select);


export const GreySelect = withStyles((theme) => ({
  select: {
    padding: '4px 10px',
    border: 'none',
    backgroundColor: '#919eab3d',
    borderRadius: '8px',
    fontSize: '14px',
    '&:focus': {
      boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
      borderColor: theme.palette.primary.main,
    },
  }
}))(Select);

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
  btnDelete: {
    color: "red",
  },
  disabledBtn: {
    backgroundColor: "grey",
    color: "#FFFFFF",
    marginLeft: 10,
    height: 32,
  },
  boxButtons: {
    marginTop: 15
  },
  formControl: {
    minWidth: 130,
    heigth: 20
  },
  containerError: {
    background: "red",
    border: "1px solid red"
  },
  imageIcon: {
    heigth: 15,
    width: 15,
  },
  centerText: {
    textAlign: "center",
    marginBottom: 30,
    color: "#212B36",
    marginTop: 30,
    fontSize: 18,
  },
  headerClass: {
    boxShadow: "0px 2px 6px #D4D4D4",
    backgroundColor: '#FFFFFF',
    padding: '10px 10px',
    marginBottom: '20px',
    borderRadius: '6px',
    width: '100%',
  },
  tableBodyDespachos: {
    boxShadow: "0px 2px 6px #D4D4D4",
    marginBottom: '10px !important',
    borderRadius: '12px !important',
    marginTop: '10px !important',
    padding: '20px 30px',
    width: '100%',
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
  inactiveSvg: {
    filter: "invert(46%) sepia(34%) saturate(224%) hue-rotate(166deg) brightness(89%) contrast(88%)",
  },
  botCheckeds: {
    filter: "invert(63%) sepia(52%) saturate(543%) hue-rotate(17deg) brightness(89%) contrast(94%)"
  },
  sagChecked: {
    filter: "invert(41%) sepia(69%) saturate(2771%) hue-rotate(127deg) brightness(96%) contrast(101%)"
  },
  caidaChecked: {
    filter: "invert(42%) sepia(87%) saturate(1837%) hue-rotate(203deg) brightness(98%) contrast(93%)"
  }
}))

const ColorBtnVolver = withStyles((theme) => ({
  root: {
    background: '#637381',
    color: "#FFFFFF",
    border: 'none',
    height: 32,
    width: 87,

    "&hover": {
      background: '#637381',
      border: 'none'
    }
  }
}))(Button);

const ColorButtonGrey = withStyles((theme) => ({
  root: {
    background: '#637381',
    marginRight: 5,
    border: 'none',
    color: '#FFF',
    width: 109,

    "&:hover": {
      background: '#637381',
      border: 'none'
    },
  },
}))(Button);

const ColorAgregarContenedor = withStyles((theme) => ({
  root: {
    background: '#637381',
    alignItems: "center",
    position: "center",
    marginBottom: 15,
    marginLeft: 10,
    border: 'none',
    color: '#FFF',
    height: 35,
    width: 180,

    "&:hover": {
      background: '#637381',
      border: 'none',
    },
  },
}))(Button);

const ModificarDespacho = () => {
  const classes = useStyles();
  const [isContainerExists, setIsContainerExists] = useState(false);
  const [errorTitulo, setErrorTitulo] = useState(false);
  // const [disableRevision, setDisableRevision] = useState(false);
  const [bool, setBool] = useState(false);
  const [nuevosContainers, setNuevosContainers] = useState([]);
  const [despachos, setDespachos] = useState([]);
  const { numero_despacho } = useParams();
  const [bultos, setBultos] = useState([]);
  const [checkPreAvisado, setCheckPreAvisado,] = useState(false);
  const [checkAlmacen, setCheckAlmacen] = useState(false);
  const [checkAvisado, setCheckAvisado] = useState(false);
  // const [revision, setRevision] = useState(undefined);

  const [typeLoad, setTypeLoad] = useState({
    carga_maritima: "",
  });
  const { carga_maritima } = typeLoad;

  const [despachoEdit, setDespachoEdit] = useState([
    {
      numero: "",
      bulto: "",
      dato: "",
      peso: "",
      guia: "",
      almacen: "",
      transporte: "",
      tarjeton: "",
      devolucion_vacio: "",
      condicion: "",
      fecha_retiro: "",
      maquina: "",
      eje: "",
    }
  ]
  );

  useEffect(() => {
    const consultaApi = async () => {
      const response = await clienteAxios.post(
        `/despachos/operador/${tenant.api.operatorId}/search_by`,
        { numero_despacho: numero_despacho },

      );
      let data = response.data;
      let containers = data[0].containers;
      data[0].containers = containers;
      // setRevision(data[0].revision)
      setDespachos(data);
      setDespachoEdit(response.data[0].containers.length > 0 ? response.data[0].containers : []);
      setTypeLoad({ carga_maritima: data[0].carga_maritima });
      setCheckAlmacen(data[0].registrado);
      setCheckPreAvisado(data[0].pre_avisado);
      setCheckAvisado(data[0].avisado);
      if (data[0].bultos && Array.isArray(data[0].bultos)) {
        setBultos(data[0].bultos)
      }
    }
    consultaApi();
  }, [numero_despacho]);

  const handleAgregarNuevoContenedor = () => {
    let newContainer = {
      numero: "",
      bulto: "",
      dato: "",
      peso: "",
      guia: "",
      almacen: "",
      transporte: "",
      tarjeton: "",
      devolucion_vacio: "",
      condicion: "",
      fecha_retiro: "",
      maquina: "",
      eje: "",
    }
    let nA = nuevosContainers;
    nA.push(newContainer)
    let copia = cloneDeep(nA)
    setNuevosContainers(copia);
    setBool(!bool)
  }

  const handleChangeTipoCarga = async (nombre, valor) => {
    setTypeLoad({ ...typeLoad, [nombre]: valor });
    let objeto = {
      id: { numero_despacho: numero_despacho },
      changes: { carga_maritima: valor }
    };
    await clienteAxios.put(
      '/despachos',
      objeto,

    );
  };

  const handleSubmitCheckAlmacen = async (nombre) => {
    if (nombre === "registrado") {
      if (!checkAlmacen) {
        let objeto = {
          id: { numero_despacho: numero_despacho },
          changes: { registrado: true }
        };
        await clienteAxios.put(
          '/despachos',
          objeto,
  
        );
        setCheckAlmacen(true);
      }
      else {
        let objeto = {
          id: { numero_despacho: numero_despacho },
          changes: { registrado: false }
        };
        await clienteAxios.put(
          '/despachos',
          objeto,
  
        );
        setCheckAlmacen(false);
      }
    }
    if (nombre === "pre-avisado") {
      if (!checkPreAvisado) {
        let objeto = {
          id: { numero_despacho: numero_despacho },
          changes: { pre_avisado: true }
        };
        await clienteAxios.put(
          '/despachos',
          objeto,
  
        );
        setCheckPreAvisado(true);
      }
      else {
        let objeto = {
          id: { numero_despacho: numero_despacho },
          changes: { pre_avisado: false }
        };
        await clienteAxios.put(
          '/despachos',
          objeto,
  
        );
        setCheckPreAvisado(false);
      }
    }

    if (nombre === "avisado") {
      if (!checkAvisado) {
        let objeto = {
          id: { numero_despacho: numero_despacho },
          changes: { avisado: true }
        };
        await clienteAxios.put(
          '/despachos',
          objeto,
  
        );
        setCheckAvisado(true);
      }
      else {
        let objeto = {
          id: { numero_despacho: numero_despacho },
          changes: { avisado: false }
        };
        await clienteAxios.put(
          '/despachos',
          objeto,
  
        );
        setCheckAvisado(false);
      }
    }
  }

  const handleSubmit = async () => {
    try {
      let formatNewContainers = nuevosContainers;
      if (!isContainerExists) {
        let despachosEnvia = despachoEdit && despachoEdit.length > 0 ? despachoEdit.concat(formatNewContainers) : formatNewContainers
        let arrayClean = [];
        despachosEnvia.map(async (data, i) => {
          if (data.numero === "" || data.numero === undefined || data.numero === null || data.numero.length <= 0 && i !== -1) {
            arrayClean = await removeItemFromArr(despachosEnvia, data.numero)
          }
          else {
            arrayClean.push(data);
          }
        })
        await clienteAxios.put(
          `/despachos/operador/${tenant.api.operatorId}/replace_container`,
          { numero_despacho: numero_despacho, containers: arrayClean },
  
        );
        setNuevosContainers([]);
        // setDespachoEdit(contenedores);
      }
      let timerInterval;
      Swal.fire({
        icon: "success",
        title: "Â¡Guardado!",
        text: "Contenedor registrado satisfactoriamente.",
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false,
        willOpen: () => {
          Swal.showLoading();
          timerInterval = setInterval(() => {
            const content = Swal.getContent();
            if (content) {
              const b = content.querySelector("b");
              if (b) {
                b.textContent = Swal.getTimerLeft();
              }
            }
          }, 100);
        },
        willClose: () => {
          clearInterval(timerInterval);
        },
      })
        .then((result) => {
          if (result) window.location.reload();
        });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "OcurriÃ³ un error inesperado, reintenta.",
      });
      return error;
    }
  }

  const askFirstCheckbox = (nombreCheck) => {
    Swal.fire({
      title: "Â¿Desea continuar?",
      text: `El estado de ${nombreCheck} se cambiarÃ¡`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#5373EA",
      confirmButtonText: "Continuar",
      cancelButtonColor: "#d33",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        handleSubmitCheckAlmacen(nombreCheck);
      }
    });
  };

  const askFirstTipoDeCarga = (name, valor) => {
    Swal.fire({
      title: `Â¿Desea cambiar el tipo de carga a ${valor === "" ? "NingÃºn" : valor}?`,
      //   text: "El estado del registro se cambiarÃ¡.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#5373EA",
      confirmButtonText: "Si",
      cancelButtonColor: "#d33",
      cancelButtonText: "No",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        handleChangeTipoCarga(name, valor);
      }
    });
  };

  //971331
  // const handleChange = async (value, name) => {
  //     setDisableRevision(true);
  //     let rv = revision;
  //     rv[name] = value;
  //     setRevision({ ...revision, [name]: value });
  //     let obj = {
  //         id: {
  //             numero_despacho
  //         },
  //         changes: {
  //             revision: rv
  //         }
  //     };

  //     let response = await clienteAxios.put('/despachos', obj)

  //     if (response.status === 200) {
  //         setDisableRevision(false);
  //     }

  // }

  const handleCheckBulto = () => {
    if (!bultos || (Array.isArray(bultos) && bultos.length < 1)) {
      let newBulto = {
        cantidad: undefined,
        tipo: undefined,
        dato: undefined,
        peso: undefined,
        guia: undefined,
        fecha_retiro: new Date(),
        hora_desde: new Date(),
        hora_hasta: new Date(),
        eje: undefined,
        almacen: undefined,
        transporte: undefined,
      }
      let newBultos = bultos;
      newBultos.push(newBulto);
      setBultos(newBultos);
      setBool(!bool);
    }
  }

  const handleSubmitBultos = async () => {
    let obj = {
      id: { numero_despacho },
      changes: { bultos }
    }
    try {
      let response = await clienteAxios.put('/despachos', obj)
      if (response.status === 200) {
        timedSwal("success", "Â¡Perfecto!", "Bultos actualizados satisfactoriamente.")
        let bultos = response.data.data.bultos;
        setBultos(bultos);
      }
      else {
        timedSwal("error", "Woops..", "OcurrÃ­o un error al eliminar el bulto seleccionado, por favor reintenta.")
      }
    } catch (error) {
      timedSwal("error", "Woops..", "OcurrÃ­o un error al eliminar el bulto seleccionado, por favor reintenta.")
    }
  }

  return (
      <Page title={`Modificar Despacho | ${tenant.texts.appName}`} >
      <Container maxWidth="xl" >
        <Grid
          container
          direction="row"
          sx={{
            backgroundColor: '#FFFFFF',
            boxShadow: "0px 2px 6px #D4D4D4",
            width: '100%',
            borderRadius: '6px',
            padding: '10px 20px',
            marginBottom: '10px'
          }}
        >
          <Grid item xs={3} md={3} lg={2} my="auto">
            <Typography style={{ marginRight: 15, display: 'inline' }} >BL</Typography>
            <GreyInputModificarDespacho
              type="text" variant="outlined"
              id="txtNumeroDespacho"
              value={despachos[0] ? despachos[0].bill_of_lading : ""}
              disabled
            />
          </Grid>
          <Grid item xs={3} md={3} lg={3} my="auto">
            <Typography style={{ marginRight: 15, display: 'inline' }} >Tipo de Carga</Typography>

            <FormControl variant="outlined" className={classes.formControl}>
              <InputLabel htmlFor="outlined-age-native-simple"></InputLabel>
              <GreySelectModificarDespacho
                native
                value={typeLoad.carga_maritima}
                onChange={(e) => askFirstTipoDeCarga(e.target.name, e.target.value)}
                //   defaultValue={despachos[0] ? despachos[0].carga_maritima : ""}
                //   label="Age"
                inputProps={{
                  name: 'carga_maritima',
                  id: 'outlined-age-native-simple',
                }}
              >
                <option value={""}>NingÃºn</option>
                <option value={"FCL"}>FCL</option>
                <option value={"LCL"}>LCL</option>
              </GreySelectModificarDespacho>
            </FormControl>
          </Grid>
          {/* {
                        revision &&
                        <Grid item lg={3} my="auto">
                            <Typography style={{ marginRight: 15, display: 'inline' }} >RevisiÃ³n</Typography>
                            <LightTooltip title="Aforo Documental" placement="top">
                                <FormControlLabel
                                    my="auto"
                                    control={<Checkbox disabled={disableRevision} onChange={(target, checked) => handleChange(checked, "aforo_documental")} checked={revision.aforo_documental} />}
                                    label={<img src={aforoD} className={revision.aforo_documental === true ? classes.botCheckeds : classes.inactiveSvg} alt='aforoD' width='20px' style={{ display: 'inline', marginTop: '6px' }} />}
                                    labelPlacement="start"
                                />
                            </LightTooltip>
                            <LightTooltip title="Aforo Fisico" placement="top">
                                <FormControlLabel
                                    my="auto"
                                    control={<Checkbox disabled={disableRevision} onChange={(target, checked) => handleChange(checked, "aforo_fisico")} checked={revision.aforo_fisico} />}
                                    label={<img src={aforoF} className={revision.aforo_fisico === true ? classes.botCheckeds : classes.inactiveSvg} alt='aforoF' width='20px' style={{ display: 'inline', marginTop: '6px', marginLeft: '10px' }} />}
                                    labelPlacement="start"
                                />
                            </LightTooltip>
                            <LightTooltip title="SAG" placement="top">
                                <FormControlLabel
                                    my="auto"
                                    control={<Checkbox disabled={disableRevision} onChange={(target, checked) => handleChange(checked, "sag")} checked={revision.sag} />}
                                    label={<img src={sag} className={revision.sag === true ? classes.sagChecked : classes.inactiveSvg} alt='sag' width='20px' style={{ display: 'inline', marginTop: '6px', marginLeft: '10px' }} />}
                                    labelPlacement="start"
                                />
                            </LightTooltip>
                            <LightTooltip title="Caida Piso" placement="top">
                                <FormControlLabel
                                    my="auto"
                                    control={<Checkbox disabled={disableRevision} onChange={(target, checked) => handleChange(checked, "caida_piso")} checked={revision.caida_piso} />}
                                    label={<img src={caidaP} className={revision.caida_piso === true ? classes.caidaChecked : classes.inactiveSvg} alt='caidaP' width='20px' style={{ display: 'inline', marginTop: '6px', marginLeft: '10px' }} />}
                                    labelPlacement="start"
                                />
                            </LightTooltip>
                        </Grid>
                    } */}
          <Grid xs={3} md={3} lg={4} align="right">
            <ColorButtonGrey
              variant="outlined"
              onClick={() => askFirstCheckbox("registrado")}
            >
              Inscrito
            </ColorButtonGrey>
            <ColorButtonGrey
              variant="outlined"
              onClick={() => askFirstCheckbox("pre-avisado")}
            >
              Preavisado
            </ColorButtonGrey>
            <ColorButtonGrey
              variant="outlined"
              onClick={() => askFirstCheckbox("avisado")}
            >
              Avisado
            </ColorButtonGrey>

          </Grid>
        </Grid>
        <Grid
          container
          sx={{
            backgroundColor: '#FFFFFF',
            boxShadow: "0px 2px 6px #D4D4D4",
            width: '100%',
            borderRadius: '6px',
            padding: '10px 15px',
            marginBottom: '20px'
          }}
        >
          <Grid item xs={12}>
            <TableContainer>
              <Table size="medium">
                <TableHead >
                  <TableRow sx={{ marginBottom: '20px!important' }}>
                    {
                      rows.map((row, index) => (
                        <TableCell
                          style={{ color: "#637381" }}
                          sx={{ textAlign: "center" }}
                          key={index}
                        >
                          {row}
                        </TableCell>
                      ))
                    }
                  </TableRow>
                  <div style={{ marginBottom: '10px' }}></div>
                </TableHead>

                <TableBody sx={{ marginTop: 20 }} >
                  {
                    despachos && despachos.map((data, index) => (
                      <HeaderContenedores
                        sx={{ textAlign: "center" }}
                        despacho={data}
                        tipoCarga={carga_maritima}
                        almacenChecked={checkAlmacen}
                        preAvisadoChecked={checkPreAvisado}
                        avisadoChecked={checkAvisado}
                        key={index}
                        hover
                      />
                    ))
                  }
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
        <Grid
          container
          sx={{
            backgroundColor: '#FFFFFF',
            boxShadow: "0px 2px 6px #D4D4D4",
            width: '100%',
            borderRadius: '6px',
            padding: '20px 10px',
            marginBottom: '10px'
          }}
        >
          {carga_maritima === "FCL" ?
            <Grid container direction="row-reverse">
              <ColorAgregarContenedor
                variant="outlined"
                onClick={handleAgregarNuevoContenedor}
                disabled={errorTitulo && true}
              >
                Agregar contenedor
              </ColorAgregarContenedor>
            </Grid> : (carga_maritima === "LCL" ?
              <Grid container direction="row-reverse">
                <ColorAgregarContenedor
                  variant="outlined"
                  disabled={Array.isArray(bultos) && bultos.length > 0}
                  onClick={handleCheckBulto}
                >
                  Agregar carga
                </ColorAgregarContenedor>
              </Grid>
              : undefined)}
          <TableContainer>
            <Table size="medium">
              {/* error al agregar contenedores */}
              {carga_maritima === undefined ?
                <Box>
                  <img src={iconSeleccionarCarga} style={{ marginLeft: "auto", marginRight: "auto" }} alt="icono barco" />

                  {!carga_maritima
                    ?
                    <h5 className={classes.centerText} >
                      Selecciona el tipo de carga para <br />poder desplegar la informaciÃ³n
                    </h5>
                    :
                    <h5 className={classes.centerText} >
                      No hay contenedores asociados, favor agrega un nuevo contenedor
                    </h5>
                  }
                </Box>
                :
                (carga_maritima === "FCL" ? (<>
                  <TableHead>
                    <TableRow>
                      {
                        containerRows.map((row, index) => (
                          <TableCell
                            style={{ color: "#637381" }}
                            sx={{ textAlign: "left" }}
                            key={index}
                          >
                            {row}
                          </TableCell>
                        ))
                      }
                    </TableRow>
                  </TableHead>
                  <TableBody >

                    {despachos && despachos.length > 0 && despachos[0].containers ? despachoEdit.map((data, index) => {

                      if (data) {

                        return (<ContainerExistentes
                          key={index}
                          setNuevosContainers={setNuevosContainers}
                          nuevosContainers={nuevosContainers}
                          numeroDespacho={numero_despacho}
                          data={data}
                          indice={index}
                          despachosLlega={despachos}
                          despachosEditLlega={despachoEdit}
                          setDespachosLlega={setDespachos}
                          setDespachoEditLlega={setDespachoEdit}
                          llegaSetBool={setBool}
                          llegaBool={bool}
                        />)

                      } else {
                        return false;
                      }

                    })
                      : false
                    }

                    {
                      nuevosContainers.map((data, index) => (

                        <FilaContenedor
                          key={index}
                          contenedorNuevo={data}
                          despachosLlega={despachos}
                          setContenedoresNuevos={setNuevosContainers}
                          containersArray={nuevosContainers}
                          setErrorValidar={setErrorTitulo}
                          setContenedorExiste={setIsContainerExists}
                          indice={index}
                          setNuevosContainers={setNuevosContainers}
                          nuevosContainers={nuevosContainers}
                          llegaSetBool={setBool}
                          llegaBool={bool}
                        />
                      ))
                    }

                  </TableBody>
                </>
                )
                  : (<>
                    <TableHead>
                      <TableRow>

                        {
                          cargaRows.map((row, index) => (
                            <TableCell
                              style={{ color: "#637381" }}
                              sx={{ textAlign: "left" }}
                              key={index}

                            >
                              {row}
                            </TableCell>
                          ))
                        }
                      </TableRow>
                      {
                        bultos && Array.isArray(bultos) && bultos.length > 0 &&
                        bultos.map((bulto, idx) =>
                          <Bulto key={bulto._id || idx} bulto={bulto} bultos={bultos} setBultos={setBultos} indice={idx} numero_despacho={numero_despacho} setBool={setBool} bool={bool} />
                        )
                      }
                    </TableHead>

                  </>
                  ))}

            </Table>

          </TableContainer>


          <Grid container className={classes.boxButtons} display="flex" justifyContent="flex-end" >
            <Box>
              <ColorBtnVolver
                variant="outlined"
              >
                <NextLink style={{ color: "#FFF", border: "none", textDecoration: "none" }} href="/mi-gestion">
                  Volver
                </NextLink>
              </ColorBtnVolver>
              {!carga_maritima &&
                <Button variant="outlined" disabled={errorTitulo && true || !carga_maritima} className={errorTitulo ? classes.disabledBtn : classes.buttonSave}>
                  Guardar
                </Button>
              }

              {
                carga_maritima && carga_maritima === "FCL" ?
                  <Button variant="outlined" disabled={errorTitulo && true || !carga_maritima} className={errorTitulo ? classes.disabledBtn : classes.buttonSave}
                    onClick={handleSubmit}
                  >
                    Guardar
                  </Button>
                  : carga_maritima && carga_maritima === "LCL" &&
                  <Button variant="outlined" disabled={errorTitulo && true || !carga_maritima} className={errorTitulo ? classes.disabledBtn : classes.buttonSave}
                    onClick={handleSubmitBultos}
                  >
                    Guardar
                  </Button>
              }

            </Box>
          </Grid>

        </Grid>
      </Container>

    </Page>
  );

}

export default ModificarDespacho;



