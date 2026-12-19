"use client";

//REACT
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

//COMPONENTES
import { TableHeader } from '@/components/Aforo/TableHeader';
import { RowAforo } from '@/components/Aforo/RowAforo';
import { shadowContainer } from '@/components/containerStyle';
import { PaginacionDespachos } from '@/components/ResumenDespachoV3/PaginacionDespachos';
import Page from '@/components/Page';

import clienteAxios from '@/config/axios';

//CUSTOM HOOKS
import { usePagination } from '@/hooks/usePagination';
import useSort from '@/hooks/NoRetirados/useSort';

import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
//MATERIAL UI
import {
  Grid,
  Chip,
  chipClasses,
  Table,
  TableRow,
  TableCell,
  Tooltip,
  Container,
  TableBody,
  Typography,
  TableContainer,
  LinearProgress,
  Link,
  Paper,
  Breadcrumbs,
  TextField,
  Button,
  InputAdornment,
  IconButton
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import { styled } from '@mui/material/styles';
import { withStyles } from '@/utils/makeStylesCompat';
import useGetAforo from '@/hooks/api/home/useGetAforo';
import { Clear } from '@mui/icons-material';

const AforoView = () => {

  const { nombres, apellidos } = JSON.parse(localStorage.UserLogged)
  const nombreUsuarioLogeado = `${nombres} ${apellidos}`

  const [validacionInput, setValidacionInput] = useState('');
  const { numero_despacho: despacho } = useParams()
  const [cantidad, setCantidad] = useState(100);

  const initialParams = {
    numero_despacho: despacho ?? undefined,
    aforos_confirmados: despacho ? undefined : false,
    limit: cantidad ?? 20,
    skip: 0,
  }

  // initial params
  const [params, setParams] = useState(initialParams);

  const [aforoConfirmados, setAforoConfirmados] = useState(0)
  const [aforoPorConfirmar, setAforoPorConfirmar] = useState(0)


  // fetching data
  const { data, isFetching, fetchData } = useGetAforo(params, setAforoConfirmados, setAforoPorConfirmar);

  // sort
  const { ordenarPor, orden, setSorted } = useSort(setParams);

  // pagination
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  // function actualizarResumenDespacho() {
  //   fetchData()
  // }

  const handleChangeBuscar = (event) => {
    setParams({...params, numero_despacho: event.target.value})
  }

  const handleChangeFilter = (filter) => {
    setParams({...params, aforos_confirmados: filter, numero_despacho: ""})
  }

  useEffect(()=> {
    fetchData();
  },[params.aforos_confirmados])

  const submitBuscar = () => {
    setParams({...params, aforos_confirmados: undefined});
    fetchData();
  }

  const LightTooltip = withStyles((theme) => ({
    tooltip: {
      backgroundColor: '#FFFFFF!important',
      color: 'black',
      boxShadow: theme.shadows[1],
      fontSize: 11,
    },
  }))(Tooltip);

  const PaperOutlined = styled(Paper)({ ...(params.aforos_confirmados === false && { borderWidth: 2, borderColor: 'red' }) });
  const PaperInfo = styled(Paper)({ ...(params.aforos_confirmados === true && { borderWidth: 2, borderColor: '#00AB55' }) });
  const PaperTotal = styled(Paper)({ ...(params.aforos_confirmados === '' && { borderWidth: 2, borderColor: 'gray' }) });
  const ChipAlert = styled(Chip)({ ...(aforoPorConfirmar > 0 && { backgroundColor: 'red', color: 'white' }), marginLeft: 15, padding: 15, ...(aforoPorConfirmar === 0 && { backgroundColor: 'yellow', color: 'blackk' }) });
  const ChipInfo = styled(Chip)({ backgroundColor: '#00AB55', color: 'black', marginLeft: 15, padding: 15 });
  const ChipTotal = styled(Chip)({ backgroundColor: 'lightgray', color: 'black', marginLeft: 15, padding: 15 });

  return (
    <Page title="Aforo | Aforo">
      <Container maxWidth="xl">

        <Grid container sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Grid item xs={'auto'} sx={{ display: 'flex' }}>
            <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
              <Link component={NextLink} underline="hover" color="inherit" href="/">
                Home
              </Link>
              <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Aforo</Typography>
            </Breadcrumbs>
          </Grid>          
        </Grid>

        <Grid container>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 2, flexDirection: 'row' }} xs={12}>
            <Paper sx={{ borderRadius: '8px', padding: '24px' }}>
              <TextField
                sx={{ marginRight: '8px' }}
                // className={classes.input}
                id="outlined-despacho"
                type='number'
                label="Nro. Despacho"
                name='numero_despacho'
                onChange={handleChangeBuscar}
                onKeyPress={(event) => {
                  if(event.target.value == '' && event.key == '0'){
                    event.preventDefault();
                    setValidacionInput('No se puede ingresar un 0 al inicio');
                    return;
                  }
                  if(event.key !== 'Enter'){
                    if (!/[0-9]/.test(event.key)) {
                      event.preventDefault();
                      setValidacionInput('Solo se pueden ingresar nÃºmeros');
                      return;
                    }
                  }
                  if(validacionInput !== '') setValidacionInput('');
                }}
                onPaste={(event)=>{
                  const value  = event.clipboardData.getData('Text');
                  if (!(/^\d+$/).test(value)) {
                    event.preventDefault();
                    setValidacionInput('Solo se pueden pegar valores sin letras');
                    return;
                  }
                  if(value !== '' && value[0] == '0'){
                    event.preventDefault();
                    setValidacionInput('Solo se pueden pegar valores sin 0 al inicio');
                    return;
                  }
                  if(validacionInput !== '') setValidacionInput('');
                }}
                error={validacionInput === '' ? false : true}
                helperText={validacionInput === '' ? '' : validacionInput}
                size={'small'}
                onKeyDown={(event)=>{
                  if(validacionInput !== '') setValidacionInput('');
                }}
                value={params.numero_despacho}
                variant="outlined"
                InputLabelProps={{
                  shrink: true,
                }}
                InputProps={{
                  endAdornment:
                  // (params.numero_despacho ?
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="clear"
                        onClick={() => handleChangeFilter(false)}
                        edge="end"
                      >
                         <Clear />
                      </IconButton>
                    </InputAdornment>
                    // : <></>)
                }}
                
              />

              <Button
                // className={classes.button}
                variant="contained"
                onClick={submitBuscar}
              >
                BUSCAR
              </Button>
            </Paper>
          </Grid>
        </Grid>

        <Grid container>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
            <PaperOutlined sx={{ marginRight: 1, cursor: 'pointer' }} variant={'outlined'} onClick={() => handleChangeFilter(false)}>
              <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600 }} color='text.primary'>Aforos pendientes:
                  <ChipAlert
                    sx={{
                      [`& .${chipClasses.icon}`]: {
                        color: "white"
                      }
                    }}
                    icon={aforoPorConfirmar > 0 ? <WarningIcon /> : <></>} label={aforoPorConfirmar} />
                </Typography>
              </Grid>
            </PaperOutlined>
          </Grid>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
            <PaperInfo sx={{ borderRadius: '8px', cursor: 'pointer', marginRight: 1 }} variant={'outlined'} onClick={() => handleChangeFilter(true)}>
              <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600 }} color='text.primary'>Aforos presentados:
                  <ChipInfo label={aforoConfirmados} />
                </Typography>

              </Grid>
            </PaperInfo>
          </Grid>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
            <PaperTotal sx={{ borderRadius: '8px', cursor: 'pointer' }} variant={'outlined'} onClick={() => handleChangeFilter('')}>
              <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 800 }} color='text.primary'>Total Aforos:
                  <ChipTotal label={(aforoConfirmados + aforoPorConfirmar)} />
                </Typography>

              </Grid>
            </PaperTotal>
          </Grid>
        </Grid>

        {/* table */}
        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {isFetching && <LinearProgress />}
            {/* <TableToolbar
              limit={params.limit}
              fetchData={() => actualizarResumenDespacho()}
            /> */}

            <TableContainer sx={{ opacity: isFetching && 0.5 }}>
              <Table>
                <TableHeader
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                />
                {/* body */}
                <TableBody>
                  {data?.length > 0
                    ? data.map((despacho, i) =>
                      <RowAforo
                        key={despacho._id}
                        index={i}
                        despacho={despacho}
                        fetchData={fetchData}
                        usuario={nombreUsuarioLogeado}
                        // isSelected={isSelected}
                        // onClickSelected={handleClickSelected}
                      />
                    )
                    : !isFetching &&
                    <TableRow>
                      <TableCell colSpan={12} align={'center'}>
                        <SearchOffIcon />
                        <Typography>No se encontraron coincidencias</Typography>
                      </TableCell>
                    </TableRow>
                  }

                  {isFetching &&
                    <TableRow>
                      <TableCell colSpan={12} align={'center'}>
                        <SearchIcon />
                        <Typography>Buscando despachos...</Typography>
                      </TableCell>
                    </TableRow>
                  }
                </TableBody>
              </Table>

              <PaginacionDespachos
                cantidad={cantidad}
                count={data?.total}
                handleChangeRowPerPage={handleChangeRowPerPage}
                handleChangePage={handleChangePage}
                page={page}
                rowPerPage={rowPerPage}
              />
            </TableContainer>
          </Grid>
        </Grid>
      </Container>
    </Page>
  )
}

export default AforoView;






