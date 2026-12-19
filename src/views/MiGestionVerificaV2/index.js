"use client";

import { useState } from 'react';
import { useQuery } from 'react-query';

import {
  TableRow,
  TableCell,
  Container,
  Grid,
  Table,
  TableBody,
  TableContainer,
  Typography,
  LinearProgress
} from '@mui/material';

import { getDespachos, NO_REFRESH } from '@/api';
import { despacho_verifica } from '@/utils/headers';
import { container_shadow } from '../DespachoController';
import TableHeader from '@/components/HeaderTable';
import RowDespacho from '@/components/gestionVerifica/RowDespacho';
import { FiltroContainer } from '@/components/FiltroV4/FiltroContainer';
import Page from '@/components/Page';

import SearchOffIcon from '@mui/icons-material/SearchOff';
import { useEffect } from 'react';

import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const MiGestionVerifica = () => {
  const { _id: idUsuarioLogeado } = (typeof getUsuarioLogeado === 'function' ? getUsuarioLogeado() : getUsuarioLogeado) || {};

  const [despachos, setDespachos] = useState(undefined);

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
    sort_eta: -1,
    id_usuario: idUsuarioLogeado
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

  useEffect(() => {
    if (data?.despachos?.status === 200) {
      const arrayDespachos = data.despachos.data;
      setDespachos(arrayDespachos);
    }
  }, [data]);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [pestanaAbierta, setPestana] = useState(undefined);

  const handleChangePage = (event, newPage) => {
    setParams({ ...params, skip: rowsPerPage * newPage, buscar: true });
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setParams({ ...params, limit: parseInt(event.target.value, 10), skip: 0, buscar: true });
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const [orden, setOrden] = useState(undefined);
  const ordenarPor = (nombre) => {
    const isAsc = orden === nombre;
    setOrden(isAsc ? false : nombre);
    setParams((p) => {
      if (nombre === 'sort_despacho') {
        delete p.sort_cliente;
        delete p.sort_aduana;
        delete p.sort_eta;
      } else if (nombre === 'sort_cliente') {
        delete p.sort_despacho;
        delete p.sort_aduana;
        delete p.sort_eta;
      } else if (nombre === 'sort_aduana') {
        delete p.sort_cliente;
        delete p.sort_eta;
        delete p.sort_despacho;
      } else if (nombre === 'sort_eta') {
        delete p.sort_cliente;
        delete p.sort_aduana;
        delete p.sort_despacho;
      }
      return ({ ...p, [nombre]: isAsc ? -1 : 1, buscar: true });
    });
  };

  return (
    <>
      <Page title="Mi Gestion Verifica">
        <Container maxWidth="xl">
          <FiltroContainer name='Mi Gestion / Verifica' params={params} setParams={setParams} paramsFilter={params} setParamsFilter={setParams} />
          <Grid container sx={{ ...container_shadow }}>
            <Grid item xs={12}>
              {isFetching && <LinearProgress />}
              <TableContainer sx={isFetching && { opacity: 0.5 }}>
                <Table>
                  <TableHeader ordenarPor={ordenarPor} orden={orden} headers={despacho_verifica} />
                  <TableBody>
                    {Array.isArray(despachos) && despachos.map((despacho, i) => (
                      <RowDespacho
                        key={despacho?._id || i}
                        indice={i}
                        despacho={despacho}
                        pestanaAbierta={pestanaAbierta}
                        setPestana={setPestana}
                      />
                    ))}

                    {!isFetching && !isLoading && Array.isArray(despachos) && despachos?.length < 1 && (
                      <TableRow>
                        <TableCell colSpan={12} align={'center'}>
                          <SearchOffIcon />
                          <Typography>No se encontraron coincidencias</Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </Container>
      </Page>
    </>
  );
};

export default MiGestionVerifica;
