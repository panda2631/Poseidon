import tenant from '@/tenants';
import { Breadcrumbs, Container, Grid, LinearProgress, Link, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import { shadowContainer } from '@/components/containerStyle';
import LoadingScreen from '@/components/LoadingScreen';
import { RowMandatos } from '@/components/Mandatos/RowMandatos';
import useGetMandatosData from '@/hooks/api/home/useGetMandatosData';
import Page from '@/components/Page';
import { FiltroContainer } from '@/components/Mandatos/FiltroContainer';
import { useEffect, useState } from 'react';
import { usePagination } from '@/hooks/usePagination';
import useSelection from '@/hooks/useSelection';
import useSort from '@/hooks/mandatos/useSort';
import { useParams } from 'next/navigation';
import { TableHeader } from '@/components/Mandatos/TableHeader';

import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { PaginacionDespachos } from '@/components/Mandatos/PaginacionDespachos';

let user = JSON.parse(localStorage.getItem("UserLogged"));
const { _id } = JSON.parse(localStorage.getItem('UserLogged'))

const MandatosView = () => {

  // params desde calendario
  const {considerar_filtro_progreso, cantidad } = useParams();

  // initial params
  const [params, setParams] = useState({
    nombre: '',
    limit: 50,
    skip: 0
  });

  // fetching data
  const { data, isFetching, isLoading, fetchData } = useGetMandatosData(params);

  useEffect(()=>{
    if (data?.por_expirar) {
      setCantidadExpirados(data.por_expirar)
    }
  },[data?.por_expirar])

  const [cantidadExpirados, setCantidadExpirados] = useState(0);

  useEffect(()=>{
    if (data?.cantidad_vencidos) {
      setCantidadVencidos(data.cantidad_vencidos)
    }
  },[data?.cantidad_vencidos])

  const [cantidadVencidos, setCantidadVencidos] = useState(0);

  // filter
  const [paramsFilter, setParamsFilter] = useState({});

  // selection
  const { handleSelectAllClick, selected } = useSelection(data)

  // sort
  const { ordenarPor, orden, setSorted } = useSort(setParams);

  // pagination
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage, setPage } = usePagination(params, setParams);

  if (isLoading === true) return <LoadingScreen />;

  return (
    <>
    <Page title={"Mantenedor Mandatos | ${tenant?.texts?.appName || 'Agencia'}"}>
      <Container maxWidth="xl">

        <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Mantenedor  Mandatos</Typography>
        </Breadcrumbs>

        <FiltroContainer
          name="Mantenedor Mandatos"
          perfil={'resumen'}
          params={params}
          setParams={setParams}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
          fetchData={fetchData}
          data={cantidadExpirados}
          datavencidos={cantidadVencidos}
          setPage={setPage}
        />

        {/* table */}
        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {isFetching && <LinearProgress />}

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
                    ? data.data.map((cliente, i) =>
                      <RowMandatos
                        key={cliente.id}
                        cliente={cliente}
                        // isSelected={isSelected}
                        // onClickSelected={handleClickSelected}
                        fetchData={fetchData}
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
                        <Typography>Buscando mandatos...</Typography>
                      </TableCell>
                    </TableRow>
                  }
                </TableBody>
              </Table>
               {/* pagination */}
               <PaginacionDespachos
                count={data?.cantidad_clientes}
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

export default MandatosView;


