'use client';

import { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Breadcrumbs,
  Container,
  Link,
  Button,
  Grid,
  TextField,
  Typography,
  Box,
  Paper,
  Modal,
  Backdrop,
  Fade,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import Page from '@/components/Page';
import PageviewIcon from '@mui/icons-material/Pageview';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import clienteAxios, { storageDocumentUrl } from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import { shadowContainer } from '@/components/containerStyle';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

import TableRowDocumentos from '@/views/MiGestionDocumentos/rowDocumetos';
import TableRowHistoriaDocumentos from '@/views/MiGestionDocumentos/rowHistorialDocumentos';
import EnviarArchivos from '@/views/MiGestionDocumentos/modal_correo_selecionable';

const documentosBaseTitulos = [
  'Portada despacho SIGAD',
  'Mandato de import.',
  'Factura comercial',
  'Certificado de seguro',
  'Lista de empaque',
  'Certificado de origen',
];

const documentosBLTitulos = [
  'BL Copia',
  'BL Original',
  'BL Corregido',
  'BL Endoso',
  'BL Canjeado',
];

const CarpetaDigital = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const rawNumeroDespacho = params?.numeroDespacho ?? params?.numero_despacho;
  const numeroDespachoURL = Array.isArray(rawNumeroDespacho)
    ? rawNumeroDespacho[0]
    : rawNumeroDespacho;

  const numeroDespachoLocalStorage =
    typeof window !== 'undefined' ? localStorage.getItem('numeroDespacho') : '';

  const numeroInicial =
    searchParams.get('numeroDespacho') ||
    (numeroDespachoURL && numeroDespachoURL !== 'gestion' ? numeroDespachoURL : '') ||
    numeroDespachoLocalStorage ||
    '';

  const usuarioLogeado = getUsuarioLogeado() || {};
  const nombreUsuarioLogeado = `${usuarioLogeado.nombres || ''} ${usuarioLogeado.apellidos || ''}`.trim();

  const [numeroDespacho, setNumeroDespacho] = useState(numeroInicial);
  const [tabSeleccionada, setTabSeleccionada] = useState(0);
  const [despacho, setDespacho] = useState(undefined);
  const [cargando, setCargando] = useState(false);
  const [errorDespacho, setErrorDespacho] = useState(false);
  const [errorNroDespachoLargo, setErrorNroDespachoLargo] = useState(false);
  const [documentoSeleccionado, setDocumentoSeleccionado] = useState(null);
  const [enviarArchivos, setEnviarArchivos] = useState(false);

  const [listaDocumentosBase, setListaDocumentosBase] = useState([]);
  const [listaDocumentosBL, setListaDocumentosBL] = useState([]);
  const [listaDocumentosAdicionales, setListaDocumentosAdicionales] = useState([]);
  const [listaHistorialDocumentos, setListaHistorialDocumentos] = useState([]);

  const [contenidoHtml, setContenidoHtml] = useState('');
  const [cargandoHtml, setCargandoHtml] = useState(false);

  useEffect(() => {
    const url = documentoSeleccionado?.url;
    if (url && url.toLowerCase().includes('.html')) {
      setCargandoHtml(true);
      fetch(url)
        .then((res) => res.text())
        .then((html) => {
          setContenidoHtml(html);
          setCargandoHtml(false);
        })
        .catch((err) => {
          console.error('Error al cargar HTML:', err);
          setCargandoHtml(false);
        });
    } else {
      setContenidoHtml('');
    }
  }, [documentoSeleccionado]);

  const [state, setState] = useState({
    numero_despacho: numeroInicial ?? '',
    solicitado: nombreUsuarioLogeado,
    solicitante: '',
  });

  useEffect(() => {
    if (numeroInicial) {
      setNumeroDespacho(numeroInicial);
      handleBuscar(numeroInicial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numeroInicial]);

  async function handleBuscar(numeroBuscar) {
    setCargando(true);
    setErrorDespacho(false);

    const numero = typeof numeroBuscar === 'string' ? numeroBuscar : state.numero_despacho;
    if (!numero || numero.length < 6) {
      setErrorDespacho(true);
      setDespacho(undefined);
      setDocumentoSeleccionado(null);
      setCargando(false);
      return;
    }

    const id_usuario = getUsuarioLogeado()?._id;

    try {
      if (numero) {
        await clienteAxios.post('/despachos/search_detail', { numero_despacho: numero });
      }
      const res = await clienteAxiosCloud.post(
        '/GestionDocumentos/despachos/search_by/historial',
        { numero_despacho: numero, id_usuario, limit: 1, skip: 0, sort_eta: -1 }
      );

      if (res.status === 200 && res.data?.data?.length > 0) {
        const data = res.data.data[0];
        if (typeof window !== 'undefined') {
          localStorage.setItem('numeroDespacho', numero);
        }

        setErrorDespacho(false);
        setDespacho(data);
        setDocumentoSeleccionado(null);

        const documentosBase = data.documentos?.filter((doc) => documentosBaseTitulos.includes(doc.titulo) && doc.enabled === true) || [];
        const documentosAdicionales = data.documentos?.filter((doc) => !documentosBaseTitulos.includes(doc.titulo) && doc.enabled === true) || [];
        const documentosBaseHistorial = data.documentos || [];
        const documentosBL = data.documentos_bl?.filter((doc) => documentosBLTitulos.includes(doc.titulo) && doc.enabled === true) || [];

        const agruparPorTitulo = (documentos, titulos) =>
          titulos.map((titulo) => ({
            titulo,
            documentos: documentos.filter((doc) => doc.titulo === titulo),
          }));
        const titulosAdicionales = [...new Set(documentosAdicionales.map((doc) => doc.titulo))];

        setListaDocumentosBase(agruparPorTitulo(documentosBase, documentosBaseTitulos));
        setListaDocumentosAdicionales(agruparPorTitulo(documentosAdicionales, titulosAdicionales));
        setListaDocumentosBL(agruparPorTitulo(documentosBL, documentosBLTitulos));
        setListaHistorialDocumentos([
          ...(documentosBaseHistorial ?? []),
          ...(documentosBL ?? []),
        ]);
      } else {
        setErrorDespacho(true);
        setDespacho(undefined);
        setDocumentoSeleccionado(null);
        setListaDocumentosBase([]);
        setListaDocumentosBL([]);
        setListaDocumentosAdicionales([]);
        setListaHistorialDocumentos([]);
      }
    } catch (error) {
      console.error('Error al buscar despacho:', error);
      setErrorDespacho(true);
      setDespacho(undefined);
      setDocumentoSeleccionado(null);
      setListaDocumentosBase([]);
      setListaDocumentosBL([]);
      setListaDocumentosAdicionales([]);
      setListaHistorialDocumentos([]);
    }

    setCargando(false);
  }

  function handleChange(variable, valor) {
    if (variable === 'numero_despacho' && valor.length < 6) {
      setErrorNroDespachoLargo(true);
    } else {
      setErrorNroDespachoLargo(false);
    }
    setState({ ...state, [variable]: valor });

    if (variable === 'numero_despacho') {
      setNumeroDespacho(valor);
    }
  }

  function handleEnter(event) {
    if (event.key.toLowerCase() === 'enter') {
      handleBuscar();
    }
  }

  function handleFinalizarYMostrarModal() {
    if (despacho) {
      setEnviarArchivos(true);
    }
  }

  function onSeleccionarDocumento(doc) {
    setDocumentoSeleccionado(doc);
  }

  const handleEliminarDocumento = async (doc) => {
    const confirmar = window.confirm(`¿Estás seguro que deseas eliminar el documento "${doc.nombre}"?`);
    if (!confirmar) return;

    try {
      const response = await clienteAxiosCloud.post(
        '/GestionDocumentos/desHabilitar',
        { _id: doc._id, usuario_delete: nombreUsuarioLogeado }
      );
      if (response.status !== 200) throw new Error('Error al eliminar el documento');

      if (doc.base === true) {
        setListaDocumentosBase((prev) =>
          prev.map((grupo) => ({
            ...grupo,
            documentos: grupo.documentos.filter((d) => d._id !== doc._id),
          }))
        );
      } else {
        setListaDocumentosBL((prev) =>
          prev.map((grupo) => ({
            ...grupo,
            documentos: grupo.documentos.filter((d) => d._id !== doc._id),
          }))
        );
      }

      if (documentoSeleccionado?._id === doc._id) {
        setDocumentoSeleccionado(null);
      }
      await handleBuscar();
    } catch (error) {
      console.error('Error al eliminar documento:', error);
      alert('No se pudo eliminar el documento.');
    }
  };

  const handleHabilitarDocumento = async (doc) => {
    const confirmar = window.confirm(`¿Estás seguro que deseas eliminar el documento "${doc.nombre}"?`);
    if (!confirmar) return;

    try {
      const response = await clienteAxiosCloud.post(
        '/GestionDocumentos/Habilitar',
        { _id: doc._id }
      );
      if (response.status !== 200) throw new Error('Error al Habilitar el documento');

      if (doc.base === true) {
        setListaDocumentosBase((prev) =>
          prev.map((grupo) => ({
            ...grupo,
            documentos: grupo.documentos.filter((d) => d._id !== doc._id),
          }))
        );
      } else {
        setListaDocumentosBL((prev) =>
          prev.map((grupo) => ({
            ...grupo,
            documentos: grupo.documentos.filter((d) => d._id !== doc._id),
          }))
        );
      }

      if (documentoSeleccionado?._id === doc._id) {
        setDocumentoSeleccionado(null);
      }
      await handleBuscar();
    } catch (error) {
      console.error('Error al eliminar documento:', error);
      alert('No se pudo eliminar el documento.');
    }
  };

  const obtenerUrlLimpia = (urlOriginal) => {
    if (!urlOriginal) return '';
    try {
      const pathConEncoding = urlOriginal.split('/o/').pop().split('?').shift();
      const pathLimpio = decodeURIComponent(pathConEncoding).replace(/^\/+/, '');
      return storageDocumentUrl(pathLimpio);
    } catch (error) {
      return urlOriginal;
    }
  };

  return (
    <Page title="Carpeta Digital | Workflow Moya">
      <Container maxWidth="xl">
        <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Link component={NextLink} underline="hover" color="inherit" href="/gestion-documentos/gestion">
            Carpeta Digital
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary"> Despacho {state.numero_despacho}</Typography>
        </Breadcrumbs>
      </Container>
      <Box sx={{ px: 1 }}>
        <Grid container spacing={2} sx={shadowContainer} alignItems="center">
          <Grid item xs={12}>
            <Typography variant="h6">Carpeta Digital</Typography>
          </Grid>
          <Grid item>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                label="Despacho"
                size="small"
                color={errorDespacho || errorNroDespachoLargo ? 'error' : 'primary'}
                focused={errorDespacho || errorNroDespachoLargo}
                value={state.numero_despacho}
                onChange={(e) => handleChange('numero_despacho', e.target.value)}
                onKeyDown={handleEnter}
                sx={{ width: 180 }}
              />
              <Button variant="contained" disabled={state.numero_despacho === ''} onClick={handleBuscar}>
                Buscar
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {(!despacho || cargando) && (
        <Box sx={{ px: 1 }}>
          <Grid container sx={shadowContainer} height="60vh" justifyContent="center" alignItems="center">
            <Grid item xs={12} textAlign="center">
              <PageviewIcon color="primary" fontSize="large" />
              {errorDespacho && !cargando ? (
                <Typography color="error">Despacho no encontrado</Typography>
              ) : cargando ? (
                <Typography>Buscando despacho...</Typography>
              ) : (
                <Typography>Busca un despacho para ver la información</Typography>
              )}
            </Grid>
          </Grid>
        </Box>
      )}

      {despacho && !cargando && (
        <>
          <Paper sx={{ p: 2, my: 2, width: '100%', bgcolor: 'background.paper' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Cliente</strong></TableCell>
                  <TableCell><strong>BL</strong></TableCell>
                  <TableCell><strong>Manifiesto</strong></TableCell>
                  <TableCell><strong>E.T.A.</strong></TableCell>
                  <TableCell><strong>Ejecutivo</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>{despacho?.nombreCliente || '-'}</TableCell>
                  <TableCell>{despacho?.bill_of_lading || '-'}</TableCell>
                  <TableCell>{despacho?.manifiesto || '-'}</TableCell>
                  <TableCell>{despacho?.fecha_eta_final || '-'}</TableCell>
                  <TableCell>{despacho?.ejecutivoNombre || '-'}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Paper>

          <Grid container spacing={2} sx={{ px: 1, mt: 1, pb: '100px' }}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Tabs value={tabSeleccionada} onChange={(_, val) => setTabSeleccionada(val)} centered>
                  <Tab label="Documentos Base" />
                  <Tab label="Documentos Adicionales" />
                  <Tab label="Documentos BL" />
                  <Tab label="Historial de documentos" />
                </Tabs>

                <Box sx={{ mt: 2 }}>
                  {tabSeleccionada === 0 &&
                    listaDocumentosBase.map(({ titulo, documentos }) => (
                      <Accordion key={titulo} disabled={documentos.length === 0}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography sx={{ fontWeight: documentos.length ? 'bold' : 'normal' }}>
                            {titulo} ({documentos.length})
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <List dense>
                            {documentos.map((doc, index) => (
                              <ListItem key={doc._id || doc.url || index} sx={{ display: 'block' }}>
                                <TableRowDocumentos
                                  despacho={despacho}
                                  documentos={[doc]}
                                  onSeleccionarDocumento={setDocumentoSeleccionado}
                                  documentoSeleccionado={documentoSeleccionado}
                                  onEliminarDocumento={handleEliminarDocumento}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </AccordionDetails>
                      </Accordion>
                    ))}

                  {tabSeleccionada === 1 &&
                    listaDocumentosAdicionales.map(({ titulo, documentos }) => (
                      <Accordion key={titulo} disabled={documentos.length === 0}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography sx={{ fontWeight: documentos.length ? 'bold' : 'normal' }}>
                            {titulo} ({documentos.length})
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <List dense>
                            {documentos.map((doc, index) => (
                              <ListItem key={doc._id || doc.url || index} sx={{ display: 'block' }}>
                                <TableRowDocumentos
                                  despacho={despacho}
                                  documentos={[doc]}
                                  onSeleccionarDocumento={setDocumentoSeleccionado}
                                  documentoSeleccionado={documentoSeleccionado}
                                  onEliminarDocumento={handleEliminarDocumento}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </AccordionDetails>
                      </Accordion>
                    ))}

                  {tabSeleccionada === 2 &&
                    listaDocumentosBL.map(({ titulo, documentos }) => (
                      <Accordion key={titulo} disabled={documentos.length === 0}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography sx={{ fontWeight: documentos.length ? 'bold' : 'normal' }}>
                            {titulo} ({documentos.length})
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <List dense>
                            {documentos.map((doc, index) => (
                              <ListItem key={doc._id || doc.url || index} sx={{ display: 'block' }}>
                                <TableRowDocumentos
                                  despacho={despacho}
                                  documentos={[doc]}
                                  onSeleccionarDocumento={setDocumentoSeleccionado}
                                  documentoSeleccionado={documentoSeleccionado}
                                  onEliminarDocumento={handleEliminarDocumento}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </AccordionDetails>
                      </Accordion>
                    ))}

                  {tabSeleccionada === 3 && (
                    <Box sx={{ overflowX: 'auto', width: '100%' }}>
                      <Box sx={{ minWidth: '700px' }}>
                        <TableRowHistoriaDocumentos
                          documentos={listaHistorialDocumentos}
                          documentoSeleccionado={documentoSeleccionado}
                          onSeleccionarDocumento={setDocumentoSeleccionado}
                          onEliminarDocumento={handleEliminarDocumento}
                          onHabilitarDocumento={handleHabilitarDocumento}
                        />
                      </Box>
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  <VisibilityIcon fontSize="small" /> Previsualización
                </Typography>

                <Button
                  onClick={() => {
                    if (!documentoSeleccionado?.url) return;

                    const url = documentoSeleccionado.url;
                    const urlCodificada = encodeURIComponent(url);

                    const urlSinQuery = url.split('?').shift();
                    const extension = urlSinQuery.split('.').pop().toLowerCase();

                    if (['pdf', 'jpg', 'jpeg', 'png'].includes(extension)) {
                      window.open(
                        `https://docs.google.com/gview?url=${urlCodificada}&embedded=true`,
                        '_blank'
                      );
                    } else {
                      window.open(url, '_blank');
                    }
                  }}
                  disabled={!documentoSeleccionado?.url}
                  sx={{ mb: 1 }}
                >
                  Abrir / Descargar
                </Button>

                {documentoSeleccionado?.url ? (
                  documentoSeleccionado.url.toLowerCase().includes('.html') ? (
                    <iframe
                      srcDoc={
                        cargandoHtml
                          ? "<p style=\"font-family: sans-serif; padding: 10px;\">Cargando previsualización...</p>"
                          : contenidoHtml
                      }
                      width="100%"
                      height="500px"
                      style={{ border: '1px solid #ccc', borderRadius: '8px' }}
                      title="Previsualización documento HTML"
                    />
                  ) : (
                    <iframe
                      src={obtenerUrlLimpia(documentoSeleccionado.url)}
                      width="100%"
                      height="500px"
                      style={{ border: '1px solid #ccc', borderRadius: '8px' }}
                      title="Previsualización documento"
                    />
                  )
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Selecciona un documento para previsualizarlo aquí.
                  </Typography>
                )}
              </Paper>
            </Grid>
            <Box
              sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                backgroundColor: 'white',
                borderTop: '1px solid #ccc',
                p: 2,
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 2,
                zIndex: 1300
              }}
            >
              <Button
                variant="outlined"
                color="success"
                onClick={() => router.push('/gestion-documentos/N_N')}
              >
                Carga Masiva
              </Button>
              <Button
                variant="outlined"
                color="success"
                onClick={() => router.push(`/gestion-documentos/1_N?numeroDespacho=${encodeURIComponent(numeroDespacho)}`)}
              >
                Carga simple
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleFinalizarYMostrarModal}
                disabled={!numeroDespacho}
              >
                Enviar Mail
              </Button>
              <Modal
                open={enviarArchivos}
                onClose={() => setEnviarArchivos(false)}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{ backdrop: { timeout: 500 } }}
              >
                <Fade in={enviarArchivos}>
                  <Box sx={{ p: 2, backgroundColor: 'white', m: 'auto', mt: '10%', width: '60%', borderRadius: 2 }}>
                    <EnviarArchivos
                      documentos={listaDocumentosBase}
                      documentosExtra={listaDocumentosAdicionales}
                      documentosbl={listaDocumentosBL}
                      numero_despacho={despacho?.numero_despacho}
                      setEnviarArchivos={setEnviarArchivos}
                    />
                  </Box>
                </Fade>
              </Modal>
            </Box>
          </Grid>
        </>
      )}
    </Page>
  );
};

export default CarpetaDigital;
