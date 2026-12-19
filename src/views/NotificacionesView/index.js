"use client";

import { Button, Container, Grid, TextField, Typography } from "@mui/material";
import Page from "@/components/Page";
import tenant from "@/tenants";

export default function Notificaciones() {
  const dateSx = {
    width: { xs: "130px", sm: "190px" },
    "& fieldset": { border: "none", borderRadius: 0 }
  };

  return (
    <Page title={`Notificaciones | ${tenant.texts.appName}`}>
      <Container maxWidth="xl">
        <Grid container sx={{ backgroundColor: "#FFFFFF", borderRadius: "6px", width: "100%", boxShadow: "0px 2px 6px #D4D4D4", padding: "20px 30px", marginBottom: "10px" }}>
          <Grid item xs={12} mb={2}>
            <Typography>Notificaciones</Typography>
          </Grid>
          <Grid item xs={12} md="auto" mb={{ xs: 1, md: "auto" }} my="auto" mr={{ xs: 0, md: 2 }}>
            <Typography>Despacho: </Typography>
          </Grid>
          <Grid item xs={12} md={3} lg={2}>
            <TextField type="number" size="small" fullWidth />
          </Grid>
          <Grid item xs={12} md="auto" my={{ xs: 1, md: "auto" }} mr={{ xs: 0, md: 2 }}>
            <Typography>Fechas: </Typography>
          </Grid>
          <Grid item xs={12} md={6} lg="auto">
            <TextField type="date" size="small" sx={{ ...dateSx, "& fieldset": { border: "none", borderTop: "1px solid #eaeaea", borderBottom: "1px solid #eaeaea", borderLeft: "1px solid #eaeaea", borderTopLeftRadius: "10px", borderBottomLeftRadius: "10px", borderTopRightRadius: 0, borderBottomRightRadius: 0 } }} />
            <TextField type="date" size="small" sx={{ ...dateSx, "& fieldset": { border: "none", borderTop: "1px solid #eaeaea", borderBottom: "1px solid #eaeaea", borderRight: "1px solid #eaeaea", borderTopRightRadius: "10px", borderBottomRightRadius: "10px", borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } }} />
          </Grid>
          <Grid item xs={6} lg={2} my="auto" align="center">
            <Button>Filtrar</Button>
          </Grid>
          <Grid item xs={6} lg={2} ml={{ lg: 4 }} align="center" my="auto">
            <Button variant="contained">Descargar Excel</Button>
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
}
