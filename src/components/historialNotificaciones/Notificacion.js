"use client";

import { Box, Grid, Typography } from "@mui/material";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { useEffect, useState } from "react";
import Link from "next/link";
import clienteAxios from "@/config/axios";
import iconActualizacion from "@/icons/HistorialNotificaciones/actualizaciones.svg";
import iconRobot from "@/icons/HistorialNotificaciones/robot.svg";
import iconSolicitud from "@/icons/HistorialNotificaciones/solicitudes.svg";

const Notificacion = ({ notificacion }) => {
  const [mensaje, setMensaje] = useState(undefined);
  const [nombre, setNombre] = useState(undefined);
  const [fecha, setFecha] = useState(new Date());
  const [icono, setIcon] = useState(iconRobot?.src || iconRobot);

  const handleGoToResumen = async () => {
    try {
      await clienteAxios.put(`/notificaciones/marcar_leidos`, { notificaciones_id: [notificacion._id] });
    } catch (error) {
      // silencioso
    }
  };

  useEffect(() => {
    if (!notificacion) return;
    if (notificacion.fecha) setFecha(new Date(notificacion.fecha));
    setMensaje(notificacion.mensaje);
    if (notificacion.usuario_generador) {
      setNombre(`${notificacion.usuario_generador.nombres || ""} ${notificacion.usuario_generador.apellidos || ""}`.trim());
    }
    if (notificacion.categoria) {
      const ic = notificacion.categoria.nombre === "Solicitud"
        ? iconSolicitud
        : notificacion.categoria.nombre === "Actualizaciones"
          ? iconActualizacion
          : iconRobot;
      setIcon(ic?.src || ic);
    } else {
      setIcon(iconRobot?.src || iconRobot);
    }
  }, [notificacion]);

  const href = notificacion?.numero_despacho ? `/resumen-despachos/${notificacion.numero_despacho}` : "#";

  return (
    <Grid item xs={12} sx={{ border: "2px solid #f3f4f5", borderRadius: "14px", backgroundColor: "#f3f4f5", py: 2, my: 1 }}>
      <Grid container>
        <Grid item align="center" xs={1.5}>
          <Box component="img" src={icono} alt="icon" sx={{ width: 40, height: 40 }} />
        </Grid>
        <Grid item xs={6.5}>
          <Typography sx={{ fontWeight: "bold" }}>
            Despacho <span style={{ fontWeight: "normal", marginRight: "1.5rem" }}>{notificacion?.numero_despacho}</span><br />
            <span style={{ fontWeight: "normal", fontSize: "13px" }}>
              {nombre ? <><span style={{ fontWeight: "bold" }}>{nombre}:</span> </> : null}
              {mensaje}
            </span>
          </Typography>
        </Grid>
        <Grid item xs={2} my="auto" align="center">
          <Typography sx={{ fontSize: "13px" }}>
            {fecha ? formatDistanceToNow(new Date(fecha), { addSuffix: false, locale: es }) : ""}
          </Typography>
        </Grid>
        <Grid item xs={2} my="auto">
          <Link href={href} onClick={handleGoToResumen} style={{ textDecoration: "underline", color: "#00AB55", cursor: "pointer" }}>
            Ir a gestión
          </Link>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default Notificacion;
