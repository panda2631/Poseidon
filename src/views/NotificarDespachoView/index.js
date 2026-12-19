"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Container, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import Notificar from "@/components/despachos/Notificar";
import Page from "@/components/Page";
import tenant from "@/tenants";
import clienteAxios from "@/config/axios";

const headers = ["N° Despacho", "Cliente", "Ejecutivo", "ETA Llegada", "Bulto", "Aduana", "Nave", "Manifiesto", "Salida / Carga Programada", "Estado"];

export default function NotificarDespacho() {
  const params = useParams();
  const idDespacho = Array.isArray(params?.idDespacho) ? params.idDespacho[0] : params?.idDespacho;
  const [despacho, setDespacho] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!idDespacho) return;
      setLoading(true);
      try {
        const res = await clienteAxios.get(`/despachos/${idDespacho}`);
        if (mounted) setDespacho(res?.data?.despacho || res?.data || null);
      } catch (e) {
        if (mounted) setDespacho(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [idDespacho]);

  return (
    <Page title={`Notificar Despacho | ${tenant.texts.appName}`}>
      <Container maxWidth="xl">
        <Grid container sx={{ backgroundColor: "#FFFFFF", borderRadius: "6px", width: "100%", boxShadow: "0px 2px 6px #D4D4D4", padding: "20px 30px", marginBottom: "10px" }}>
          <Grid item xs={12}>
            {despacho ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      {headers.map((name, i) => (<TableCell key={i}>{name}</TableCell>))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>{despacho?.numero_despacho ?? despacho?.idDespacho ?? idDespacho}</TableCell>
                      <TableCell>{despacho?.cliente ?? despacho?.nombre_cliente ?? "-"}</TableCell>
                      <TableCell>{despacho?.ejecutivo ?? despacho?.nombre_ejecutivo ?? "-"}</TableCell>
                      <TableCell>{despacho?.eta ?? despacho?.ETALlegada ?? despacho?.eta_llegada ?? "-"}</TableCell>
                      <TableCell>{despacho?.bulto ?? despacho?.bultos ?? "-"}</TableCell>
                      <TableCell>{despacho?.aduana ?? despacho?.nombre_aduana ?? "-"}</TableCell>
                      <TableCell>{despacho?.nave ?? "-"}</TableCell>
                      <TableCell>{despacho?.manifiesto ?? "-"}</TableCell>
                      <TableCell>{despacho?.cargaProgramada ?? despacho?.salida_carga_programada ?? "-"}</TableCell>
                      <TableCell>{despacho?.estado ?? despacho?.estado_despacho ?? "-"}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography color="text.secondary">
                {loading ? "Cargando despacho..." : (idDespacho ? "No se encontró el despacho." : "Selecciona un despacho para notificar.")}
              </Typography>
            )}
          </Grid>
        </Grid>
        <Grid container sx={{ backgroundColor: "#FFFFFF", borderRadius: "6px", width: "100%", boxShadow: "0px 2px 6px #D4D4D4", padding: "20px 30px", marginBottom: "10px" }}>
          <Grid item xs={12}>
            <Notificar />
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
}
