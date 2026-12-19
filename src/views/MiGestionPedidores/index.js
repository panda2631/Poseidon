"use client";

/* eslint-disable react-hooks/exhaustive-deps */
import { CircularProgress, Container, Grid, Table, TableBody, TableContainer, TablePagination, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { usePathname } from 'next/navigation';
import { getDespachos, NO_REFRESH } from '@/api';
// import Filtro from '@/components/Filtro';
import { FiltroContainer } from '@/components/FiltroV4/FiltroContainer';
import RowDespacho from '@/components/gestionPedidores/RowDespacho';
import TableHeader from '@/components/HeaderTable';
import LoadingScreen from '@/components/LoadingScreen';

import Page from '@/components/Page';
import { despacho_pedidores } from '@/utils/headers';
import { container_shadow } from '../DespachoController';


const MiGestionPedidores = () => {

  const getLocation = usePathname();
  const [location, setLocation] = useState({});

  const [params, setParams] = useState({
    considerar_entregados: false,
    considerar_sin_eta: false,
    considerar_anulados: false,
    considerar_aprobados: false,
    considerar_pendientes: false,
    considerar_todos: true,
    nombre_cliente: undefined,
    viaje: undefined,
    nave: undefined,
    limit: 50,
    skip: 0,
    numero_despacho: undefined,
    buscar: true,
    paginaActual: 0,
    rowsPerPage: 50,
    busqueda_sigat: false,
    naveInput: '',
    viajeInput: '',
    aduana: undefined,
    aduanaInput: '',
    sort_eta: -1
  });

  const { isLoading, data, isFetching } = useQuery(
    ['Despachos'],
    () => getDespachos(params),
    {
      ...NO_REFRESH,
      enabled: params.buscar === true ? true : false,
      onSuccess: () => setParams({ ...params, buscar: false, busqueda_sigat: false }),
    }
  );

  const [ordenarPor, setOrdenarPor] = useState("sort_eta");
  const [orden, setOrden] = useState("asc");

  const [pestanaAbierta, setPestana] = useState(undefined);

  const setSorted = (nombre) => (event) => {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);
    setParams((p) => {
      if (nombre === 'sort_despacho') {
        delete p.sort_cliente;
        delete p.sort_aduana;
        delete p.sort_eta;
      }
      else if (nombre === 'sort_cliente') {
        delete p.sort_despacho;
        delete p.sort_aduana;
        delete p.sort_eta;
      }
      else if (nombre === 'sort_aduana') {
        delete p.sort_cliente;
        delete p.sort_eta;
        delete p.sort_despacho;
      }
      else if (nombre === 'sort_eta') {
        delete p.sort_cliente;
        delete p.sort_aduana;
        delete p.sort_despacho;
      }
      return ({ ...p, [nombre]: isAsc ? -1 : 1, buscar: true })
    });

  }


  useEffect(() => {
    let loc = getLocation.pathname;
    if (loc.includes('naviera')) {
      setLocation({
        title: 'Mi GestiÃ³n / Naviera',
        api: 'unknow'
      })
    }
    else if (loc.includes('jefe-tecnico')) {
      setLocation({
        title: 'Mi GestiÃ³n / Jefe Tecnico',
        api: 'unknow'
      })
    }
    else {
      setLocation({
        title: 'Mi Gestión Pedidores',
        api: 'unknow'
      })
    }
  }, [getLocation.pathname])

  if (isLoading === true) return <LoadingScreen />;

  return (
    <Page title="Mi Gestión Pedidores">
      <Container maxWidth="xl">
        <FiltroContainer name={location.title} perfil={'pedidores'} params={params} setParams={setParams} paramsFilter={{}} setParamsFilter={() => {}} />
        <Grid container sx={{ ...container_shadow }}>
          <Grid item xs={12}>
            {isFetching === false ?
              <TableContainer>
                <Table>
                  <TableHeader ordenarPor={ordenarPor} orden={orden} setSorted={setSorted} headers={despacho_pedidores} />
                  <TableBody>
                    {isFetching === false && Array.isArray(data?.despachos) &&
                      data?.despachos.map((despacho, i) =>
                        <RowDespacho
                          key={i}
                          indice={i}
                          despacho={despacho}
                          pestanaAbierta={pestanaAbierta}
                          setPestana={setPestana}
                        />
                      )
                    }
                  </TableBody>
                </Table>
                <TablePagination
                  labelRowsPerPage='Despachos por Pagina:'
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  component="div"
                  count={data?.cantidad_despachos}
                  rowsPerPage={params.rowsPerPage}
                  page={params.paginaActual}
                  onPageChange={(event, newPage) => {
                    setParams((v) => ({ ...v, skip: newPage * v.rowsPerPage, limit: newPage * v.rowsPerPage + v.rowsPerPage, paginaActual: newPage, buscar: true }))
                  }}
                  onRowsPerPageChange={(event) => {
                    setParams((v) => ({ ...v, limit: event.target.value, rowsPerPage: +event.target.value, paginaActual: 0, skip: 0, buscar: true }))
                  }}
                />
              </TableContainer>
              :
              <Grid item xs={12} align="center" my={3}>
                <CircularProgress size={70} />
              </Grid>
            }
            {isFetching === false && isLoading === false && Array.isArray(data?.despachos) && data?.despachos.length < 1 &&
              <Grid item xs={12} align="center" my={3}>
                <Typography>No se encontraron resultados con los filtros seleccionados.</Typography>
              </Grid>
            }
          </Grid>
        </Grid>
      </Container>
    </Page>
  )
}

export default MiGestionPedidores;






