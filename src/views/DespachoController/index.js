"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Container, Grid, Typography, LinearProgress, Table, TableBody, TableContainer, Button } from "@mui/material";
import Page from "@/components/Page";
import { shadowContainer } from "@/components/containerStyle";
import clienteAxiosCloud from "@/config/axiosCloud";
import { getDocumentosDetail } from "@/api";
import { TableHeader } from "@/components/ResumenDespachoV3/TableHeader";
import { RowDespachos } from "@/components/ResumenDespachoV3/RowDespachos";
import CarpetaDigitalModal from "@/components/gestionOperaciones/CarpetaDigitalModal";
import useSelection from "@/hooks/useSelection";
import useSort from "@/hooks/useSort";

export const container_shadow = { backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 0 8px rgba(0,0,0,0.08)', p: 2, mb: 2 };

export default function DespachoControllerView() {
  const { numero_despacho } = useParams();
  const [despacho, setDespacho] = useState(null);
  const [loading, setLoading] = useState(true);
  const [arrayDocumentos, setArrayDocumentos] = useState([]);
  const [modalCarpetaCerrado, setModalCarpetaCerrado] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const response = await clienteAxiosCloud.post('/despachos/controller/search_by', { numero_despacho });
        const item = response?.data?.data?.[0] || response?.data?.[0] || null;
        if (mounted) setDespacho(item);
      } catch (e) {
        if (mounted) setDespacho(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (numero_despacho) load();
    return () => { mounted = false; };
  }, [numero_despacho]);

  useEffect(() => {
    if (despacho?.documentos) setArrayDocumentos(despacho.documentos);
  }, [despacho]);

  useEffect(() => {
    async function refreshDocs() {
      if (!modalCarpetaCerrado || !despacho?.numero_despacho) return;
      setModalCarpetaCerrado(false);
      const res = await getDocumentosDetail(despacho.numero_despacho);
      if (res) setArrayDocumentos(res);
    }
    refreshDocs();
  }, [modalCarpetaCerrado, despacho]);

  const list = despacho ? [despacho] : [];
  const { handleSelectAllClick, handleClickSelected, isSelected } = useSelection({ data: list });
  const { ordenarPor, orden, setSorted } = useSort(() => {});

  return (
    <Page title="Despacho Controller">
      <Container maxWidth="xl">
        <Grid container sx={{ ...shadowContainer, p: 2, mb: 2 }} alignItems="center">
          <Grid item xs={6}>
            <Button href="/mi-gestion-controller" variant="text">Volver a los despachos</Button>
          </Grid>
          <Grid item xs={6} sx={{ display:'flex', justifyContent:'flex-end', gap:1 }}>
            {despacho && (
              <CarpetaDigitalModal
                despacho={despacho}
                soloIcono={false}
                setModalCarpetaCerrado={setModalCarpetaCerrado}
                arrayDocumentos={arrayDocumentos}
              />
            )}
            {despacho && <Button variant="outlined" href={`/modificar-despacho/${despacho.numero_despacho}`}>Modificar</Button>}
          </Grid>
        </Grid>

        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12}>
            {loading && <LinearProgress />}
            {!loading && !despacho && <Typography sx={{ p: 2 }}>No se encontró el despacho.</Typography>}
            {!loading && despacho && (
              <TableContainer>
                <Table size="small">
                  <TableHeader
                    ordenarPor={ordenarPor}
                    orden={orden}
                    setSorted={setSorted}
                    numSelected={0}
                    rowCount={1}
                    onSelectAllClick={handleSelectAllClick}
                  />
                  <TableBody>
                    <RowDespachos despacho={despacho} isSelected={isSelected} onClickSelected={handleClickSelected} />
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
}
