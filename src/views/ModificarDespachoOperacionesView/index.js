"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Container, Grid, Typography, LinearProgress, TextField, Button, Table, TableBody, TableCell, TableHead, TableRow, Paper } from "@mui/material";
import Page from "@/components/Page";
import { shadowContainer } from "@/components/containerStyle";
import clienteAxios from "@/config/axios";
import clienteAxiosCloud from "@/config/axiosCloud";
import { timedSwal } from "@/helpers/swalHelpers";

export default function ModificarDespachoOperacionesView() {
  const params = useParams();
  const numeroDespacho = params?.numero_despacho;
  const [despacho, setDespacho] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await clienteAxiosCloud.post('/despachos/operador/search_by', { numero_despacho: numeroDespacho });
        const item = res?.data?.data?.[0] || res?.data?.[0] || null;
        if (mounted) setDespacho(item);
      } catch (e) {
        // fallback
        try {
          const res2 = await clienteAxios.post('/despachos/search_detail', { numero_despacho: numeroDespacho });
          if (mounted) setDespacho(res2?.data || null);
        } catch (e2) {
          if (mounted) setDespacho(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (numeroDespacho) load();
    return () => { mounted = false; };
  }, [numeroDespacho]);

  const guardar = async () => {
    if (!despacho?._id && !despacho?.numero_despacho) return;
    try {
      setSaving(true);
      await clienteAxios.put('/despachos', { id: { numero_despacho: despacho.numero_despacho }, changes: despacho });
      timedSwal('success', 'Guardado', 'Despacho actualizado.');
    } catch (e) {
      timedSwal('error', 'Error', e?.response?.data?.message || 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  };

  const setField = (k, v) => setDespacho((d) => ({ ...(d || {}), [k]: v }));

  return (
    <Page title={`Modificar Despacho ${numeroDespacho || ''}`}>
      <Container maxWidth="xl">
        <Grid container sx={{ ...shadowContainer, p: 3 }} spacing={2}>
          <Grid item xs={12} sx={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <Typography variant="h5">Modificar despacho (Operaciones)</Typography>
            <Button variant="outlined" href="/mi-gestion">Volver</Button>
          </Grid>
          {loading && <Grid item xs={12}><LinearProgress /></Grid>}
          {!loading && !despacho && <Grid item xs={12}><Typography>No se encontró el despacho.</Typography></Grid>}
          {!loading && despacho && (
            <>
              <Grid item xs={12} md={3}><TextField fullWidth label="N° Despacho" value={despacho.numero_despacho || ''} disabled size="small" /></Grid>
              <Grid item xs={12} md={5}><TextField fullWidth label="Cliente" value={despacho.nombreCliente || despacho.cliente || ''} onChange={(e)=>setField('nombreCliente', e.target.value)} size="small" /></Grid>
              <Grid item xs={12} md={4}><TextField fullWidth label="Aduana" value={despacho.AduanaNombre || despacho.aduana || ''} onChange={(e)=>setField('AduanaNombre', e.target.value)} size="small" /></Grid>
              <Grid item xs={12} md={4}><TextField fullWidth label="Nave" value={despacho.nave || ''} onChange={(e)=>setField('nave', e.target.value)} size="small" /></Grid>
              <Grid item xs={12} md={4}><TextField fullWidth label="Manifiesto" value={despacho.manifiesto || ''} onChange={(e)=>setField('manifiesto', e.target.value)} size="small" /></Grid>
              <Grid item xs={12} md={4}><TextField fullWidth label="Tipo carga" value={despacho.carga_maritima || despacho.tipo_carga || ''} onChange={(e)=>setField('carga_maritima', e.target.value)} size="small" /></Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ mt: 1, mb: 1 }}>Contenedores / Bultos</Typography>
                <Paper variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Contenedor / Bulto</TableCell>
                        <TableCell>Tipo</TableCell>
                        <TableCell>Sello</TableCell>
                        <TableCell>Peso</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(despacho.contenedores || despacho.bultos || []).length === 0 && (
                        <TableRow><TableCell colSpan={4} align="center">Sin contenedores/bultos</TableCell></TableRow>
                      )}
                      {(despacho.contenedores || despacho.bultos || []).map((c, i) => (
                        <TableRow key={i}>
                          <TableCell>{c.numero_contenedor || c.contenedor || c.numero_bulto || '-'}</TableCell>
                          <TableCell>{c.tipo_contenedor || c.tipo || '-'}</TableCell>
                          <TableCell>{c.sello || '-'}</TableCell>
                          <TableCell>{c.peso || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
              </Grid>

              <Grid item xs={12} sx={{ display:'flex', gap:2 }}>
                <Button variant="contained" onClick={guardar} disabled={saving}>Guardar</Button>
                <Button variant="outlined" href={`/despacho-controller/${numeroDespacho}`}>Ver en controlador</Button>
              </Grid>
            </>
          )}
        </Grid>
      </Container>
    </Page>
  );
}
