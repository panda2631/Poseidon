"use client";

//React
import React, { useState } from 'react';

//Material-ui
import {
  Breadcrumbs,
  Container,
  Grid,
  LinearProgress,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
  Paper,
  Chip,
  chipClasses
} from '@mui/material';
import NextLink from 'next/link';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WarningIcon from '@mui/icons-material/Warning';
import { styled } from '@mui/material/styles';

//Componentes
import { TableHeader } from '@/components/ResumenDespachoV3/TableHeaderEjecutivo';
import { TableToolbar } from '@/components/ResumenDespachoV3/TableToolbar';
import { FiltroContainerEjecutivo } from '@/components/FiltroV4/FiltroContainerEjecutivo';
import { shadowContainer } from '@/components/containerStyle';
import { PaginacionDespachos } from '@/components/ResumenDespachoV3/PaginacionDespachos';
import Page from '@/components/Page';
import InformacionEstados from '@/components/InformacionEstados';
import RowResumenDespacho from '@/components/gestionEjecutivoV2/RowResumenDespacho';

//Custom hooks
import { usePagination } from '@/hooks/usePagination';
import useSort from '@/hooks/useSort';
import useSelection from '@/hooks/useSelection';
// import useGetDespachosData from '@/hooks/api/home/useGetDespachosData';
import useGetRecepcionData from '@/hooks/api/home/useGetRecepcionData';

//Complementos
const _u = (typeof window !== 'undefined' && localStorage.getItem('UserLogged')) ? JSON.parse(localStorage.getItem('UserLogged')) : {};
let { nombres = '', apellidos = '', perfil = {}, _id = '' } = _u || {};

const ResumenDespachosView = () => {

  // Variable nombreEjecutivo cuando nombres en SIGAD vienen sin apellidos para su filtrado
  let nombreEjecutivo
  //console.log(apellidos.length)
  if ( apellidos.length > 0){
    nombreEjecutivo = [`${nombres.trim()} ${apellidos.trim()}`]
  } else {
    nombreEjecutivo = [`${nombres.trim()}`]
  }

  // initial params
  const [params, setParams] = useState({
    calendario: false,
    considerar: [],
    limit: 50,
    numero_despacho: undefined,
    skip: 0,
    ejecutivo: perfil.nombre !== 'Gerencia' && nombreEjecutivo,
    sort_eta: -1,
    id_usuario: _id,
    estado: ""
  });

  const [impresos, setImpresos] = useState(0)
  const [pendientes, setPendientes] = useState(0)
  const [total, setTotal] = useState(0)

  // fetching data
  const { data, isFetching, isLoading, fetchData } = useGetRecepcionData(params, setImpresos, setPendientes, setTotal);

  // filter
  const [paramsFilter, setParamsFilter] = useState(perfil.nombre !== 'Gerencia' ? { ejecutivo: nombreEjecutivo } : {});

  // selection
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data)

  // pagination
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  // sort
  const { ordenarPor, orden, setSorted } = useSort(setParams);

  const [pestanaAbierta, setPestana] = useState(undefined);
  
  const handleChangeFilter = (filter) => {
    setParams({...params, estado: filter, numero_despacho: ""})
  }

  const PaperOutlined = styled(Paper)({ ...(params.estado === 'Pendiente' && { borderWidth: 2, borderColor: 'red' }) });
  const PaperInfo = styled(Paper)({ ...(params.estado === 'Aprobado' && { borderWidth: 2, borderColor: '#00AB55' }) });
  const PaperTotal = styled(Paper)({ ...(params.estado === '' && { borderWidth: 2, borderColor: 'gray' }) });
  const ChipAlert = styled(Chip)({ ...(pendientes > 0 && { backgroundColor: 'red', color: 'white' }), marginLeft: 15, padding: 15, ...(pendientes === 0 && { backgroundColor: 'yellow', color: 'blackk' }) });
  const ChipInfo = styled(Chip)({ backgroundColor: '#00AB55', color: 'black', marginLeft: 15, padding: 15 });
  const ChipTotal = styled(Chip)({ backgroundColor: 'lightgray', color: 'black', marginLeft: 15, padding: 15 });


  return (
    <>
    <Page title="Modulo Ejecutivo">
      <Container maxWidth="xl">

        <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link component={NextLink} underline="hover" color="inherit" href="/home">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Mi GestiÃ³n Ejecutivo</Typography>
        </Breadcrumbs>

        <FiltroContainerEjecutivo
          name="Mi gestiÃ³n ejecutivo"
          perfil={'resumen'}
          params={params}
          setParams={setParams}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
        />

        <Grid container>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
            <PaperOutlined sx={{ marginRight: 1, cursor: 'pointer'}} variant={'outlined'} onClick={() => handleChangeFilter('Pendiente')}>
              <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600 }} color='text.primary'>Pendientes de impresiÃ³n:
                  <ChipAlert
                    sx={{
                      [`& .${chipClasses.icon}`]: {
                        color: "white"
                      }
                    }}
                    icon={pendientes > 0 ? <WarningIcon /> : <></>} label={pendientes} />
                </Typography>
              </Grid>
            </PaperOutlined>
          </Grid>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
            <PaperInfo sx={{ borderRadius: '8px', cursor: 'pointer', marginRight: 1 }} variant={'outlined'} onClick={() => handleChangeFilter('Aprobado')}>
              <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600 }} color='text.primary'>Impresos:
                  <ChipInfo label={impresos} />
                </Typography>

              </Grid>
            </PaperInfo>
          </Grid>
          <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
            <PaperTotal sx={{ borderRadius: '8px', cursor: 'pointer' }} variant={'outlined'} onClick={() => handleChangeFilter('')}>
              <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 800 }} color='text.primary'>Lista de Despachos
                  {/* <ChipTotal label={(total)} /> */}
                </Typography>

              </Grid>
            </PaperTotal>
          </Grid>
        </Grid>

        {/* table */}
        <Grid container sx={{ ...shadowContainer }}>

          <Grid item xs={12}>
            {isFetching && <LinearProgress />}

            {!params.estado && <InformacionEstados />}

            <TableToolbar
              numSelected={selected.length}
              selected={selected}
              setSelected={setSelected}
              fetchData={() => fetchData()}
              modulo={params.estado ? "ejecutivo" : undefined}
            />
            <TableContainer sx={isFetching && { opacity: 0.5 }}>
              <Table>
                <TableHeader
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                  numSelected={selected?.length}
                  rowCount={data?.data?.length}
                  onSelectAllClick={handleSelectAllClick}
                  modulo={params.estado ? "ejecutivo" : undefined}
                />
                <TableBody>
                  {
                    data?.data?.map((despacho, i) =>
                      <RowResumenDespacho
                        hover
                        despacho={despacho}
                        info={despacho}
                        pestanaAbierta={pestanaAbierta}
                        setPestana={setPestana}
                        key={despacho._id}
                        isSelected={isSelected}
                        onClickSelected={handleClickSelected}
                        modulo={params.estado ? "ejecutivo" : undefined}
                      />
                    )
                  }

                  {!isFetching && !isLoading && Array.isArray(data?.data) && data?.data?.length < 1 &&
                    <TableRow>
                      <TableCell colSpan={12} align={'center'}>
                        <SearchOffIcon />
                        <Typography>No se encontraron coincidencias</Typography>
                      </TableCell>
                    </TableRow>
                  }

                  {!data &&
                    <TableRow>
                      <TableCell colSpan={12} align={'center'}>
                        <Typography>Cargando...</Typography>
                      </TableCell>
                    </TableRow>
                  }
                </TableBody>
              </Table>
              {/* pagination */}
              <PaginacionDespachos
                count={data?.cantidad_despachos}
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
    </>
  )
}

export default ResumenDespachosView;


