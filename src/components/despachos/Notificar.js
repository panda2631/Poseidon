"use client";

import { useEffect, useState } from "react";
import { Box, Button, Grid, IconButton, TextField, Typography } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CircularProgressWithLabel from "@/components/circularProgress";

const arrDocumentos = ["Documento adjuntado 1", "Documento adjuntado 2", "Documento adjuntado 3", "Documento adjuntado 4", "Documento adjuntado 5", "Sin adjuntar", "Sin adjuntar"];

export default function Notificar() {
  return (
    <Grid container>
      <Grid item xs={12} sx={{ backgroundColor: "#F4F6F8", borderRadius: "10px" }}>
        <Typography align="left" my={2} pl={2}>Gestión del progreso</Typography>
      </Grid>

      <Grid item xs={12} lg={4} sx={{ borderRight: { lg: "2px solid #EBEBEB" }, borderBottom: { xs: "2px solid #EBEBEB", lg: "none" } }}>
        <Grid container>
          <Grid item xs={12} align="center">
            <Typography my={3} align="center">Total documentos</Typography>
            <CircularProgressWithLabel value={80} size="9rem" />
          </Grid>
          <Grid item mt={3} xs={12} align="center">
            <Typography align="center" mr={5} display="inline">Documentos adjuntos </Typography>
            <Button variant="contained">Imprimir</Button>
          </Grid>
          <Grid item xs={12} mt={3} align="center">
            <Documentos />
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12} lg={4} sx={{ borderRight: { lg: "2px solid #EBEBEB" }, borderBottom: { xs: "2px solid #EBEBEB", lg: "none" } }}>
        <Grid container>
          <Grid item xs={12} md={7} mx="auto">
            <Typography align="left" my={3}>Mis apuntes</Typography>
          </Grid>
          <HistorialApuntes />
        </Grid>
      </Grid>

      <Grid item xs={12} lg={4}>
        <Grid container>
          <Grid item xs={12} md={7} lg={9} mx="auto">
            <Typography align="left" my={3}>Notificación de alerta</Typography>
          </Grid>
          <NotificacionAlerta />
        </Grid>
      </Grid>
    </Grid>
  );
}

function Documentos() {
  return (
    <Grid container sx={{ px: { xs: 2, md: 4 }, mb: 2 }}>
      {arrDocumentos.map((documento, i) => (
        <Grid container key={i} sx={{ mb: 1 }}>
          <Grid item xs={8} align="left" my="auto">
            <li><Typography display="inline">{documento}</Typography></li>
          </Grid>
          <Grid item xs={4}>
            <IconButton aria-label="ver documento">
              <VisibilityOutlinedIcon color={!documento.includes("Documento") ? "disabled" : "inherit"} />
            </IconButton>
          </Grid>
        </Grid>
      ))}
    </Grid>
  );
}

function HistorialApuntes() {
  return (
    <>
      <Grid item xs={12} md={7} mx="auto" align="right">
        <TextField fullWidth multiline rows={6} />
        <Button sx={{ marginTop: "15px" }} variant="contained">Ingresar apunte</Button>
      </Grid>
      <Grid item xs={12} md={7} my={3} mx="auto">
        <Typography align="left">Historial de apuntes</Typography>
      </Grid>
      <Grid container sx={{ px: { xs: 2, md: 4 }, my: 3 }}>
        {[1, 2, 3].map((n) => (
          <Grid container key={n} sx={{ mb: 2 }}>
            <Grid item xs={8} align="left" my="auto">
              <li><Typography display="inline">Falta el documento</Typography></li>
            </Grid>
            <Grid item xs={4}>
              <Typography display="inline">2/3/2021</Typography>
            </Grid>
          </Grid>
        ))}
      </Grid>
    </>
  );
}

function NotificacionAlerta() {
  const [btns, setBtns] = useState([]);
  useEffect(() => { setBtns(Array.from({ length: 8 }, () => "Mensaje Auto")); }, []);

  return (
    <>
      <Grid item xs={12} md={7} lg={9} mx="auto">
        <TextField fullWidth multiline rows={6} />
      </Grid>
      <Grid container sx={{ px: { xs: 2, md: 4 } }}>
        {btns.map((btn, i) => (
          <Grid key={i} my={2} item xs={6} align="center">
            <Button variant="outlined">{btn}</Button>
          </Grid>
        ))}
      </Grid>
      <Grid item xs={12} md={7} mt={4} mx="auto" align="right">
        <Button variant="contained">Enviar</Button>
      </Grid>
    </>
  );
}
