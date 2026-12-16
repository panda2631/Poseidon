"use client";

import React, { useState } from "react";
import { Container, Grid, LinearProgress, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from "@mui/material";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import Page from "@/components/Page";
import { shadowContainer } from "@/components/containerStyle";
import { TableHeader } from "@/components/ResumenDespachoV3/TableHeader";
import { TableToolbar } from "@/components/ResumenDespachoV3/TableToolbar";
import { RowDespachos } from "@/components/ResumenDespachoV3/RowDespachos";
import { FiltroContainer } from "@/components/FiltroV4/FiltroContainer";
import { PaginacionDespachos } from "@/components/ResumenDespachoV3/PaginacionDespachos";
import InformacionEstados from "@/components/InformacionEstados";
import { usePagination } from "@/hooks/usePagination";
import useSort from "@/hooks/useSort";
import useSelection from "@/hooks/useSelection";
import useGetDespachosData from "@/hooks/api/home/useGetDespachosData";
import { getUsuarioLogeado } from "@/utils/getUsuarioLogeado";

export default function MiGestionControllerV2() {
  const user = getUsuarioLogeado() || {};
  const idUsuarioLogeado = user?._id;

  const [params, setParams] = useState({
    calendario: false,
    considerar: [],
    nave: [],
    aduana: [],
    limit: 50,
    numero_despacho: undefined,
    skip: 0,
    sort_eta: -1,
    id_usuario: idUsuarioLogeado,
  });
  const [paramsFilter, setParamsFilter] = useState({});

  const { data, isFetching, isLoading, fetchData } = useGetDespachosData(params);
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data);
  const { ordenarPor, orden, setSorted } = useSort(setParams);
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  function actualizarResumenDespacho() {
    fetchData();
    setSelected([]);
  }

  const list = data?.data || data?.despachos || [];

  return (
    <Page title="Mi Gestión Controller">
      <Container maxWidth="xl">
        <FiltroContainer
          name="Mi Gestión Controller"
          params={params}
          setParams={setParams}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
        />
        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {isFetching && <LinearProgress />}
            <InformacionEstados />
            <TableToolbar
              numSelected={selected.length}
              selected={selected}
              setSelected={setSelected}
              fetchData={() => actualizarResumenDespacho()}
            />
            <TableContainer sx={isFetching ? { opacity: 0.5 } : undefined}>
              <Table size="small">
                <TableHeader
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                  numSelected={selected?.length || 0}
                  rowCount={list?.length || 0}
                  onSelectAllClick={handleSelectAllClick}
                />
                <TableBody>
                  {list?.map((despacho) => (
                    <RowDespachos
                      key={despacho._id || despacho.numero_despacho}
                      despacho={despacho}
                      isSelected={isSelected}
                      onClickSelected={handleClickSelected}
                    />
                  ))}
                  {!isFetching && !isLoading && Array.isArray(list) && list.length < 1 && (
                    <TableRow>
                      <TableCell colSpan={12} align={"center"}>
                        <SearchOffIcon />
                        <Typography>No se encontraron coincidencias</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginacionDespachos
                count={data?.cantidad_despachos || list.length}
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
  );
}
