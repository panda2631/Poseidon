"use client";

//React
import { useState } from 'react';
import { useParams } from 'next/navigation';

//Material-ui
import {
  TableRow,
  TableCell,
  Container,
  Grid,
  LinearProgress,
  Table,
  TableBody,
  TableContainer,
  Typography,
  Breadcrumbs,
  Link
} from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';

//Custom hooks
import useGetDespachosData from '@/hooks/api/home/useGetDespachosData';
import { usePagination } from '@/hooks/usePagination';
import useSelection from '@/hooks/useSelection';
import useSort from '@/hooks/useSort';

//Componentes
import { shadowContainer } from '@/components/containerStyle';
import { RowDespachos } from '@/components/ResumenDespachoV3/RowDespachos';
import Page from '@/components/Page';
import { FiltroContainer } from '@/components/FiltroV4/FiltroContainer';
import { PaginacionDespachos } from '@/components/ResumenDespachoV3/PaginacionDespachos';
import { TableHeader } from '@/components/ResumenDespachoV3/TableHeader';
import { TableToolbar } from '@/components/ResumenDespachoV3/TableToolbar';

//Complementos
const _u = (typeof window !== 'undefined' && localStorage.getItem('UserLogged')) ? JSON.parse(localStorage.getItem('UserLogged')) : {};
let { nombres = '', apellidos = '', perfil = {}, _id = '' } = _u || {};

const ResumenDespachosView = () => {

  // params desde calendario
  const { calendario, nave_filtro, considerar_filtro_progreso, considerar_filtro_din, aduana_filtro, cantidad } = useParams();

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

  let nombrePedidor
  if ( apellidos.length < 0){
    nombrePedidor = [`${nombres.trim()} ${apellidos.trim()}`]
  } else {
    nombrePedidor = [`${nombres.trim()}`]
  }

  // initial params
  const [params, setParams] = useState({
    calendario: calendario ? true : false,
    considerar: filtro_calendario ? filtro_calendario : [],
    nave: nave_filtro !== undefined ? [nave_filtro] : [],
    aduana: filtroAduana !== undefined ? filtroAduana : [],
    limit: calendario ? Number(cantidad) : 50,
    numero_despacho: undefined,
    pedidor: perfil.nombre !== 'Gerencia' && nombrePedidor,
    skip: 0,
    sort_eta: -1,
    id_usuario: _id
  });

  // fetching data
  const { data, isFetching, isLoading } = useGetDespachosData(params);

  // filter
  const [paramsFilter, setParamsFilter] = useState(perfil.nombre !== 'Gerencia' ? { pedidor: nombrePedidor } : {});

  // selection
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data)

  // sort
  const { ordenarPor, orden, setSorted } = useSort(setParams);

  // pagination
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);


  return (
    <>
    <Page title="Mi GestiÃ³n Pedidores">
      <Container maxWidth="xl">

        <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Mi GestiÃ³n Pedidor</Typography>
        </Breadcrumbs>

        <FiltroContainer
          name="Mi GestiÃ³n Pedidores"
          perfil={'resumen'}
          params={params}
          setParams={setParams}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
        />
        {/* table */}
        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {isFetching && <LinearProgress />}
            <TableToolbar numSelected={selected.length} selected={selected} setSelected={setSelected} />
            <TableContainer sx={isFetching && { opacity: 0.5 }}>
              <Table>
                <TableHeader
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                  numSelected={selected?.length}
                  rowCount={data?.data?.length}
                  onSelectAllClick={handleSelectAllClick}
                />
                <TableBody>
                  {
                    data?.data?.map((despacho) =>
                      <RowDespachos
                        key={despacho._id}
                        despacho={despacho}
                        isSelected={isSelected}
                        onClickSelected={handleClickSelected}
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




