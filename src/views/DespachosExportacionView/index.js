"use client";

import { Breadcrumbs, Container, Grid, LinearProgress, Link, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import { shadowContainer } from '@/components/containerStyle';
import LoadingScreen from '@/components/LoadingScreen';
import { RowDespachosExportacion } from '@/components/Exportacion/RowDespachosExportacion';
import { RowDespachosMobile } from '@/components/ResumenDespachoV3/RowDespachosMobile';
import useGetDespachosExpoData from '@/hooks/api/home/useGetDespachosExpoData';
import Page from '@/components/Page';
import { FiltroContainerExportacion } from '@/components/FiltroExportacion/FiltroContainerExportacion';
import { useState, useEffect } from 'react';
import { PaginacionDespachos } from '@/components/ResumenDespachoV3/PaginacionDespachos';
import { usePagination } from '@/hooks/usePagination';
import useSelection from '@/hooks/useSelection';
import { TableToolbar } from '@/components/ResumenDespachoV3/TableToolbar';
import useSort from '@/hooks/useSort';
import { useSearchParams } from 'next/navigation';
import { TableHeader } from '@/components/Exportacion/TableHeader';
import InformacionEstados from '@/components/InformacionEstados';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

import { makeStyles } from '@/utils/makeStylesCompat';
import Box from '@mui/material/Box';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';

import BottomNavigation from '@mui/material/BottomNavigation';
import Paper from '@mui/material/Paper';

import { DrawerDetalle } from '../../components/ResumenDespachoV3/DrawerDetalle';

const DespachosExportacionView = () => {
  const { _id: idUsuarioLogeado } = (typeof getUsuarioLogeado === 'function' ? getUsuarioLogeado() : getUsuarioLogeado) || {}

  // params desde calendario
  const sp = useSearchParams();
  const calendario = sp.get('calendario');
  const nave_filtro = sp.get('nave_filtro');
  const considerar_filtro_progreso = sp.get('considerar_filtro_progreso');
  const considerar_filtro_din = sp.get('considerar_filtro_din');
  const aduana_filtro = sp.get('aduana_filtro');
  const cantidad = sp.get('cantidad');

  //filtro aduana
  let filtroAduana = undefined;
  if (aduana_filtro === 'SAN ANTONIO') {
    filtroAduana = ["SAN ANTONIO"]
  }
  if (aduana_filtro === 'VALPARAISO') {
    filtroAduana = ["VALPARAISO"]
  }

  let filtro_calendario
  if (considerar_filtro_din === 'DIN-Aceptadas') {
    filtro_calendario = considerar_filtro_progreso && considerar_filtro_din ? ['En proceso', 'DIN Aprobadas'] : undefined;
  } else if (considerar_filtro_din === 'DIN Pendientes') {
    filtro_calendario = considerar_filtro_progreso && considerar_filtro_din ? ['En proceso', 'DIN Pendientes'] : undefined;
  } else {
    filtro_calendario = [];
  }


  // initial params
  const [params, setParams] = useState({
    calendario: calendario ? true : false,
    considerar: filtro_calendario ? filtro_calendario : [],
    nave: nave_filtro !== undefined ? [nave_filtro] : [],
    aduana: filtroAduana !== undefined ? filtroAduana : [],
    limit: calendario ? Number(cantidad) : 50,
    numero_despacho: undefined,
    skip: 0,
    sort_fecha_recepcion: -1,
    id_usuario: idUsuarioLogeado
  });

  // fetching data
  const { data, isFetching, isLoading, fetchData } = useGetDespachosExpoData(params);

  // filter
  const [paramsFilter, setParamsFilter] = useState({});

  // selection
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data)

  // sort
  const { ordenarPor, orden, setSorted } = useSort(setParams);

  // pagination
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  function actualizarDespachoExpo() {
    fetchData()
    setSelected([])
  }

  //determinar ancho de responsividad de la tabla
  const [width, setWidth] = useState(window.innerWidth);
  function handleWindowSizeChange() {
      setWidth(window.innerWidth);
  }

  useEffect(() => {
      window.addEventListener('resize', handleWindowSizeChange);
      return () => {
          window.removeEventListener('resize', handleWindowSizeChange);
      }
  }, []);

  const isMobile = width <= 900;

  const [showDetails, setShowDetails] = useState(false)
  const [details, setDetails] = useState(null)
  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false)

  const toggleDrawer = (open) => (event) => {
    if (event && event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setShowDetails(open);
  };

  if (isLoading === true) return <LoadingScreen />;

  return (
    <>
    <Page title="Despachos ExportaciÃ³n">
      <Container maxWidth="xl">

        <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link component={NextLink} underline="hover" color="inherit" href="/home">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Despachos ExportaciÃ³n</Typography>
        </Breadcrumbs>

        <FiltroContainerExportacion
          name="Despachos exportacion"
          perfil={'resumen'}
          params={params}
          setParams={setParams}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
          onSelectAllClick={handleSelectAllClick}
        /> 
        {/* table */}
        {!isMobile &&
          <Grid container sx={{ ...shadowContainer }}>
            <Grid item xs={12}>
              {isFetching && <LinearProgress />}

              {/* <InformacionEstados /> */}

              <TableToolbar
                numSelected={selected.length}
                selected={selected}
                setSelected={setSelected}
                fetchData={() => actualizarDespachoExpo()}
              />
              <TableContainer sx={isFetching ? { opacity: 0.5 } : {}}>
                <Table>
                  {/* head */}
                  <TableHeader
                    ordenarPor={ordenarPor}
                    orden={orden}
                    setSorted={setSorted}
                    numSelected={selected?.length}
                    rowCount={data?.data?.length}
                    onSelectAllClick={handleSelectAllClick}
                  />
                  {/* body */}
                  <TableBody>
                    {data?.data?.length > 0
                      ? data.data.map((despacho, i) =>
                        <RowDespachosExportacion
                          key={despacho._id}
                          despacho={despacho}
                          isSelected={isSelected}
                          onClickSelected={handleClickSelected}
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
                          <Typography>Buscando despachos exportanciÃ³n...</Typography>
                        </TableCell>
                      </TableRow>
                    }
                  </TableBody>
                </Table>
                {/* pagination */}
                <PaginacionDespachos
                  cantidad={cantidad}
                  count={data?.cantidad_despachos}
                  handleChangeRowPerPage={handleChangeRowPerPage}
                  handleChangePage={handleChangePage}
                  page={page}
                  rowPerPage={rowPerPage}
                />
              </TableContainer>
            </Grid>
          </Grid>
         }
         {isMobile &&
          <>
           <TableToolbar
             numSelected={selected.length}
             selected={selected}
             setSelected={setSelected}
             fetchData={() => actualizarDespachoExpo()}
           />
             <Grid
                container sx={{ justifyContent:  'space-between' }}
                >
                    {data?.data?.length > 0
                      ? data.data.map((despacho, i) =>
                          <RowDespachosMobile key={despacho?._id || i} despacho={despacho} onClickSelected={handleClickSelected} isSelected={isSelected} setShowDetails={setShowDetails} setDetails={setDetails}/>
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
                           <Grid xs={12}>
                             <Box display="flex" justifyContent="center">
                               <SearchIcon />
                               <Typography>Buscando despachos...</Typography>
                             </Box>
                           </Grid>
                }
                  <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: 75 }} elevation={3}>
                     <BottomNavigation>
                     <PaginacionDespachos
                       cantidad={cantidad}
                       count={data?.cantidad_despachos}
                       handleChangeRowPerPage={handleChangeRowPerPage}
                       handleChangePage={handleChangePage}
                       page={page}
                       rowPerPage={rowPerPage}
                     />
                     </BottomNavigation>
                  </Paper>
             </Grid>
          </>
         }
        <DrawerDetalle details={details} showDetails={showDetails} toggleDrawer={toggleDrawer} fetchData={fetchData} setModalCarpetaCerrado={setModalCarpetaCerrado}/>
      </Container>
    </Page>
    </>
  )
}

export default DespachosExportacionView;





