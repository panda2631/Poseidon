"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Container, Grid, Typography, LinearProgress, TextField, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";
import Page from "@/components/Page";
import { shadowContainer } from "@/components/containerStyle";
import clienteAxios from "@/config/axios";

export default function ModificarDespachoEjecutivoView() {
  const params = useParams();
  const numeroDespacho = params?.numero_despacho;
  const [despacho, setDespacho] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await clienteAxios.post('/despachos/search_detail', { numero_despacho: numeroDespacho });
        if (mounted) setDespacho(res?.data || null);
      } catch (e) {
        if (mounted) setDespacho(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (numeroDespacho) load();
    return () => { mounted = false; };
  }, [numeroDespacho]);

  return (
    <Page title={`Despacho Ejecutivo ${numeroDespacho || ''}`}>
      <Container maxWidth="xl">
        <Grid container sx={{ ...shadowContainer, p: 3 }} spacing={2}>
          <Grid item xs={12} sx={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <Typography variant="h5">Modificar despacho (Ejecutivo)</Typography>
            <Button variant="outlined" href="/mi-gestion-ejecutivo">Volver</Button>
          </Grid>
          {loading && <Grid item xs={12}><LinearProgress /></Grid>}
          {!loading && !despacho && <Grid item xs={12}><Typography>No se encontró el despacho.</Typography></Grid>}
          {!loading && despacho && (
            <>
              {[
                ['N° Despacho', despacho.numero_despacho],
                ['Cliente', despacho.nombreCliente || despacho.cliente],
                ['Aduana', despacho.AduanaNombre || despacho.aduana],
                ['Nave', despacho.nave],
                ['Manifiesto', despacho.manifiesto],
                ['Ejecutivo', despacho.ejecutivoNombre],
              ].map(([label, value]) => (
                <Grid item xs={12} md={4} key={label}><TextField fullWidth size="small" label={label} value={value || ''} InputProps={{ readOnly: true }} /></Grid>
              ))}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mt: 1, mb: 1 }}>Contenedores</Typography>
                <Paper variant="outlined">
                  <Table size="small">
                    <TableHead><TableRow><TableCell>Contenedor</TableCell><TableCell>Tipo</TableCell><TableCell>Sello</TableCell><TableCell>Peso</TableCell></TableRow></TableHead>
                    <TableBody>
                      {(despacho.contenedores || []).length === 0 && <TableRow><TableCell colSpan={4} align="center">Sin contenedores</TableCell></TableRow>}
                      {(despacho.contenedores || []).map((c, i) => (
                        <TableRow key={i}><TableCell>{c.numero_contenedor || '-'}</TableCell><TableCell>{c.tipo_contenedor || '-'}</TableCell><TableCell>{c.sello || '-'}</TableCell><TableCell>{c.peso || '-'}</TableCell></TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
              </Grid>
            </>
          )}
        </Grid>
      </Container>
    </Page>
  );
}
