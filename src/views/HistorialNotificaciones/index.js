"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Box, Button, Checkbox, Container, FormControlLabel, Grid, Pagination, Typography } from "@mui/material";
import Categoria from "@/components/historialNotificaciones/Categoria";
import Notificacion from "@/components/historialNotificaciones/Notificacion";
import LoadingScreen from "@/components/LoadingScreen";
import Page from "@/components/Page";
import clienteAxios from "@/config/axios";
import { timedSwal } from "@/helpers/swalHelpers";
import iconActualizacion from "@/icons/HistorialNotificaciones/actualizaciones.svg";
import iconCon from "@/icons/HistorialNotificaciones/contenedor.svg";
import iconRobot from "@/icons/HistorialNotificaciones/robot.svg";
import iconSolicitud from "@/icons/HistorialNotificaciones/solicitudes.svg";
import iconTodas from "@/icons/HistorialNotificaciones/todas.svg";
import { container_shadow } from "@/views/DespachoController";
import tenant from "@/tenants";

const getCategorias = (categoria) => [
  { title: "Todas", selected: categoria === "todas", name: "todas", image: iconTodas, id_categoria: "" },
  { selected: categoria === "robot_tgr", title: "Comprobante TGR", name: "robot_tgr", image: iconRobot, id_categoria: "6082eff2d6841f000b22065e" },
  { selected: categoria === "robot_auto", title: "Insc. Automática", name: "robot_auto", image: iconRobot, id_categoria: "6082eff2d6841f000b22065e" },
  { selected: categoria === "actualizaciones", title: "Actualizaciones", name: "actualizaciones", image: iconActualizacion, id_categoria: "60d34cfd1af2bf000afba09d" },
  { selected: categoria === "solicitudes", title: "Solicitudes", name: "solicitudes", image: iconSolicitud, id_categoria: "60cd01077cee67000a540616" },
  { selected: categoria === "ins_contenedores", title: "Insc. Contenedores", name: "ins_contenedores", image: iconCon, id_categoria: "60f0a5d9fa96bb000a19c20a" }
];

export default function HistorialNotificaciones() {
  const [leidos, setLeidos] = useState(true);
  const [notificaciones, setNotificaciones] = useState([]);
  const [countNoti, setCount] = useState(undefined);
  const [categoria, setCategoria] = useState("todas");
  const [loading, setLoading] = useState(true);
  const [paginacion, setPaginacion] = useState({ notPorPagina: 10, paginaActual: 1 });
  const [idCategoria, setId] = useState(undefined);
  const [userId, setUserId] = useState(null);

  const { notPorPagina, paginaActual } = paginacion;
  const categorias = getCategorias(categoria);

  const getNotificaciones = async (id_categoria, l = leidos, page = paginaActual, uid = userId) => {
    if (!uid) return;
    try {
      const skip = page * 10 - 10;
      const response = await clienteAxios.post(`/notificaciones/${uid}`, { no_leidos: l, skip, limit: notPorPagina, categoria_id: id_categoria });
      const responseCount = await clienteAxios.post(`/notificaciones/${uid}/count`, { no_leidos: l, categoria_id: id_categoria });
      if (response.status === 200 && Array.isArray(response.data?.data)) setNotificaciones(response.data.data);
      if (responseCount.status === 200) setCount(Math.ceil((responseCount.data?.notificaciones || 0) / 10));
    } catch (error) {
      // silencioso
    }
  };

  const changeLeidos = (e) => {
    const valor = !e.target.checked;
    setLeidos(valor);
    getNotificaciones(idCategoria, valor, paginaActual, userId);
  };

  const changeCategoria = (name, id_categoria) => () => {
    setCategoria(name);
    setId(id_categoria);
    setPaginacion({ notPorPagina: 10, paginaActual: 1 });
    getNotificaciones(id_categoria, leidos, 1, userId);
  };

  const handleChangePage = (_event, newPage) => {
    const next = { notPorPagina: 10 * newPage, paginaActual: newPage };
    setPaginacion(next);
    getNotificaciones(idCategoria, leidos, newPage, userId);
  };

  useEffect(() => {
    const raw = typeof window !== "undefined" ? localStorage.getItem("UserLogged") : null;
    if (!raw) { setLoading(false); return; }
    let user;
    try { user = JSON.parse(raw); } catch { setLoading(false); return; }
    setUserId(user?._id);
    const load = async () => {
      try {
        const skip = paginaActual * 10 - 10;
        const response = await clienteAxios.post(`/notificaciones/${user._id}`, { no_leidos: leidos, skip, limit: notPorPagina, categoria_id: idCategoria });
        const responseCount = await clienteAxios.post(`/notificaciones/${user._id}/count`, { no_leidos: leidos, categoria_id: idCategoria });
        if (responseCount.status === 200) setCount(Math.ceil((responseCount.data?.notificaciones || 0) / 10));
        if (response.status === 200 && Array.isArray(response.data?.data)) setNotificaciones(response.data.data);
        else timedSwal("error", "Ocurrió un error", "No se lograron obtener tus notificaciones, por favor reintenta.");
      } catch (error) {
        timedSwal("error", "Ocurrió un error", "No se lograron obtener tus notificaciones, por favor reintenta.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [paginaActual]);

  if (loading) return <LoadingScreen />;

  return (
    <Page title={`Historial de Notificaciones | ${tenant.texts.appName}`}>
      <Container maxWidth="xl">
        <Grid container>
          <Grid item xs={12} md={3.5} mr={{ md: 2 }} sx={{ ...container_shadow }}>
            <Box sx={{ backgroundColor: "#F4F6F8", pl: 3, py: 2, borderRadius: "8px" }}>
              <Typography>Categorías</Typography>
            </Box>
            <Grid container>
              {categorias.map((c, i) => (
                <Categoria key={i} {...c} leidos={leidos} onClick={changeCategoria(c.name, c.id_categoria)} />
              ))}
            </Grid>
          </Grid>
          <Grid item xs={12} md={8.3} sx={{ ...container_shadow }}>
            <Grid container sx={{ backgroundColor: "#F4F6F8", pl: 3, py: 2, borderRadius: "8px" }}>
              <Grid item xs={8} my="auto">
                <Typography>Notificaciones</Typography>
              </Grid>
              <Grid item xs={4} my="auto" pr={3} align="right">
                <FormControlLabel
                  labelPlacement="start"
                  control={<Checkbox onChange={changeLeidos} checked={leidos !== true} name="leidos" />}
                  label="Leídos"
                />
              </Grid>
            </Grid>
            <Grid container mt={2} sx={{ maxHeight: "640px", overflowY: "auto" }}>
              {notificaciones?.length > 0 ? notificaciones.map((notificacion, i) => (
                <Notificacion key={notificacion?._id || i} notificacion={notificacion} />
              )) : (
                <Grid item xs={12} sx={{ p: 2 }}><Typography color="text.secondary">No hay notificaciones.</Typography></Grid>
              )}
            </Grid>
            <Grid item xs={12} align="right">
              <Pagination sx={{ py: 2 }} count={countNoti || 0} page={paginaActual} onChange={handleChangePage} />
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
}
