import tenant from '@/tenants';
//React
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';

//ConexiÃ³n
import { getDespachosPagados, getAduanas, getClientes, getClientesAsociados, NO_REFRESH } from '@/api';

//Material-ui
import {
  Select,
  Typography,
  FormControl,
  MenuItem,
  Pagination,
  LinearProgress,
  Breadcrumbs,
  Link
} from '@mui/material';

import {
  Container,
  Grid,
  Button,
  TextField,
  Table,
  TableContainer,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  FormControlLabel,
  Checkbox,
  Autocomplete
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { makeStyles } from '@/utils/makeStylesCompat';

//Componentes
import Page from '@/components/Page';
import LoadingScreen from '@/components/LoadingScreen';
import { shadowContainer } from '../../components/containerStyle/index';
import { BodyDespachoTesoreria } from '@/components/Tesoreriav2/BodyDespachoTesoreria';
import { formatearFechaConGuionYYYYMMDD } from '@/components/GenericActions';

//Complementos
import { tesoreria } from '@/utils/headers';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';


//style ----------------------------------------------

const useStyles = makeStyles((theme) => ({
  col: {
    [theme.breakpoints.down('md')]: {
      marginTop: "16px"
    },
    [theme.breakpoints.up('md')]: {
      marginLeft: "16px"
    },
  },
  // buttons: {
  //   [theme.breakpoints.down('lg')]: {
  //     margin: "16px 0"
  //   }
  // },
  buttonsHover: {
    backgroundColor: 'transparent'
  },
  chipListo: {
    backgroundColor: "#e3f8dd",
    color: "#00AB55"
  },
  chipRevision: {
    backgroundColor: "#fff5d7",
    color: "#b78103"
  },
  chipError: {
    backgroundColor: "#ffe2e1",
    color: "#b72136"
  },
  rowOpen: {
    backgroundColor: "#f4f6f8",
  },
  rowBordered: {
    backgroundColor: "#f4f6f8",
  },
  icons: {
    backgroundColor: "#FFFFFF",
    borderRadius: "50%",
    height: "70px",
    width: "70px"
  },
  doingCard: {
    boxShadow: "0px 2px 6px #D4D4D4",
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
  },
  doneCard: {
    backgroundColor: "#00AB55",
    borderRadius: "50%",
    height: "70px",
    width: "70px",
    boxShadow: "0px 2px 6px #D4D4D4",
  },
  doingIcon: {
    backgroundColor: "#FFC107",
    borderRadius: "50%",
    height: "70px",
    width: "70px"
  },
  toDoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "50%",
    height: "70px",
    width: "70px",
    boxShadow: "0px 2px 6px #D4D4D4",
  },
  activeSvg: {
    filter: "invert(100%) sepia(0%) saturate(4%) hue-rotate(257deg) brightness(105%) contrast(100%)",
  },
  done: {
    filter: "invert(100%) sepia(0%) saturate(4%) hue-rotate(257deg) brightness(105%) contrast(100%)"
  },
  toDo: {
    filter: "invert(100%) sepia(91%) saturate(166%) hue-rotate(175deg) brightness(87%) contrast(90%)"
  },
  formControl: {
    backgroundColor: "#CBD1D8",
    borderRadius: "8px",
    marginLeft: "20px",
    width: "120px",
    heigth: 36
  },
  Checkbox: {
    background: "#F4F6F8",
    borderColor: "#F4F6F8",
  },
  buttonFilter: {
    background: "#00AB55",
    color: "#FFFFFF",
    width: "124px",
    height: 32
  },
  buttonExcel: {
    background: "#637381",
    color: "#FFFFFF",
    width: "144px",
    height: 36
  },
  buttonCarga: {
    background: "#00AB55",
    color: "#FFFFFF",
    width: "144px",
    height: 36
  },
  selectGestion: {
    height: 36,
  },
  InputSelect: {
    maxHeight: 24,
  },
  yellowBack: {
    background: "#FFF2CC",
    "&:hover": {
      background: "#FFF7DF  !important",
    }
  },
  blueBack: {
    background: "#CCF3FF  !important",
    "&:hover": {
      background: "#DFF7FF  !important",
    }
  },
  greyBack: {
    background: "#E6E9EC",
    marginTop: "20px !important",
    "&:hover": {
      background: "#EFF1F3  !important",
    }
  },
  sinCargaSelected: {
    background: "#EFF1F3  !important",
  },
  lclSelected: {
    background: "#DFF7FF  !important",
  },
  fclSelected: {
    background: "#FFF7DF  !important",
  },
  inactiveSvg: {
    filter: "invert(46%) sepia(34%) saturate(224%) hue-rotate(166deg) brightness(89%) contrast(88%)",
    opacity: "0.4"
  },
  botCheckeds: {
    filter: "invert(63%) sepia(52%) saturate(543%) hue-rotate(17deg) brightness(89%) contrast(94%)"
  },
  sagChecked: {
    filter: "invert(41%) sepia(69%) saturate(2771%) hue-rotate(127deg) brightness(96%) contrast(101%)"
  },
  caidaChecked: {
    filter: "invert(42%) sepia(87%) saturate(1837%) hue-rotate(203deg) brightness(98%) contrast(93%)"
  },
  rowContainer: {
    borderRadius: '12px !important',
    marginTop: 20,
    border: "1px solid #f4f6f8",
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
  sinCarga: {
    border: `1px solid #EAEDED`
  }

}));

//style ----------------------------------------------


const Tesoreria = () => {
  const { _id: idUsuarioLogeado } = getUsuarioLogeado

  const [numeroDespacho, setNumeroDespacho] = useState(undefined);
  const pageItems = [10, 25, 50, 100];
  const [rowPerPage, setRowPerPage] = useState(50);
  const [page, setPage] = useState(1);

  const classes = useStyles();
  const [numeroError] = useState(false);
  const { data: aduanas } = useQuery('Aduanas', getAduanas, NO_REFRESH);
  // const { data: clientes } = useQuery('Clientes', getClientes, NO_REFRESH);
  const { data: clientes } = useQuery('Clientes', () => getClientesAsociados(idUsuarioLogeado), NO_REFRESH);

  let uniqueClientes = clientes?.filter((item, i, ar) => ar.indexOf(item) === i)

  const fechaHoy = new Date();

  const [params, setParams] = useState({
    considerar_todos: true,
    considerar_pagados: false,
    considerar_pendientes_pago: false,
    limit: 50,
    skip: 0,
    numero_despacho: undefined,
    sort_fecha_aceptacion: -1,
    aduana: [],
    nombre_cliente: undefined,
    fechaDesde: '',
    fechaHasta: formatearFechaConGuionYYYYMMDD(fechaHoy),
    id_usuario: idUsuarioLogeado
  });

  const [dataDespachosPagados, setDataDespachosPagados] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoading] = useState(false);


  useEffect(() => {
    const obtenerDespachos = async () => {
      setIsFetching(true);
      const res = await getDespachosPagados(params);
      if (res.status === 200) {
        const despachosPagados = res
        setIsFetching(false);
        setDataDespachosPagados(despachosPagados);
      }
    }
    obtenerDespachos();
  }, [params]);


  const [ordenarPor, setOrdenarPor] = useState("");
  const [orden, setOrden] = useState("asc");

  const setSorted = (nombre) => (event) => {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);
    setParams((p) => {
      if (nombre === 'sort_despacho') {
        delete p.sort_cliente;
        delete p.sort_fecha_aceptacion;
        delete p.sort_estado_pago_derecho;
        delete p.sort_fecha_pago;
      } else if (nombre === 'sort_cliente') {
        delete p.sort_despacho;
        delete p.sort_fecha_aceptacion;
        delete p.sort_fecha_pago;
        delete p.sort_estado_pago_derecho;
      } else if (nombre === 'sort_fecha_aceptacion') {
        delete p.sort_despacho;
        delete p.sort_cliente;
        delete p.sort_fecha_pago;
        delete p.sort_estado_pago_derecho;
      } else if (nombre === 'sort_fecha_pago') {
        delete p.sort_despacho;
        delete p.sort_cliente;
        delete p.sort_fecha_aceptacion;
        delete p.sort_estado_pago_derecho;
      } else if (nombre === 'sort_estado_pago_derecho') {
        delete p.sort_despacho;
        delete p.sort_cliente;
        delete p.sort_fecha_aceptacion
        delete p.sort_fecha_pago;
      }
      return ({ ...p, [nombre]: isAsc ? -1 : 1, buscar: true });
    });
  }


  const handleChangeConsiderar = (e) => {
    if (e.target.name === 'considerar_pagados' && e.target.checked) {
      setParams((oldState) => ({
        ...oldState,
        considerar_pagados: true,
        considerar_pendientes_pago: false,
        considerar_todos: !e.target.checked ? true : false,
        skip: 0,
      }));
    }
    else
      if (e.target.name === 'considerar_pendientes_pago' && e.target.checked) {
        setParams((oldState) => ({
          ...oldState,
          considerar_pagados: false,
          considerar_pendientes_pago: true,
          considerar_todos: !e.target.checked ? true : false,
          skip: 0,
        }));
      }
      else
        if (e.target.name === 'considerar_todos' && e.target.checked) {
          setParams((oldState) => ({
            ...oldState,
            considerar_pagados: false,
            considerar_pendientes_pago: false,
            considerar_todos: true,
            skip: 0,
          }));
        }
  }

  const handleChangeNumero = (e) => {
    if (e.target.value.length < 1) {
      setParams((oldState) => ({
        ...oldState,
        considerar_todos: true,
        numero_despacho: undefined,
        considerar_pagados: false,
        considerar_pendientes_pago: false,
        limit: 50,
        skip: 0,
      }))
    }
    setNumeroDespacho(e.target.value.trim());
  }

  const handleBuscarDespacho = () => {
    setParams((oldState) => ({
      ...oldState,
      considerar_todos: true,
      considerar_pagados: false,
      considerar_pendientes_pago: false,
      limit: 1,
      numero_despacho: numeroDespacho,
      skip: 0,
    }));
  }

  const pressEnter = (event) => {
    if (event.keyCode === 13)
      handleBuscarDespacho();
  }

  const handleChangeRowPerPage = (event) => {
    setRowPerPage(event.target.value);
    setPage(1)
    setParams({
      ...params,
      limit: event.target.value,
      skip: 0,
    });
  };

  const handleChangePage = (event, value) => {
    setPage(value);
    setParams((params) => ({
      ...params,
      limit: value * rowPerPage,
      skip: value * rowPerPage - rowPerPage,
    }));
  };

  const handleChangeFiltro = (name, value) => {
    setParams((oldParams) => ({
      ...oldParams,
      [name]: value,
    }));
  }

  if (isLoading === true) return <LoadingScreen />;

  return (
    <>
    <Page title={"TesorerÃ­a | ${tenant?.texts?.appName || 'Agencia'}"}>
      <Container maxWidth="xl">

        <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Pago de clientes</Typography>
        </Breadcrumbs>


        <Grid container sx={{ ...shadowContainer, padding: '24px' }}>

          {/* BUSCAR */}
          <Grid item xs='auto' mb={1} mr={2}>
            <TextField
              onKeyDown={pressEnter}
              onChange={handleChangeNumero}
              name="numero_despacho"
              value={numeroDespacho}
              label="Nro. Despacho"
              type="number"
              size="small"
              variant="outlined"
              sx={{ width: 140 }}
            />
            <Button
              variant="contained"
              sx={{ ml: 1, mt: "2px" }}
              onClick={handleBuscarDespacho}
            >
              Buscar
            </Button>
          </Grid>
          <Grid item xs='auto' sx={{ px: 1 }}>
            <Autocomplete
              multiple
              limitTags={2}
              sx={{ width: '200px' }}
              options={aduanas?.length > 0 && aduanas}
              getOptionLabel={(option) => option}
              renderInput={(params) => <TextField {...params} label='Aduanas' variant='outlined' size='small' />}
              onChange={(event, newValue) => handleChangeFiltro("aduana", newValue)}
            />
          </Grid>
          <Grid item xs="auto">
            <Autocomplete
              sx={{ width: '200px' }}
              value={params.nombre_cliente}
              inputValue={params.nombre_cliente}
              options={uniqueClientes}
              getOptionLabel={(option) => option}
              renderInput={(params) => <TextField {...params} label="Clientes" variant="outlined" size="small" />}
              onChange={(event, newValue) => handleChangeFiltro("nombre_cliente", newValue)}
            />
          </Grid>
          <Grid item xs="auto">
            <TextField
              size='small'
              id='start'
              label={'Fecha desde'}
              type="date"
              sx={{ width: 170, mx: 1 }}
              InputLabelProps={{
                shrink: true,
              }}
              value={params.fechaDesde}
              onChange={(e) => handleChangeFiltro('fechaDesde', e.target.value)}
            >
            </TextField>
          </Grid>
          <Grid item xs="auto">
            <TextField
              size='small'
              id='end'
              label={'Fecha hasta'}
              type="date"
              sx={{ width: 170 }}
              InputLabelProps={{
                shrink: true,
              }}
              value={params.fechaHasta}
              onChange={(e) => handleChangeFiltro('fechaHasta', e.target.value)}
            >
            </TextField>
          </Grid>
          <Grid item xs='auto' sx={{ px: 2 }}>
            <FormControlLabel
              label="Todos"
              control={
                <Checkbox
                  name="considerar_todos"
                  color="primary"
                  checked={params.considerar_todos}
                  onChange={handleChangeConsiderar}
                />
              }
            />
            <FormControlLabel
              label="Pagados"
              control={
                <Checkbox
                  name="considerar_pagados"
                  color="primary"
                  checked={params.considerar_pagados}
                  onChange={handleChangeConsiderar}
                />
              }
            />
            <FormControlLabel
              label="Pendientes"
              control={
                <Checkbox
                  name="considerar_pendientes_pago"
                  color="primary"
                  checked={params.considerar_pendientes_pago}
                  onChange={handleChangeConsiderar}
                />
              }
            />
          </Grid>
          {
            numeroError &&
            <Grid item xs={12} mb={1} mx={3} >
              <Typography sx={{ color: '#FF0000', fontSize: 12 }}>
                * El nÃºmero de despacho debe contener al menos 6 caracteres.
              </Typography>
            </Grid>
          }
        </Grid>

        {/* table */}
        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {isFetching && <LinearProgress />}
            <TableContainer sx={isFetching && { opacity: 0.5 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    {tesoreria &&
                      tesoreria.map(header =>
                        <TableCell key={header.title} {...header.props}>
                          {header.key ?
                            <TableSortLabel
                              active={ordenarPor === header.key}
                              direction={orden}
                              onClick={setSorted(header.key)}
                            >

                              {header.title}
                            </TableSortLabel>
                            :
                            header.title
                          }
                        </TableCell>
                      )
                    }
                  </TableRow>
                </TableHead>
                <BodyDespachoTesoreria despachosPagados={dataDespachosPagados.data} isFetching={isFetching} setIsFetching={setIsFetching} classes={classes} />
              </Table>
              {/* pagination */}
              <Grid
                alignItems={'center'}
                display={'flex'}
                justifyContent={'flex-end'}
                sx={theme => ({
                  borderTop: "1px solid #f4f6f8",
                  display: 'flex',
                  paddingTop: '10px',
                  [theme.breakpoints.down('md')]: {
                    justifyContent: 'center',
                  }
                })
                }
              >
                <Grid
                  alignItems={'center'}
                  sx={theme => ({
                    display: 'flex',
                    [theme.breakpoints.down('md')]: {
                      display: 'none'
                    }
                  })
                  }>
                  <Grid sx={{ display: 'flex', alignItems: 'center' }}>

                    <Typography fontSize={'13px'}>
                      Despachos por pÃ¡gina:
                    </Typography>

                    <FormControl
                      sx={{ m: 1 }}
                      size="small"
                    >
                      <Select
                        id="select-item-page"
                        value={rowPerPage}
                        onChange={handleChangeRowPerPage}
                      >
                        {
                          pageItems.map(pageItem =>
                            <MenuItem key={pageItem} value={pageItem}>{pageItem}</MenuItem>
                          )
                        }
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
                <Pagination
                  boundaryCount={1}
                  count={Math.round((dataDespachosPagados.cantidad_despachos) / rowPerPage)}
                  defaultPage={1}
                  onChange={handleChangePage}
                  page={page}
                  showFirstButton
                  showLastButton
                />
              </Grid>
              {/* pagination */}
            </TableContainer>
          </Grid>
        </Grid>
      </Container>
    </Page>
    </>
  )
}



export default Tesoreria;


