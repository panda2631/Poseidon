"use client";

import { Breadcrumbs, Container, Grid, LinearProgress, Link, Table, TableBody, TableCell, TableContainer, TableRow, Typography, Box, Paper, BottomNavigation } from "@mui/material";
import { shadowContainer } from "@/components/containerStyle";
import LoadingScreen from "@/components/LoadingScreen";
import { RowDespachos } from "@/components/ResumenDespachoV3/RowDespachos";
import { RowDespachosMobile } from "@/components/ResumenDespachoV3/RowDespachosMobile";
import useGetDespachosData from "@/hooks/api/home/useGetDespachosData";
import Page from "@/components/Page";
import { FiltroContainer } from "@/components/FiltroV4/FiltroContainer";
import { PaginacionDespachos } from "@/components/ResumenDespachoV3/PaginacionDespachos";
import { usePagination } from "@/hooks/usePagination";
import useSelection from "@/hooks/useSelection";
import { TableToolbar } from "@/components/ResumenDespachoV3/TableToolbar";
import useSort from "@/hooks/useSort";
import { TableHeader } from "@/components/ResumenDespachoV3/TableHeader";
import InformacionEstados from "@/components/InformacionEstados";
import { getUsuarioLogeado } from "@/utils/getUsuarioLogeado";
import SearchIcon from "@mui/icons-material/Search";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { DrawerDetalle } from "@/components/ResumenDespachoV3/DrawerDetalle";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import tenant from "@/tenants";

const ResumenDespachosView = ({ routeParams = {} }) => {
  const user = getUsuarioLogeado() || {};
  const idUsuarioLogeado = user._id;
  const searchParams = useSearchParams();

  const calendario = routeParams.calendario ?? searchParams.get("calendario");
  const nave_filtro = routeParams.nave_filtro ?? searchParams.get("nave_filtro");
  const filtro_entregados = routeParams.filtro_entregados ?? searchParams.get("filtro_entregados");
  const manifiesto = routeParams.manifiesto ?? searchParams.get("manifiesto");
  const nombre_aduana = routeParams.nombre_aduana ?? searchParams.get("nombre_aduana");
  const nombre_nave = routeParams.nombre_nave ?? searchParams.get("nombre_nave");
  const filtro_din = routeParams.filtro_din ?? searchParams.get("filtro_din");
  const aduana_filtro = routeParams.aduana_filtro ?? searchParams.get("aduana_filtro");
  const cantidad = routeParams.cantidad ?? searchParams.get("cantidad");

  let filtroAduana = undefined;
  if (aduana_filtro === "SAN ANTONIO") filtroAduana = ["SAN ANTONIO"];
  if (aduana_filtro === "VALPARAISO") filtroAduana = ["VALPARAISO"];

  let filtroDin = undefined;
  if (filtro_din === "true") filtroDin = true;
  else if (filtro_din === "false") filtroDin = false;

  const [params, setParams] = useState({
    calendario: calendario ? true : false,
    considerar_entregados: filtro_entregados == "true" ? true : false,
    din_aceptado: filtroDin,
    nave: nave_filtro !== undefined && nave_filtro !== null ? [nave_filtro] : [],
    aduana: filtroAduana !== undefined ? filtroAduana : [],
    limit: calendario ? Number(cantidad) : 50,
    numero_despacho: undefined,
    manifiesto: manifiesto ? [manifiesto] : [],
    nombre_nave: nombre_nave ? nombre_nave : "",
    nombre_aduana: nombre_aduana ? nombre_aduana : "",
    skip: 0,
    sort_eta: -1,
    id_usuario: idUsuarioLogeado
  });

  const { data, isFetching, isLoading, fetchData } = useGetDespachosData(params);
  const [paramsFilter, setParamsFilter] = useState({});
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data);
  const { ordenarPor, orden, setSorted } = useSort(setParams);
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  function actualizarResumenDespacho() { fetchData(); setSelected([]); }

  const [width, setWidth] = useState(1200);
  useEffect(() => {
    function handleWindowSizeChange() { setWidth(window.innerWidth); }
    handleWindowSizeChange();
    window.addEventListener("resize", handleWindowSizeChange);
    return () => window.removeEventListener("resize", handleWindowSizeChange);
  }, []);
  const isMobile = width <= 900;

  const [showDetails, setShowDetails] = useState(false);
  const [details, setDetails] = useState(null);
  const [, setModalCarpetaCerrado] = useState(false);

  const toggleDrawer = (open) => (event) => {
    if (event && event.type === "keydown" && (event.key === "Tab" || event.key === "Shift")) return;
    setShowDetails(open);
  };

  if (isLoading === true) return <LoadingScreen />;

  return (
    <Page title={"Resumen Despachos | " + tenant.texts.appName}>
      <Container maxWidth="xl">
        <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: "14px", marginBottom: "24px" }}>
          <Link underline="hover" color="inherit" href="/">Home</Link>
          <Typography sx={{ fontSize: "15px", fontWeight: 600 }} color="text.primary">Resumen Despachos</Typography>
        </Breadcrumbs>

        <FiltroContainer name="Resumen de despachos" perfil={"resumen"} params={params} setParams={setParams} paramsFilter={paramsFilter} setParamsFilter={setParamsFilter} onSelectAllClick={handleSelectAllClick} />

        {!isMobile && (
          <Grid container sx={{ ...shadowContainer }}>
            <Grid item xs={12}>
              {isFetching && <LinearProgress />}
              <InformacionEstados />
              <TableToolbar numSelected={selected.length} selected={selected} setSelected={setSelected} fetchData={() => actualizarResumenDespacho()} />
              <TableContainer sx={isFetching ? { opacity: 0.5 } : {}}>
                <Table>
                  <TableHeader ordenarPor={ordenarPor} orden={orden} setSorted={setSorted} numSelected={selected?.length} rowCount={data?.data?.length} onSelectAllClick={handleSelectAllClick} />
                  <TableBody>
                    {data?.data?.length > 0
                      ? data.data.map((despacho) => <RowDespachos key={despacho._id} despacho={despacho} isSelected={isSelected} onClickSelected={handleClickSelected} />)
                      : !isFetching && <TableRow><TableCell colSpan={12} align={"center"}><SearchOffIcon /><Typography>No se encontraron coincidencias</Typography></TableCell></TableRow>}
                    {isFetching && <TableRow><TableCell colSpan={12} align={"center"}><SearchIcon /><Typography>Buscando despachos...</Typography></TableCell></TableRow>}
                  </TableBody>
                </Table>
                <PaginacionDespachos cantidad={cantidad} count={data?.cantidad_despachos} handleChangeRowPerPage={handleChangeRowPerPage} handleChangePage={handleChangePage} page={page} rowPerPage={rowPerPage} />
              </TableContainer>
            </Grid>
          </Grid>
        )}
        {isMobile && (
          <>
            <TableToolbar numSelected={selected.length} selected={selected} setSelected={setSelected} fetchData={() => actualizarResumenDespacho()} />
            <Grid container sx={{ justifyContent: "space-between" }}>
              {data?.data?.length > 0
                ? data.data.map((despacho) => <RowDespachosMobile key={despacho._id} despacho={despacho} onClickSelected={handleClickSelected} isSelected={isSelected} setShowDetails={setShowDetails} setDetails={setDetails} />)
                : !isFetching && <TableRow><TableCell colSpan={12} align={"center"}><SearchOffIcon /><Typography>No se encontraron coincidencias</Typography></TableCell></TableRow>}
              {isFetching && <Grid item xs={12}><Box display="flex" justifyContent="center"><SearchIcon /><Typography>Buscando despachos...</Typography></Box></Grid>}
              <Paper sx={{ position: "fixed", bottom: 0, left: 0, right: 0, height: 75 }} elevation={3}>
                <BottomNavigation>
                  <PaginacionDespachos cantidad={cantidad} count={data?.cantidad_despachos} handleChangeRowPerPage={handleChangeRowPerPage} handleChangePage={handleChangePage} page={page} rowPerPage={rowPerPage} />
                </BottomNavigation>
              </Paper>
            </Grid>
          </>
        )}
        <DrawerDetalle details={details} showDetails={showDetails} toggleDrawer={toggleDrawer} fetchData={fetchData} setModalCarpetaCerrado={setModalCarpetaCerrado} />
      </Container>
    </Page>
  );
};

export default ResumenDespachosView;

