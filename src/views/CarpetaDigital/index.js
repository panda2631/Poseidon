'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

import { Box, Button, Checkbox, FormControlLabel, Grid, Table, TextField, Typography } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import PageviewIcon from '@mui/icons-material/Pageview';

import { shadowContainer } from '@/components/containerStyle';
import { getDespachoByNumero } from '@/api';
import { carpetaDigitalDocumentos, carpetaDigitalSolicitudes } from '@/utils/headers';
import Page from '@/components/Page';
import TableHeader from '@/components/HeaderTable';
import Historial from '@/components/CarpetaDigital/Historial';
import NuevaSolicitud from '@/components/CarpetaDigital/NuevaSolicitud';
import TableRowSolicitud from '@/components/CarpetaDigital/TableRowSolicitud';
import TableRowDocumentos from '@/components/CarpetaDigital/TableRowDocumentos';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import tenant from '@/tenants';

const CarpetaDigital = () => {
  const params = useParams();
  const rawNumeroDespacho = params?.numero_despacho;
  const numeroDespachoParams = Array.isArray(rawNumeroDespacho)
    ? rawNumeroDespacho[0]
    : rawNumeroDespacho;
  const { nombres = '', apellidos = '' } = getUsuarioLogeado() || {};
  const nombreUsuarioLogeado = `${nombres} ${apellidos}`.trim();

  const [opciones, setOpciones] = useState({
    solicitudesRecibidas: true,
    solicitudesEnviadas: false,
    historial: false
  });
  const [despacho, setDespacho] = useState(undefined);
  const [cargando, setCargando] = useState(false);
  const [errorDespacho, setErrorDespacho] = useState(false);
  const [errorNroDespachoLargo, setErrorNroDespachoLargo] = useState(false);
  const [actualizarSolicitudes, setActualizarSolicitudes] = useState(false);
  const [actualizarDocumentos, setActualizarDocumentos] = useState(false);
  const [abrirHistorial, setAbrirHistorial] = useState(false);

  const [state, setState] = useState({
    numero_despacho: numeroDespachoParams ?? '',
    solicitado: nombreUsuarioLogeado,
    solicitante: ''
  });

  const buscarDespacho = useCallback(async (numeroDespacho) => {
    if (!numeroDespacho) return;

    setCargando(true);
    const paramsBusqueda = {
      numero_despacho: numeroDespacho,
      skip: 0,
      sort_eta: -1,
      limit: 50
    };

    try {
      const res = await getDespachoByNumero(paramsBusqueda);
      const despachos = res?.despachos;
      let data;

      if (Array.isArray(despachos?.data)) {
        data = despachos.data[0];
      } else if (Array.isArray(despachos)) {
        data = despachos[0];
      } else if (Array.isArray(res?.data)) {
        data = res.data[0];
      }

      setErrorDespacho(!data);
      setDespacho(data);
    } catch (error) {
      setErrorDespacho(true);
      setDespacho(undefined);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!numeroDespachoParams) return;

    setState((prev) => ({
      ...prev,
      numero_despacho: numeroDespachoParams
    }));
    buscarDespacho(numeroDespachoParams);
  }, [numeroDespachoParams, buscarDespacho]);

  useEffect(() => {
    if (actualizarSolicitudes) setActualizarSolicitudes(false);
  }, [actualizarSolicitudes]);

  useEffect(() => {
    if (abrirHistorial) setAbrirHistorial(false);
  }, [abrirHistorial]);

  function changeSolicitudes(opcion) {
    if (opcion === 'recibidas') {
      setOpciones({
        solicitudesRecibidas: true,
        solicitudesEnviadas: false,
        historial: false
      });
      setState((prev) => ({
        ...prev,
        solicitado: nombreUsuarioLogeado,
        solicitante: ''
      }));
    } else if (opcion === 'enviadas') {
      setOpciones({
        solicitudesRecibidas: false,
        solicitudesEnviadas: true,
        historial: false
      });
      setState((prev) => ({
        ...prev,
        solicitado: '',
        solicitante: nombreUsuarioLogeado
      }));
    } else if (opcion === 'historial') {
      setOpciones({
        solicitudesRecibidas: false,
        solicitudesEnviadas: false,
        historial: true
      });
      setState((prev) => ({
        ...prev,
        solicitado: '',
        solicitante: ''
      }));
    }
  }

  function handleChange(variable, valor) {
    setErrorNroDespachoLargo(variable === 'numero_despacho' && valor.length < 6);
    setState((prev) => ({ ...prev, [variable]: valor }));
  }

  function handleEnter(event) {
    if (event.key.toLowerCase() === 'enter') {
      buscarDespacho(state.numero_despacho);
    }
  }

  return (
    <Page title={`Carpeta Digital | ${tenant.texts.appName}`}>
      <Box sx={{ px: 1 }}>
        <Grid container sx={shadowContainer}>
          <Grid item xs={12} sx={{ mb: 2 }}>
            <Typography variant="h6">Carpeta Digital</Typography>
          </Grid>
          <Grid item sx={{ mr: 1 }}>
            <TextField
              label="Despacho"
              size="small"
              color={errorDespacho || errorNroDespachoLargo ? 'error' : 'primary'}
              focused={Boolean(errorDespacho || errorNroDespachoLargo)}
              value={state.numero_despacho}
              onChange={(e) => handleChange('numero_despacho', e.target.value)}
              onKeyDown={handleEnter}
            />
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              onClick={() => buscarDespacho(state.numero_despacho)}
              disabled={state.numero_despacho === ''}
            >
              Buscar
            </Button>
          </Grid>
        </Grid>
      </Box>

      {(!despacho || cargando) && (
        <Box sx={{ px: 1 }}>
          <Grid
            container
            sx={shadowContainer}
            height="60vh"
            direction="row"
            justifyContent="center"
            alignItems="center"
          >
            <Grid item xs={12} textAlign="center">
              <PageviewIcon color="primary" fontSize="large" />
              {errorDespacho && !cargando && (
                <Typography color="error">Despacho no encontrado</Typography>
              )}
              {!errorDespacho && cargando ? (
                <Typography>Buscando despacho...</Typography>
              ) : (
                <Typography>Busca un despacho para ver la información</Typography>
              )}
            </Grid>
          </Grid>
        </Box>
      )}

      {despacho && !cargando && (
        <Box sx={{ px: 1 }}>
          <Grid container sx={shadowContainer}>
            <Grid item xs={3}>
              <Typography>Solicitudes despacho {state.numero_despacho}</Typography>
            </Grid>
            <Grid item xs={2} textAlign="right">
              <FormControlLabel
                label="Solicitudes recibidas"
                control={<Checkbox />}
                checked={opciones.solicitudesRecibidas}
                onChange={() => changeSolicitudes('recibidas')}
              />
            </Grid>
            <Grid item xs={2}>
              <FormControlLabel
                label="Solicitudes enviadas"
                control={<Checkbox />}
                checked={opciones.solicitudesEnviadas}
                onChange={() => changeSolicitudes('enviadas')}
              />
            </Grid>
            <Grid item xs={5} textAlign="right">
              <Historial abrir={abrirHistorial} />
              <Button onClick={() => setAbrirHistorial(true)}>
                <HistoryIcon /> Ver Historial
              </Button>
              <NuevaSolicitud
                numeroDespacho={despacho?.numero_despacho}
                actualizarSolicitudes={() => setActualizarSolicitudes(true)}
              />
            </Grid>
            <Grid item xs={12}>
              <Table>
                <TableHeader headers={carpetaDigitalSolicitudes} />
                <TableRowSolicitud
                  state={state}
                  actualizarSolicitudes={actualizarSolicitudes}
                  actualizarDocumentos={() => setActualizarDocumentos(true)}
                />
              </Table>
            </Grid>
          </Grid>

          <Grid container sx={shadowContainer}>
            <Grid item xs={3}>
              <Typography>Documentos</Typography>
            </Grid>
            <Grid item xs={12} sx={{ mt: 1 }}>
              <Table>
                <TableHeader headers={carpetaDigitalDocumentos} />
                <TableRowDocumentos
                  despacho={despacho}
                  actualizarSolicitudes={actualizarSolicitudes}
                  actualizarDocumentos={actualizarDocumentos}
                />
              </Table>
            </Grid>
          </Grid>
        </Box>
      )}
    </Page>
  );
};

export default CarpetaDigital;
