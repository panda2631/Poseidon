"use client";

import React, { useState } from "react";
import { Container, Grid, Typography, Button, Table, TableBody, TableCell, TableHead, TableRow, Paper } from "@mui/material";
import * as XLSX from "xlsx";
import Page from "@/components/Page";
import { shadowContainer } from "@/components/containerStyle";
import { postValidacionContenedores, postSubidaContenedores } from "@/api";
import { timedSwal } from "@/helpers/swalHelpers";

function parseSheet(workbook) {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return rows.map((r) => ({
    numero_despacho: r.Despacho || r.despacho || r.numero_despacho || "",
    contenedor: r.Contenedor || r.contenedor || "",
    tipo: r.Tipo || r.tipo || "",
    sello: r.Sello || r.sello || "",
    peso: r.Peso || r.peso || "",
    bultos: r.Bultos || r.bultos || "",
    observacion: r.Observacion || r.observacion || "",
  })).filter((r) => r.numero_despacho || r.contenedor);
}

export default function UploadExcelView() {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data, { type: "array" });
    setRows(parseSheet(wb));
  };

  const validar = async () => {
    try {
      setLoading(true);
      await postValidacionContenedores({ registros: rows });
      timedSwal("success", "Validación OK", "Los contenedores fueron validados.");
    } catch (err) {
      timedSwal("error", "Error al validar", err?.response?.data?.message || "No se pudo validar el archivo.");
    } finally {
      setLoading(false);
    }
  };

  const enviar = async () => {
    try {
      setLoading(true);
      await postSubidaContenedores({ registros: rows });
      timedSwal("success", "Carga enviada", "Los contenedores fueron enviados.");
      setRows([]);
      setFileName("");
    } catch (err) {
      timedSwal("error", "Error al enviar", err?.response?.data?.message || "No se pudo enviar la carga.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Subida de contenedores">
      <Container maxWidth="xl">
        <Grid container sx={{ ...shadowContainer, p: 3 }} spacing={2}>
          <Grid item xs={12}>
            <Typography variant="h5">Subida de contenedores</Typography>
            <Typography variant="body2" color="text.secondary">Carga un Excel con columnas Despacho, Contenedor, Tipo, Sello, Peso, Bultos, Observacion.</Typography>
          </Grid>
          <Grid item xs={12} sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
            <Button variant="outlined" component="label" disabled={loading}>
              Seleccionar archivo
              <input hidden type="file" accept=".xlsx,.xls,.csv" onChange={onFile} />
            </Button>
            <Typography variant="body2">{fileName || "Sin archivo"}</Typography>
            <Button variant="contained" onClick={validar} disabled={!rows.length || loading}>Validar</Button>
            <Button variant="contained" color="success" onClick={enviar} disabled={!rows.length || loading}>Enviar</Button>
          </Grid>
          <Grid item xs={12}>
            <Paper variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {['Despacho','Contenedor','Tipo','Sello','Peso','Bultos','Observación'].map((h) => <TableCell key={h}>{h}</TableCell>)}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.slice(0, 100).map((r, i) => (
                    <TableRow key={i}>
                      <TableCell>{r.numero_despacho}</TableCell>
                      <TableCell>{r.contenedor}</TableCell>
                      <TableCell>{r.tipo}</TableCell>
                      <TableCell>{r.sello}</TableCell>
                      <TableCell>{r.peso}</TableCell>
                      <TableCell>{r.bultos}</TableCell>
                      <TableCell>{r.observacion}</TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 && (
                    <TableRow><TableCell colSpan={7} align="center">Sin datos cargados</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Paper>
            {rows.length > 100 && <Typography variant="caption">Mostrando 100 de {rows.length} filas.</Typography>}
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
}
