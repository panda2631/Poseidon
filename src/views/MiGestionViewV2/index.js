"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Container, Grid, LinearProgress, Table, TableBody, TableCell, TableContainer, TableRow, Typography, Breadcrumbs, Link, Button } from "@mui/material";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { useQuery } from "react-query";
import Page from "@/components/Page";
import { shadowContainer } from "@/components/containerStyle";
import { TableHeader } from "@/components/ResumenDespachoV3/TableHeader";
import { PaginacionDespachos } from "@/components/ResumenDespachoV3/PaginacionDespachos";
import { RowDespachos } from "@/components/ResumenDespachoV3/RowDespachos";
import { FiltroContainer } from "@/components/FiltroV4/FiltroContainer";
import { getDespachosOperaciones, NO_REFRESH } from "@/api";
import { usePagination } from "@/hooks/usePagination";
import useSort from "@/hooks/useSort";
import useSelection from "@/hooks/useSelection";
import { getUsuarioLogeado } from "@/utils/getUsuarioLogeado";
import { getHistory, setHistory } from "@/utils/searchHistory";

export default function MiGestionViewV2() {
  const router = useRouter();
  const user = getUsuarioLogeado() || {};
  const idUsuarioLogeado = user?._id;

  const [params, setParams] = useState({
    calendario: false,
    considerar: [],
    nave: [],
    aduana: [],
    limit: 50,
    skip: 0,
    numero_despacho: undefined,
    sort_eta: -1,
    id_usuario: idUsuarioLogeado,
    buscar: true,
  });
  const [paramsFilter, setParamsFilter] = useState({});

  useEffect(() => {
    const prev = getHistory("mi-gestion-operaciones");
    if (prev?.params) setParams((p) => ({ ...p, ...prev.params, buscar: true }));
  }, []);

  const { data, isLoading, isFetching, refetch } = useQuery(
    ["despachos-operaciones", params],
    () => getDespachosOperaciones(params),
    {
      ...NO_REFRESH,
      enabled: params.buscar === true,
      onSuccess: () => {
        setParams((p) => ({ ...p, buscar: false }));
        setHistory("mi-gestion-operaciones", params, "params");
      },
    }
  );

  const despachos = data?.despachos || data?.data || [];
  const total = data?.cantidad_despachos || despachos.length || 0;

  const { ordenarPor, orden, setSorted } = useSort((updater) => {
    setParams((p) => {
      const next = typeof updater === "function" ? updater(p) : updater;
      return { ...next, buscar: true };
    });
  });

  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection({ data: despachos });
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, (next) => {
    setParams((p) => {
      const val = typeof next === "function" ? next(p) : next;
      return { ...val, buscar: true };
    });
  });

  return (
    <Page title="Mi Gestión">
      <Container maxWidth="xl">
        <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: "14px", mb: 2 }}>
          <Link underline="hover" color="inherit" href="/home">Home</Link>
          <Typography sx={{ fontSize: "15px", fontWeight: 600 }} color="text.primary">Mi Gestión</Typography>
        </Breadcrumbs>

        <FiltroContainer
          name="Mi Gestión"
          params={params}
          setParams={(p) => setParams((prev) => ({ ...(typeof p === "function" ? p(prev) : p), buscar: true }))}
          paramsFilter={paramsFilter}
          setParamsFilter={setParamsFilter}
        />

        <Grid container sx={{ ...shadowContainer, mt: 2 }}>
          <Grid item xs={12} sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="subtitle2">{selected.length > 0 ? `${selected.length} seleccionados` : `${total} despachos`}</Typography>
            <BoxActions selectedCount={selected.length} onRefresh={() => { setSelected([]); refetch(); }} onGoUpload={() => router.push("/subida-container")} />
          </Grid>
          <Grid item xs={12}>
            {(isFetching || isLoading) && <LinearProgress />}
            <TableContainer sx={isFetching ? { opacity: 0.6 } : undefined}>
              <Table size="small">
                <TableHeader
                  ordenarPor={ordenarPor}
                  orden={orden}
                  setSorted={setSorted}
                  numSelected={selected?.length || 0}
                  rowCount={despachos?.length || 0}
                  onSelectAllClick={handleSelectAllClick}
                />
                <TableBody>
                  {Array.isArray(despachos) && despachos.map((despacho) => (
                    <RowDespachos
                      key={despacho._id || despacho.numero_despacho}
                      despacho={despacho}
                      isSelected={isSelected}
                      onClickSelected={handleClickSelected}
                    />
                  ))}
                  {!isFetching && !isLoading && Array.isArray(despachos) && despachos.length < 1 && (
                    <TableRow>
                      <TableCell colSpan={12} align="center">
                        <SearchOffIcon />
                        <Typography>No se encontraron coincidencias</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginacionDespachos
                count={total}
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

function BoxActions({ selectedCount, onRefresh, onGoUpload }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Button size="small" variant="outlined" onClick={onRefresh}>Actualizar</Button>
      <Button size="small" variant="outlined" onClick={onGoUpload}>Subida contenedores</Button>
      {selectedCount > 0 && <Typography variant="caption" sx={{ alignSelf: "center" }}>Acciones masivas disponibles en el detalle</Typography>}
    </div>
  );
}

import { Tooltip, tooltipClasses } from '@mui/material';
import { styled } from '@mui/material/styles';
import { TextField } from '@mui/material';

export const LightTooltip = styled(({ className, ...props }) => (<Tooltip {...props} classes={{ popper: className }} />))(({ theme }) => ({ ['& .' + tooltipClasses.tooltip]: { backgroundColor: theme.palette.common.white, color: 'rgba(0, 0, 0, 0.87)', boxShadow: theme.shadows[1], fontSize: 11 } }));

export const GreyInputSigat = styled(TextField)(() => ({ '& .MuiInputBase-root': { backgroundColor: '#f5f5f5' } }));
