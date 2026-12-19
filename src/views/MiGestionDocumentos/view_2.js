'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
    Breadcrumbs,
    Container,
    Link, Box, Typography, Button, Grid, IconButton, Paper,
    Checkbox, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TextField, CircularProgress, Alert, Snackbar, Tooltip, Modal,
    Backdrop,
    Fade,
} from '@mui/material';
import NextLink from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Page from '@/components/Page';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VerifiedIcon from '@mui/icons-material/Verified';
import clienteAxios from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import { timedSwal } from '@/helpers/swalHelpers';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import Swal from 'sweetalert2';
import EnviarArchivos from './modal_correo_selecionable';

const documentosBaseTitulos = [
    'Portada despacho SIGAD', 'Mandato de import.', 'Factura comercial',
    'Certificado de seguro', 'Lista de empaque', 'Certificado de origen'
];

const documentosBLTitulos = [
    'BL Copia',
    'BL Original',
    'BL Corregido',
    'BL Endoso',
    'BL Canjeado'
];

export default function CargaMasiva1N() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const numeroDespachoQuery = searchParams.get('numeroDespacho');

    const usuario = getUsuarioLogeado() || {};
    const nombreUsuarioLogeado = [usuario.nombres, usuario.apellidos].filter(Boolean).join(' ');

    const [archivos, setArchivos] = useState([]);
    const [subidaArchivos, setSubidaArchivos] = useState([]);
    const [opciones, setOpciones] = useState({});
    const [numeroDespacho, setNumeroDespacho] = useState('');
    const [docsByTitulo, setDocsByTitulo] = useState({});
    const [documentosAdicionales, setDocumentosAdicionales] = useState([]);
    const [documentosBL, setDocumentosBL] = useState([]);
    const bottomRef = useRef(null);

    const [alertas, setAlertas] = useState([]);
    const [despachoExtra, setDespachoExtra] = useState('');
    const [numerosDespachoExtra, setNumerosDespachoExtra] = useState([]);
    const [infoDespachosExtra, setInfoDespachosExtra] = useState({});
    const [clientePrincipal, setClientePrincipal] = useState('');

    //modal correo
    const [enviarArchivos, setEnviarArchivos] = useState(false);
    const [listaDocumentosBase, setListaDocumentosBase] = useState([]);
    const [listaDocumentosBL, setListaDocumentosBL] = useState([]);
    const [listaDocumentosAdicionales, setListaDocumentosAdicionales] = useState([]);

    const numeroInicial =
        numeroDespachoQuery ||
        (typeof window !== 'undefined' ? localStorage.getItem("numeroDespacho") : null) ||
        '';

    const handleAgregarDespachoExtra = async () => {
        const nuevo = despachoExtra.trim();

        // Validar si ya fue ingresado como principal o adicional
        if (!nuevo) return;

        if (nuevo === numeroDespacho) {
            agregarAlerta(`El número ${nuevo} ya corresponde al despacho principal.`, "warning");
            return;
        }

        if (numerosDespachoExtra.includes(nuevo)) {
            agregarAlerta(`El número ${nuevo} ya corresponde a un despacho extra.`, "warning");
            return;
        }

        try {
            const user = getUsuarioLogeado() || {};
            const id_usuario = user?._id;
            if (nuevo) {
                await clienteAxios.post('/despachos/search_detail', { numero_despacho: nuevo });
            }
            const response = await clienteAxiosCloud.post(
                '/GestionDocumentos/despachos/search_by',
                {
                    numero_despacho: nuevo,
                    id_usuario,
                    limit: 1,
                    skip: 0,
                    sort_eta: -1,
                }
            );

            if (response.status === 200 && response.data?.data?.length > 0) {
                const despacho = response.data.data[0];
                const nombreCliente = despacho.nombreCliente || 'Sin cliente';

                setNumerosDespachoExtra(prev => [...prev, nuevo]);

                setInfoDespachosExtra(prev => ({
                    ...prev,
                    [nuevo]: { cliente: nombreCliente },
                }));
            } else {
                agregarAlerta(`No se encontró el despacho número ${nuevo}.`, "warning");
            }
        } catch (error) {
            console.error('Error al buscar despacho extra:', error);
            agregarAlerta('Hubo un error al buscar el despacho. Intenta nuevamente.', 'error');
        }

        setDespachoExtra('');
    };

    const handleEnterDespachoExtra = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAgregarDespachoExtra();
        }
    };
    const handleEliminarDespachoExtra = (num) => {
        setNumerosDespachoExtra(prev => prev.filter(n => n !== num));
    };
    const handleInputDespachoExtra = (value) => {
        setDespachoExtra(value);
    };

    const agregarAlerta = (mensaje, tipo = "warning") => {
        const id = new Date().getTime(); // ID único
        setAlertas((prev) => [...prev, { id, mensaje, tipo }]);

        setTimeout(() => {
            setAlertas((prev) => prev.filter((a) => a.id !== id));
        }, 5000); // 5 segundos
    };

    const subirArchivo = async (file, index) => {
        const formData = new FormData();
        formData.append('file', file);
        const partes = file.name.split('.');
        const extension = partes.length > 1 ? partes.pop() : '';
        const fileName = partes.join('.');
        formData.append('fileName', fileName);
        formData.append('extension', extension);
        formData.append('nroDespacho', numeroDespacho);

        setSubidaArchivos(prev => {
            const nuevo = [...prev];
            nuevo[index] = 'subiendo';
            return nuevo;
        });

        try {
            const res = await clienteAxios.post(
                'file/upload', formData);
            const url = res.data?.url;

            setArchivos(prev => {
                const nuevo = [...prev];
                nuevo[index] = { ...prev[index], url, fileName };
                return nuevo;
            });

            setSubidaArchivos(prev => {
                const nuevo = [...prev];
                nuevo[index] = 'exito';
                return nuevo;
            });
        } catch (err) {
            console.error('Error al subir archivo', err);
            setSubidaArchivos(prev => {
                const nuevo = [...prev];
                nuevo[index] = 'error';
                return nuevo;
            });
        }
    };

    const handleAgregarArchivos = (nuevosArchivos) => {
        const startIndex = archivos.length;
        setArchivos(prevArchivos => {
            const actualizados = [...prevArchivos, ...nuevosArchivos];
            setSubidaArchivos(prevEstados => {
                const nuevosEstados = [...prevEstados];
                nuevosArchivos.forEach((_, i) => nuevosEstados[startIndex + i] = 'pendiente');
                return nuevosEstados;
            });
            nuevosArchivos.forEach((file, i) => subirArchivo(file, startIndex + i));
            return actualizados;
        });
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        handleAgregarArchivos(files);
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        handleAgregarArchivos(files);
    };

    const handleDeleteArchivo = (index) => {
        setArchivos(prev => prev.filter((_, i) => i !== index));
        setSubidaArchivos(prev => prev.filter((_, i) => i !== index));
    };

    const toggleOpcion = (tipo, modo) => {
        setOpciones(prev => {
            const current = prev[tipo] || { agregar: false, reemplazar: false };
            const nuevoValor = !current[modo];

            return {
                ...prev,
                [tipo]: {
                    agregar: modo === 'agregar' ? nuevoValor : false,
                    reemplazar: modo === 'reemplazar' ? nuevoValor : false
                }
            };
        });
    };

    const handleBuscar = useCallback(async (numero) => {
        try {
            const user = getUsuarioLogeado() || {};
            const id_usuario = user?._id;
            if (numero) {
                await clienteAxios.post('/despachos/search_detail', { numero_despacho: numero });
            }
            const response = await clienteAxiosCloud.post(
                '/GestionDocumentos/despachos/search_by',
                {
                    numero_despacho: numero,
                    id_usuario,
                    limit: 1,
                    skip: 0,
                    sort_eta: -1
                }
            );

            if (response.status === 200) {
                const despacho = response.data?.data?.[0];
                const docs = despacho?.documentos_all || [];

                const nombreCliente = despacho.nombreCliente || 'Sin cliente';
                setClientePrincipal(nombreCliente || '');

                // Agrupar documentos por título
                const agrupado = {};
                docs.forEach(doc => {
                    if (!agrupado[doc.titulo]) agrupado[doc.titulo] = [];
                    agrupado[doc.titulo].push(doc);
                });
                setDocsByTitulo(agrupado);

                const nuevasFilasBL = documentosBLTitulos.map(titulo => ({
                    id: Date.now() + Math.random(),
                    titulo,
                    agregar: false,
                    reemplazar: false,
                    editable: false
                }));
                setDocumentosBL(nuevasFilasBL);

                // Determinar documentos adicionales (no base)
                const adicionales = docs
                    .map(doc => doc.titulo)
                    .filter(titulo => !documentosBaseTitulos.includes(titulo) && !documentosBLTitulos.includes(titulo));

                const unicos = [...new Set(adicionales)];
                const nuevasFilas = unicos.map(titulo => ({
                    id: Date.now() + Math.random(),
                    titulo,
                    agregar: false,
                    reemplazar: false,
                    editable: false
                }));

                setDocumentosAdicionales(nuevasFilas);

                // Agrupamos documentos base y BL aquí para mantener el estado actualizado
                const documentosBase = despacho.documentos?.filter(
                    (doc) => doc.base === true && doc.enabled === true
                ) || [];

                const documentosBL = despacho.documentos_all?.filter(
                    (doc) => doc.bl === true && doc.enabled === true
                ) || [];
                const documentosAdicionales = despacho.documentos_all?.filter(
                    (doc) => doc.enabled === true && doc.base !== true && doc.bl !== true
                ) || [];

                const agruparPorTitulo = (documentos, titulos) =>
                    titulos.map((titulo) => ({
                        titulo,
                        documentos: documentos.filter((doc) => doc.titulo === titulo),
                    }));

                // ✅ títulos únicos
                const titulosAdicionales = [...new Set(documentosAdicionales.map((doc) => doc.titulo))];

                const info_agrupada_base = agruparPorTitulo(documentosBase, documentosBaseTitulos);
                const info_agrupada_adicional = agruparPorTitulo(documentosAdicionales, titulosAdicionales);
                const info_agrupada_bl = agruparPorTitulo(documentosBL, documentosBLTitulos);

                setListaDocumentosBase(info_agrupada_base);
                setListaDocumentosAdicionales(info_agrupada_adicional);
                setListaDocumentosBL(info_agrupada_bl);

                setArchivos([]);
            } else {
                setDocsByTitulo({});
                setDocumentosBL([]);
            }
        } catch (err) {
            console.error(err);
            setDocsByTitulo({});
            setDocumentosBL([]);
        }
    }, []);

    useEffect(() => {
        if (numeroInicial) {
            setNumeroDespacho(numeroInicial);
            handleBuscar(numeroInicial);
        }
    }, [numeroInicial, handleBuscar]);

    const handleFinalizar = async () => {
        try {
            // Filtrar índices de archivos que están en estado 'exito' (pendientes por confirmar)
            const indicesParaSubir = subidaArchivos
                .map((status, idx) => (status === 'exito' ? idx : -1))
                .filter(idx => idx !== -1);

            if (indicesParaSubir.length === 0) {
                await timedSwal(
                    'info',
                    'Nada nuevo para subir',
                    'No hay archivos pendientes de confirmar.'
                );
                return; // Salir porque no hay nada que subir
            }

            // Preparar títulos base, adicionales y BL
            const titulosBase = Object.entries(opciones)
                .filter(([_, val]) => val.agregar || val.reemplazar)
                .map(([titulo, val]) => ({
                    titulo,
                    modo: val.agregar ? 'agregar' : 'reemplazar',
                }));

            const titulosAdicionales = documentosAdicionales
                .filter(doc => doc.agregar || doc.reemplazar)
                .map(doc => ({
                    titulo: doc.titulo,
                    modo: doc.agregar ? 'agregar' : 'reemplazar',
                }));

            const titulosBL = documentosBL
                .filter(doc => doc.agregar || doc.reemplazar)
                .map(doc => ({
                    titulo: doc.titulo,
                    modo: doc.agregar ? 'agregar' : 'reemplazar',
                }));

            // Sólo archivos que están en 'exito' para subir
            const archivosParaSubir = indicesParaSubir.map(idx => archivos[idx]);

            // URLs y documentos ya subidos (puedes mantener todos o sólo los nuevos según lógica)
            const urls = archivosParaSubir.map(file => file.url).filter(Boolean);

            const documentos = archivosParaSubir
                .filter(file => file.url)
                .map(file => ({
                    url: file.url,
                    nombre: file.name || file.fileName || "sin_nombre",
                }));
            const numeros_despacho_subir = numerosDespachoExtra.map(e => e);
            numeros_despacho_subir.push(numeroDespacho);

            const payload = {
                numeros_despacho: numeros_despacho_subir,
                titulos: [...titulosBase, ...titulosAdicionales, ...titulosBL],
                urls,
                usuario: nombreUsuarioLogeado,
                documentos,
            };

            const { data } = await clienteAxiosCloud.post(
                '/GestionDocumentos/upload-despacho-documentos-nn',
                payload
            );

            if (!data?.documentos) {
                throw new Error('La respuesta no contiene documentos.');
            }

            // Actualizar estados: sólo los archivos que subimos cambian de 'exito' a 'confirmado'
            setSubidaArchivos(prev =>
                prev.map((status, idx) => {
                    if (status === 'exito' && archivos[idx]?.url) {
                        // Confirmar sólo si el índice está entre los que subimos
                        return indicesParaSubir.includes(idx) ? 'confirmado' : status;
                    }
                    return status;
                })
            );

            await timedSwal(
                'success',
                'Perfecto',
                'Documentos actualizados y enviados satisfactoriamente'
            );

            setOpciones(prev => {
                const nuevasOpciones = {};
                for (const key in prev) {
                    nuevasOpciones[key] = { agregar: false, reemplazar: false };
                }
                return nuevasOpciones;
            });

            setDocumentosAdicionales(prev => prev.map(doc => ({ ...doc, agregar: false, reemplazar: false })));
            setDocumentosBL(prev => prev.map(doc => ({ ...doc, agregar: false, reemplazar: false })));

            const user = getUsuarioLogeado() || {};
            const id_usuario = user?._id;
            if (numeroDespacho) {
                await clienteAxios.post('/despachos/search_detail', { numero_despacho: numeroDespacho });
            }

            const response = await clienteAxiosCloud.post(
                '/GestionDocumentos/despachos/search_by',
                {
                    numero_despacho: numeroDespacho,
                    id_usuario,
                    limit: 1,
                    skip: 0,
                    sort_eta: -1
                }
            );

            if (response.status === 200) {
                const despacho = response.data?.data?.[0];
                const docs = despacho?.documentos_all || [];

                const nombreCliente = despacho.nombreCliente || 'Sin cliente';
                setClientePrincipal(nombreCliente || '');

                // Agrupar documentos por título
                const agrupado = {};
                docs.forEach(doc => {
                    if (!agrupado[doc.titulo]) agrupado[doc.titulo] = [];
                    agrupado[doc.titulo].push(doc);
                });
                setDocsByTitulo(agrupado);

                const nuevasFilasBL = documentosBLTitulos.map(titulo => ({
                    id: Date.now() + Math.random(),
                    titulo,
                    agregar: false,
                    reemplazar: false,
                    editable: false
                }));
                setDocumentosBL(nuevasFilasBL);

                // Determinar documentos adicionales (no base)
                const adicionales = docs
                    .map(doc => doc.titulo)
                    .filter(titulo => !documentosBaseTitulos.includes(titulo) && !documentosBLTitulos.includes(titulo));

                const unicos = [...new Set(adicionales)];
                const nuevasFilas = unicos.map(titulo => ({
                    id: Date.now() + Math.random(),
                    titulo,
                    agregar: false,
                    reemplazar: false,
                    editable: false
                }));

                setDocumentosAdicionales(nuevasFilas);

                // Agrupamos documentos base y BL aquí para mantener el estado actualizado
                const documentosBase = despacho.documentos?.filter((doc) => documentosBaseTitulos.includes(doc.titulo) && doc.enabled === true) || [];
                const documentosAdicionales = despacho.documentos?.filter((doc) => !documentosBaseTitulos.includes(doc.titulo) && doc.enabled === true) || [];
                const documentosBL = despacho.documentos?.filter((doc) => documentosBLTitulos.includes(doc.titulo) && doc.enabled === true) || [];

                const agruparPorTitulo = (documentos, titulos) =>
                    titulos.map((titulo) => ({
                        titulo,
                        documentos: documentos.filter((doc) => doc.titulo === titulo),
                    }));
                const titulosAdicionales = [...new Set(documentosAdicionales.map((doc) => doc.titulo))];

                setListaDocumentosBase(agruparPorTitulo(documentosBase, documentosBaseTitulos));
                setListaDocumentosAdicionales(agruparPorTitulo(documentosAdicionales, titulosAdicionales));
                setListaDocumentosBL(agruparPorTitulo(documentosBL, documentosBLTitulos));
            } else {
                setDocsByTitulo({});
                setDocumentosBL([]);
            }

        } catch (error) {
            console.error('Error al finalizar la carga:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Hubo un problema al enviar los datos. Intenta nuevamente.',
                confirmButtonText: 'Aceptar',
            });
        }
    };

    function handleFinalizarYMostrarModal() {
        if (numeroDespacho) {
            setEnviarArchivos(true);
        }
    }
    const handleAgregarDocumentoAdicional = () => {
        const nuevo = {
            id: Date.now(),
            titulo: '',
            agregar: false,
            reemplazar: false,
            editable: true
        };

        setDocumentosAdicionales(prev => {
            const nuevos = [...prev, nuevo];
            setTimeout(() => {
                bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
            return nuevos;
        });
    };

    const handleTituloAdicionalChange = (index, value) => {
        const nuevos = [...documentosAdicionales];
        nuevos[index].titulo = value;
        setDocumentosAdicionales(nuevos);
    };

    const toggleOpcionAdicional = (index, modo) => {
        const nuevos = [...documentosAdicionales];
        nuevos[index] = {
            ...nuevos[index],
            agregar: modo === 'agregar' ? !nuevos[index].agregar : false,
            reemplazar: modo === 'reemplazar' ? !nuevos[index].reemplazar : false,
        };
        setDocumentosAdicionales(nuevos);
    };
    const toggleOpcionBL = (index, modo) => {
        const nuevos = [...documentosBL];
        nuevos[index] = {
            ...nuevos[index],
            agregar: modo === 'agregar' ? !nuevos[index].agregar : false,
            reemplazar: modo === 'reemplazar' ? !nuevos[index].reemplazar : false,
        };
        setDocumentosBL(nuevos);
    };

    const eliminarDocumentoAdicional = (index) => {
        setDocumentosAdicionales(prev => prev.filter((_, i) => i !== index));
    };
    const eliminarDocumentoBL = (index) => {
        setDocumentosBL(prev => prev.filter((_, i) => i !== index));
    };

    const toggleSeleccionarTodo = (campo, valor) => {
        const nuevasOpciones = { ...opciones };
        documentosBaseTitulos.forEach((tipo) => {
            nuevasOpciones[tipo] = {
                agregar: campo === 'agregar' ? valor : false,
                reemplazar: campo === 'reemplazar' ? valor : false,
            };
        });

        setOpciones(nuevasOpciones);
    };

    const irAGestionDocumentos = () => {
        const base = '/gestion-documentos/gestion';
        router.push(
            numeroDespacho
                ? `${base}?numeroDespacho=${encodeURIComponent(numeroDespacho)}`
                : base
        );
    };

    const irACargaMasiva = () => {
        const base = '/gestion-documentos/N_N';
        router.push(
            numeroDespacho
                ? `${base}?numeroDespacho=${encodeURIComponent(numeroDespacho)}`
                : base
        );
    };

    return (
        <Page title="Carpeta Digital | Workflow Moya">
            <Container maxWidth="xl">
                <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '14px' }}>
                    <Link component={NextLink} underline="hover" color="inherit" href="/">
                        Home
                    </Link>
                    <Link component={NextLink} underline="hover" color="inherit" href="/gestion-documentos/gestion">
                        Carpeta Digital
                    </Link>
                    <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'> Despacho {numeroDespacho}</Typography>
                </Breadcrumbs>
            </Container>
            <Box display="flex" flexDirection="column" height="100vh">
                <Box sx={{ flex: 1, overflow: 'auto', padding: 2, paddingBottom: '120px', pb: '100px' }}>
                    <Typography variant="h6" mb={2}>Carga masiva 1 : N</Typography>

                    <Paper elevation={3} sx={{ p: 2, mb: 3 }}>

                        <Box display="flex" alignItems="center" gap={3} sx={{ mb: 3 }}>
                            {/* Bloque Buscar */}
                            <Box display="flex" alignItems="center" gap={1}>
                                <TextField
                                    label="N° Despacho"
                                    size="small"
                                    value={numeroDespacho}
                                    onChange={(e) => setNumeroDespacho(e.target.value)}
                                    sx={{ width: 180 }}
                                />
                                <Button
                                    variant="contained"
                                    onClick={() => handleBuscar(numeroDespacho)}
                                    sx={{ height: 36, minWidth: 100, px: 2 }}
                                    size="medium"
                                >
                                    Buscar
                                </Button>
                            </Box>

                            {/* Bloque Despacho Extra */}
                            <Box display="flex" alignItems="center" gap={1}>
                                <TextField
                                    label="Despacho adicional"
                                    size="small"
                                    value={despachoExtra}
                                    onChange={(e) => handleInputDespachoExtra(e.target.value)}
                                    onKeyDown={handleEnterDespachoExtra}
                                    sx={{ width: 180 }}
                                />
                                <Button
                                    variant="contained"
                                    onClick={handleAgregarDespachoExtra}
                                    disabled={!despachoExtra.trim()}
                                    sx={{
                                        minWidth: 0,
                                        width: 36,
                                        height: 36,
                                        padding: 0,
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}
                                >
                                    {alertas.map((alerta) => (
                                        <Snackbar
                                            key={alerta.id}
                                            open
                                            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                        >
                                            <Alert severity={alerta.tipo} variant="filled">
                                                {alerta.mensaje}
                                            </Alert>
                                        </Snackbar>
                                    ))}
                                    <AddIcon />
                                </Button>

                                {/* Lista horizontal de números extra */}
                                <Box display='flex' gap={1} sx={{ ml: 2, flexWrap: 'wrap' }}>
                                    {numerosDespachoExtra.map((num) => {
                                        const clienteExtra = infoDespachosExtra[num]?.cliente;
                                        const clienteDistinto = clienteExtra && clienteExtra !== clientePrincipal;

                                        const contenido = (
                                            <Box
                                                key={num}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    bgcolor: clienteDistinto ? '#fff3cd' : 'grey.300',
                                                    borderRadius: 1,
                                                    px: 1,
                                                    py: 0.5,
                                                    cursor: 'default',
                                                    userSelect: 'none',
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Typography variant="body2">{num}</Typography>
                                                    <Typography variant="caption" color="textSecondary">
                                                        {clienteExtra || 'Buscando...'}
                                                    </Typography>
                                                </Box>

                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEliminarDespachoExtra(num)}
                                                    sx={{ p: 0, lineHeight: 1, ml: 1 }}
                                                    aria-label={`Eliminar despacho ${num}`}
                                                >
                                                    <CloseIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        );

                                        return clienteDistinto ? (
                                            <Tooltip key={num} title="Cliente distinto al despacho principal" arrow>
                                                {contenido}
                                            </Tooltip>
                                        ) : (
                                            contenido
                                        );
                                    })}
                                </Box>
                            </Box>

                        </Box>
                    </Paper>

                    <Paper
                        variant="outlined"
                        sx={{
                            border: '2px dashed #ccc',
                            padding: 4,
                            textAlign: 'center',
                            mb: 2,
                            backgroundColor: '#f9f9f9'
                        }}
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                    >
                        <CloudUploadIcon fontSize="large" />
                        <Typography mt={1}>Arrastra o haz clic para subir documentos</Typography>
                        <Button variant="contained" component="label" sx={{ mt: 2 }}>
                            Seleccionar archivos
                            <input hidden type="file" multiple onChange={handleFileSelect} />
                        </Button>
                    </Paper>

                    {archivos.length > 0 && (
                        <Box mb={3}>
                            <Typography variant="subtitle1" mb={1}>Archivos seleccionados</Typography>
                            <Grid container spacing={1}>
                                {archivos.map((archivo, index) => (
                                    <Grid
                                        item
                                        xs={12}
                                        key={index}
                                        md={6}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: 2,
                                            px: 2,
                                            py: 1,
                                            mb: 1
                                        }}
                                    >
                                        <Typography sx={{ flex: 1 }}>{archivo.name || archivo.fileName || "sin_nombre"}</Typography>
                                        {subidaArchivos[index] === 'subiendo' && (
                                            <CircularProgress size={20} sx={{ mr: 1 }} />
                                        )}
                                        {subidaArchivos[index] === 'exito' && (
                                            <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                                        )}
                                        {subidaArchivos[index] === 'confirmado' && (
                                            <>
                                                <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                                                <VerifiedIcon color="primary" sx={{ mr: 1 }} />
                                            </>
                                        )}

                                        <IconButton
                                            size="small"
                                            onClick={() => handleDeleteArchivo(index)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    )}

                    <Typography variant="subtitle1" mt={4} mb={1}>Modo por tipo de documento</Typography>
                    <TableContainer component={Paper}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell width="60%">Tipo de documento</TableCell>
                                    <TableCell align="center" width="15%">Agregar</TableCell>
                                    <TableCell align="center" width="15%">Reemplazar</TableCell>
                                    <TableCell width="10%"></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Todos</TableCell>
                                    <TableCell align="center">
                                        <Checkbox
                                            checked={documentosBaseTitulos.every((tipo) => opciones[tipo]?.agregar)}
                                            onChange={(e) => toggleSeleccionarTodo('agregar', e.target.checked)}
                                        />
                                        <Typography variant="body2" ml={1}></Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Checkbox
                                            checked={documentosBaseTitulos.every((tipo) => opciones[tipo]?.reemplazar)}
                                            onChange={(e) => toggleSeleccionarTodo('reemplazar', e.target.checked)}
                                        />
                                        <Typography variant="body2" ml={1}></Typography>
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {documentosBaseTitulos.map((tipo, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Typography>{tipo}</Typography>
                                                {docsByTitulo[tipo] && (
                                                    <Typography variant="caption" color="textSecondary" whiteSpace="nowrap">
                                                        - posee {docsByTitulo[tipo].length} documento(s)
                                                    </Typography>
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Checkbox
                                                checked={opciones[tipo]?.agregar || false}
                                                onChange={() => toggleOpcion(tipo, 'agregar')}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Checkbox
                                                checked={opciones[tipo]?.reemplazar || false}
                                                onChange={() => toggleOpcion(tipo, 'reemplazar')}
                                            />
                                        </TableCell>
                                        <TableCell />
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Box mt={2}>
                        <Button variant="contained" color="secondary" onClick={handleAgregarDocumentoAdicional}>
                            Documento adicional
                        </Button>
                    </Box>
                    {documentosAdicionales.length > 0 && (
                        <Box mt={4}>
                            <Typography variant="subtitle1" mb={1}>Documentos adicionales</Typography>
                            <TableContainer component={Paper}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell width="60%">Título</TableCell>
                                            <TableCell align="center" width="15%">Agregar</TableCell>
                                            <TableCell align="center" width="15%">Reemplazar</TableCell>
                                            <TableCell align="center" width="10%">Eliminar</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {documentosAdicionales.map((doc, index) => (
                                            <TableRow key={doc.id}>
                                                <TableCell>
                                                    <Box display="flex" alignItems="center" gap={1}>
                                                        {doc.editable ? (
                                                            <TextField
                                                                fullWidth
                                                                value={doc.titulo}
                                                                onChange={(e) => handleTituloAdicionalChange(index, e.target.value)}
                                                                placeholder={`Título ${index + 1}`}
                                                            />
                                                        ) : (
                                                            <Typography>{doc.titulo}</Typography>
                                                        )}
                                                        {docsByTitulo[doc.titulo] && (
                                                            <Typography variant="caption" color="textSecondary" whiteSpace="nowrap">
                                                                - posee {docsByTitulo[doc.titulo].length} documento(s)
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Checkbox
                                                        checked={doc.agregar}
                                                        onChange={() => toggleOpcionAdicional(index, 'agregar')}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Checkbox
                                                        checked={doc.reemplazar}
                                                        onChange={() => toggleOpcionAdicional(index, 'reemplazar')}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    {doc.editable && (
                                                        <IconButton onClick={() => eliminarDocumentoAdicional(index)}>
                                                            <DeleteIcon color="error" />
                                                        </IconButton>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}
                    {documentosBL.length > 0 && (
                        <Box mt={4}>
                            <Typography variant="subtitle1" mb={1}>Documentos BL</Typography>
                            <TableContainer component={Paper}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell width="60%">Tipos de documento BL</TableCell>
                                            <TableCell align="center" width="15%">Agregar</TableCell>
                                            <TableCell align="center" width="15%">Reemplazar</TableCell>
                                            <TableCell width="10%"></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {documentosBL.map((doc, index) => (
                                            <TableRow key={doc.id}>
                                                <TableCell>
                                                    <Box display="flex" alignItems="center" gap={1}>
                                                        <Typography>{doc.titulo}</Typography>
                                                        {docsByTitulo[doc.titulo] && (
                                                            <Typography variant="caption" color="textSecondary" whiteSpace="nowrap">
                                                                - posee {docsByTitulo[doc.titulo].length} documento(s)
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Checkbox
                                                        checked={doc.agregar}
                                                        onChange={() => toggleOpcionBL(index, 'agregar')}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Checkbox
                                                        checked={doc.reemplazar}
                                                        onChange={() => toggleOpcionBL(index, 'reemplazar')}
                                                    />
                                                </TableCell>
                                                <TableCell />
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    <div ref={bottomRef} />
                </Box>
                <Box
                    sx={{
                        position: 'fixed',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        backgroundColor: '#fff',
                        padding: 2,
                        boxShadow: '0 -2px 6px rgba(0,0,0,0.1)',
                        zIndex: 10
                    }}
                    display="flex"
                    justifyContent="flex-end"
                >
                    <Box display="flex" gap={2}>
                        <Button
                            variant="outlined"
                            color="success"
                            onClick={irAGestionDocumentos}
                        >
                            Gestion Documentos
                        </Button>
                        <Button
                            variant="outlined"
                            color="success"
                            onClick={irACargaMasiva}
                        >
                            Carga Masiva
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleFinalizar}
                        >
                            Guardar
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleFinalizarYMostrarModal}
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
                                <Box sx={{ p: 2, backgroundColor: "white", m: "auto", mt: "10%", width: "60%", borderRadius: 2 }}>
                                    <EnviarArchivos
                                        documentos={listaDocumentosBase}
                                        documentosExtra={listaDocumentosAdicionales}
                                        documentosbl={listaDocumentosBL}
                                        numero_despacho={numeroDespacho}
                                        setEnviarArchivos={setEnviarArchivos}
                                    />
                                </Box>
                            </Fade>
                        </Modal>

                    </Box>
                </Box>
            </Box>
        </Page>
    );
}
