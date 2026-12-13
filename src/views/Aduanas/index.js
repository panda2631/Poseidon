"use client";

import { useState } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import { shadowContainer } from "@/components/containerStyle";
import { Box, TextField, Button, Grid, Typography, TableContainer, Table, TableBody, TableHead, TableCell, TableRow } from "@mui/material";
import Page from "@/components/Page";
import { getCalendarioAduana, putCalendarioAduana } from "@/api";
import tenant from "@/tenants";

function fmtDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function endOfMonth(d) { return new Date(d.getFullYear(), d.getMonth() + 1, 0); }
function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
function diffMonths(a, b) { return (a.getFullYear() - b.getFullYear()) * 12 + (a.getMonth() - b.getMonth()); }
function isBeforeOrEqual(a, b) { return new Date(a) <= new Date(b); }
function isAfterOrEqual(a, b) { return new Date(a) >= new Date(b); }

const Aduanas = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const now = new Date();
  const [fechaInicial, setFechaInicial] = useState(fmtDate(startOfMonth(now)));
  const [fechaCierre, setFechaCierre] = useState(fmtDate(endOfMonth(now)));

  return (
    <Page title={"Calendario de Arribo Aduanas | " + tenant.texts.appName}>
      {!loading && (
        <Grid container sx={{ justifyContent: "center", alignItems: "center" }}>
          <Grid item lg={10} xs={12}>
            <Grid container sx={{ ...shadowContainer, gap: 2, alignItems: "center" }}>
              <Grid item xs={12}>
                <Typography variant="h6">Calendario de Arribo Aduanas</Typography>
              </Grid>
              <Grid item>
                <TextField
                  type="date"
                  label="Fecha desde"
                  InputLabelProps={{ shrink: true }}
                  size="small"
                  value={fechaInicial}
                  onChange={(event) => {
                    if (!event.target.value) return;
                    const v = event.target.value;
                    if (isBeforeOrEqual(fechaCierre, v)) { setFechaInicial(fmtDate(startOfMonth(addMonths(new Date(fechaCierre), -1)))); return; }
                    if (diffMonths(new Date(fechaCierre), new Date(v)) > 12) { setFechaInicial(fmtDate(startOfMonth(addMonths(new Date(fechaCierre), -12)))); return; }
                    setFechaInicial(v);
                  }}
                />
              </Grid>
              <Grid item>
                <TextField
                  type="date"
                  label="Fecha hasta"
                  InputLabelProps={{ shrink: true }}
                  size="small"
                  value={fechaCierre}
                  onChange={(event) => {
                    if (!event.target.value) return;
                    const v = event.target.value;
                    if (isAfterOrEqual(fechaInicial, v)) { setFechaCierre(fmtDate(endOfMonth(addMonths(new Date(fechaInicial), 1)))); return; }
                    if (diffMonths(new Date(v), new Date(fechaInicial)) > 12) { setFechaCierre(fmtDate(endOfMonth(addMonths(new Date(fechaInicial), 12)))); return; }
                    setFechaCierre(v);
                  }}
                />
              </Grid>
              <Grid item>
                <Button variant="contained" onClick={() => {
                  setLoading(true);
                  getCalendarioAduana({ fecha_inicio: fechaInicial, fecha_termino: fechaCierre })
                    .then((response) => { setData((response.data || []).map((d) => ({ ...d, editar: false }))); })
                    .finally(() => setLoading(false));
                }}>Buscar</Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}

      {!loading && data.length > 0 && (
        <Grid container sx={{ justifyContent: "center", alignItems: "center", mt: 2 }}>
          <Grid item lg={10} xs={12}>
            <Grid container sx={shadowContainer}>
              <TableContainer>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>Aduana</TableCell>
                      <TableCell>Manifiesto</TableCell>
                      <TableCell>Nave</TableCell>
                      <TableCell>ETA</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((row, rowIdx) => (
                      <TableRow key={`tr-${rowIdx}`} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                        <TableCell>{rowIdx + 1}</TableCell>
                        <TableCell>{row.aduana}</TableCell>
                        <TableCell>{row.manifiesto}</TableCell>
                        <TableCell>
                          {!row.editar && row.nave}
                          {row.editar && (
                            <TextField value={row.nave || ""} onChange={(evt) => {
                              const newData = [...data];
                              newData[rowIdx] = { ...newData[rowIdx], nave: evt.target.value.toUpperCase() };
                              setData(newData);
                            }} />
                          )}
                        </TableCell>
                        <TableCell>{String(row.fecha_arribo_efectivo || row.fecha_estimada_arribo_aduana || "").replace(".000Z", "").replace("T", " ")}</TableCell>
                        <TableCell>
                          {!row.editar && (
                            <Button variant="contained" onClick={() => {
                              const newData = [...data];
                              newData[rowIdx] = { ...newData[rowIdx], editar: true };
                              setData(newData);
                            }}>Editar Nave</Button>
                          )}
                          {row.editar && (
                            <Button variant="contained" onClick={() => {
                              setLoading(true);
                              putCalendarioAduana({ ...data[rowIdx] })
                                .catch(() => {})
                                .finally(() => {
                                  const newData = [...data];
                                  newData[rowIdx] = { ...newData[rowIdx], editar: false };
                                  setData(newData);
                                  setLoading(false);
                                });
                            }}>Guardar Nave</Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </Grid>
      )}

      {loading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <LoadingScreen />
          <p style={{ marginLeft: "60px" }}>Cargando...</p>
        </Box>
      )}
    </Page>
  );
};

export default Aduanas;
