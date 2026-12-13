"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { TableHeader } from "@/components/NoRetirados/TableHeader";
import { FiltroContainerNoRetirados } from "@/components/NoRetirados/FiltroContainerNoRetirados";
import { RowNoRetirados } from "@/components/NoRetirados/RowNoRetirados";
import { TableToolbar } from "@/components/NoRetirados/TableToolbar";
import { shadowContainer } from "@/components/containerStyle";
import { PaginacionDespachos } from "@/components/ResumenDespachoV3/PaginacionDespachos";
import Page from "@/components/Page";
import ExportExcelCards from "@/components/NoRetirados/ExcelExportCards";
import { usePagination } from "@/hooks/usePagination";
import useSort from "@/hooks/NoRetirados/useSort";
import useSelection from "@/hooks/useSelection";
import useGetNoRetiradosData from "@/hooks/api/home/useGetNoRetiradosData";
import SearchIcon from "@mui/icons-material/Search";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { Grid, Chip, chipClasses, Table, TableRow, TableCell, Tooltip, Container, TableBody, Typography, TableContainer, LinearProgress, Link, Paper, Breadcrumbs } from "@mui/material";
import WarningIcon from "@mui/icons-material/Warning";
import { styled } from "@mui/material/styles";
import multiDataSet from "@/components/NoRetirados/tableDataSource";
import tenant from "@/tenants";

const NoRetiradosView = ({ routeParams = {} }) => {
  const searchParams = useSearchParams();
  const calendario = routeParams.calendario ?? searchParams.get("calendario");
  const nave_filtro = routeParams.nave_filtro ?? searchParams.get("nave_filtro");
  const considerar_filtro_progreso = routeParams.considerar_filtro_progreso ?? searchParams.get("considerar_filtro_progreso");
  const considerar_filtro_din = routeParams.considerar_filtro_din ?? searchParams.get("considerar_filtro_din");
  const aduana_filtro = routeParams.aduana_filtro ?? searchParams.get("aduana_filtro");
  const cantidad = routeParams.cantidad ?? searchParams.get("cantidad");

  let filtroAduana = undefined;
  if (aduana_filtro === "SAN ANTONIO") filtroAduana = ["SAN ANTONIO"];
  if (aduana_filtro === "VALPARAISO") filtroAduana = ["VALPARAISO"];

  let filtro_calendario;
  if (considerar_filtro_din === "DIN-Aceptadas") {
    filtro_calendario = considerar_filtro_progreso && considerar_filtro_din ? ["En proceso", "DIN Aprobadas"] : undefined;
  } else if (considerar_filtro_din === "DIN Pendientes") {
    filtro_calendario = considerar_filtro_progreso && considerar_filtro_din ? ["En proceso", "DIN Pendientes"] : undefined;
  } else {
    filtro_calendario = [];
  }

  const initialParams = {
    calendario: calendario ? true : false,
    considerar: filtro_calendario ? filtro_calendario : [],
    nave: nave_filtro !== undefined && nave_filtro !== null ? [nave_filtro] : [],
    aduana: filtroAduana !== undefined ? filtroAduana : [],
    limit: calendario ? Number(cantidad) : 200,
    numero_despacho: undefined,
    retraso: undefined,
    alerta_retraso: true,
    fecha_pago_desde: undefined,
    fecha_pago_hasta: undefined,
    skip: 0,
    sort_retraso: -1,
  };

  const [params, setParams] = useState(initialParams);
  const [noRetiradosTotales, setNoRetiradosTotales] = useState(0);
  const [noRetirados4Dias, setNoRetirados4Dias] = useState(0);
  const { data, isFetching, fetchData } = useGetNoRetiradosData(params, setNoRetiradosTotales, setNoRetirados4Dias);
  const [paramsFilter, setParamsFilter] = useState({});
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data);
  const { ordenarPor, orden, setSorted } = useSort(setParams);
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  function actualizarResumenDespacho() { fetchData(); setSelected([]); }

  const PaperOutlined = styled(Paper)(() => (noRetirados4Dias > 0 ? { borderWidth: 2, borderColor: "red" } : {}));
  const ChipAlert = styled(Chip)(() => ({ marginLeft: 15, padding: 15, ...(noRetirados4Dias > 0 ? { backgroundColor: "red", color: "white" } : { backgroundColor: "yellow", color: "black" }) }));
  const ChipInfo = styled(Chip)(() => ({ backgroundColor: "yellow", color: "black", marginLeft: 15, padding: 15 }));

  return (
    <Page title={"No Retirados | " + tenant.texts.appName}>
      <Container maxWidth="xl">
        <Grid container sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Grid item xs={"auto"} sx={{ display: "flex" }}>
            <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: "14px", marginBottom: "24px" }}>
              <Link underline="hover" color="inherit" href="/">Home</Link>
              <Typography sx={{ fontSize: "15px", fontWeight: 600 }} color="text.primary">No Retirados</Typography>
            </Breadcrumbs>
          </Grid>
          <Grid item xs={"auto"} sx={{ display: "flex", paddingBottom: "1rem" }}>
            <FiltroContainerNoRetirados name="No Retirados" perfil={"resumen"} initialParams={initialParams} params={params} setParams={setParams} paramsFilter={paramsFilter} setParamsFilter={setParamsFilter} fetchData={fetchData} />
          </Grid>
        </Grid>

        <Grid container>
          <Grid item sx={{ alignItems: "center", justifyContent: "center", marginBottom: 1, flexDirection: "row" }} xs={6}>
            <Paper sx={{ borderRadius: "8px", marginRight: 1 }}>
              <Grid container sx={{ justifyContent: "space-evenly", alignItems: "center" }}>
                <Typography pl={2} py={2} sx={{ fontSize: "18px", fontWeight: 600 }} color="text.primary">No Retirados Totales:<ChipInfo label={noRetiradosTotales} /></Typography>
                <ExportExcelCards dataSet={multiDataSet} nameSheet={"exportacion-no-retirados-totales"} params={params} limit={noRetiradosTotales} />
              </Grid>
            </Paper>
          </Grid>
          <Grid item sx={{ alignItems: "center", justifyContent: "center", marginBottom: 1, flexDirection: "row" }} xs={6}>
            <PaperOutlined variant={noRetirados4Dias ? "outlined" : "elevation"}>
              <Grid container sx={{ justifyContent: "space-evenly", alignItems: "center" }}>
                <Typography pl={2} py={2} sx={{ fontSize: "18px", fontWeight: 600 }} color="text.primary">No Retirados con mas de 4 Dias:
                  <ChipAlert sx={{ [`& .${chipClasses.icon}`]: { color: "white" } }} icon={noRetirados4Dias > 0 ? <WarningIcon /> : undefined} label={noRetirados4Dias} />
                </Typography>
                <ExportExcelCards dataSet={multiDataSet} nameSheet={"exportacion-no-retirados-4-dias"} params={params} limit={noRetirados4Dias} />
              </Grid>
            </PaperOutlined>
          </Grid>
        </Grid>

        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {isFetching && <LinearProgress />}
            <TableToolbar numSelected={selected.length} limit={params.limit} selected={selected} setSelected={setSelected} fetchData={() => actualizarResumenDespacho()} />
            <TableContainer sx={{ opacity: isFetching ? 0.5 : 1 }}>
              <Table>
                <TableHeader ordenarPor={ordenarPor} orden={orden} setSorted={setSorted} numSelected={selected?.length} rowCount={data?.data?.length} onSelectAllClick={handleSelectAllClick} />
                <TableBody>
                  {data?.data?.length > 0
                    ? data.data.map((despacho) => <RowNoRetirados key={despacho._id} despacho={despacho} isSelected={isSelected} onClickSelected={handleClickSelected} perfil="resumen" />)
                    : !isFetching && <TableRow><TableCell colSpan={12} align={"center"}><SearchOffIcon /><Typography>No se encontraron coincidencias</Typography></TableCell></TableRow>}
                  {isFetching && <TableRow><TableCell colSpan={12} align={"center"}><SearchIcon /><Typography>Buscando despachos...</Typography></TableCell></TableRow>}
                </TableBody>
              </Table>
              <PaginacionDespachos cantidad={cantidad} count={data?.total} handleChangeRowPerPage={handleChangeRowPerPage} handleChangePage={handleChangePage} page={page} rowPerPage={rowPerPage} />
            </TableContainer>
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
};

export default NoRetiradosView;
