'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Breadcrumbs,
    Container,
    Link,
    Box,
    Button,
    Paper,
    Tab,
    Tabs,
    TextField,
    Typography,
    Tooltip, Modal,
    Backdrop,
    Fade,
} from '@mui/material';
import Page from '@/components/Page';
import clienteAxios from '@/config/axios';
import clienteAxiosCloud from '@/config/axiosCloud';
import UploadDocumentoListadoPrincipal from './UploadDocumentoListadoPrincipal';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Alert, Snackbar } from '@mui/material';
import Swal from 'sweetalert2';
import EnviarArchivos from './modal_correo_selecionable';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const documentosBaseTitulos = [
    'Portada despacho SIGAD',
    'Mandato de import.',
    'Factura comercial',
    'Certificado de seguro',
    'Lista de empaque',
    'Certificado de origen'
];

const documentosBLTitulos = [
    'BL Copia',
    'BL Original',
    'BL Corregido',
    'BL Endoso',
    'BL Canjeado'
];

const VistaDocumentosDespacho = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const numeroDespachoQuery = searchParams.get('numeroDespacho');

    const numeroInicial =
        numeroDespachoQuery ||
        (typeof window !== 'undefined' ? localStorage.getItem('numeroDespacho') : '') ||
        '';

    const usuarioLogeado = getUsuarioLogeado() || {};
    const nombreUsuarioLogeado = `${usuarioLogeado.nombres || ''} ${usuarioLogeado.apellidos || ''}`.trim();

    const [tab, setTab] = useState(0);
    const [numeroDespacho, setNumeroDespacho] = useState(numeroInicial);
    const [docsByTitulo, setDocsByTitulo] = useState({});
    const [despachoExtra, setDespachoExtra] = useState('');
    const [numerosDespachoExtra, setNumerosDespachoExtra] = useState([]);
    const [infoDespachosExtra, setInfoDespachosExtra] = useState({});
    const [alertas, setAlertas] = useState([]);
    const [titulosAdicionales, setTitulosAdicionales] = useState([]);
    const [nuevoTituloAdicional, setNuevoTituloAdicional] = useState('');
    const [documentosNuevosPorTitulo, setDocumentosNuevosPorTitulo] = useState({});
    const [, setDocumentosSubidos] = useState([]);
    const [clientePrincipal, setClientePrincipal] = useState('');
    //modal correo
    const [enviarArchivos, setEnviarArchivos] = useState(false);
    const [listaDocumentosBase, setListaDocumentosBase] = useState([]);
    const [listaDocumentosBL, setListaDocumentosBL] = useState([]);
    const [listaDocumentosAdicionales, setListaDocumentosAdicionales] = useState([]);

    const handleDocsChange = (titulo, documentosCompletos) => {
        const nuevos = documentosCompletos.filter(doc => !doc.cargadoPreviamente);
        const previos = documentosCompletos.filter(doc => doc.cargadoPreviamente);

        setDocsByTitulo(prev => ({
            ...prev,
            [titulo]: previos,
        }));

        setDocumentosNuevosPorTitulo(prev => ({
            ...prev,
            [titulo]: nuevos,
        }));
    };
    function handleFinalizarYMostrarModal() {
        if (numeroDespacho) {
            setEnviarArchivos(true);
        }
    }
    // const handleDocsChange = (titulo, nuevosDocs) => {
    //     const docsMarcados = nuevosDocs.map(doc => ({
    //         ...doc,
    //         cargadoPreviamente: doc.cargadoPreviamente ?? false
    //     }));

    //     setDocsByTitulo(prev => ({
    //         ...prev,
    //         [titulo]: docsMarcados
    //     }));
    // };

    const handleAgregarTituloAdicional = () => {
        const titulo = nuevoTituloAdicional.trim();
        if (!titulo) return;

        const yaExiste = [
            ...documentosBaseTitulos,
            ...documentosBLTitulos,
            ...titulosAdicionales
        ].includes(titulo);

        if (yaExiste) {
            agregarAlerta(`El título "${titulo}" ya existe.`, "warning");
            return;
        }

        setTitulosAdicionales(prev => [...prev, titulo]);
        setNuevoTituloAdicional('');
    };


    const handleTabChange = (event, newValue) => setTab(newValue);

    const handleInputDespachoExtra = (value) => {
        setDespachoExtra(value);
    };

    const handleAgregarDespachoExtra = async () => {
        const nuevo = despachoExtra.trim();

        // Validar si ya fue ingresado como principal o adicional
        if (!nuevo) return;

        if (nuevo === numeroDespacho) {
            agregarAlerta(`El número ${nuevo} ya corresponde al despacho principal.`, "warning");
            return;
        }

        if (numerosDespachoExtra.includes(nuevo)) {
            agregarAlerta(`El número ${nuevo} ya corresponde al un despacho exrta.`, "warning");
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

                //setAlerta(null); // Limpiar alerta si todo fue bien

            } else {
                // setAlerta({
                //     tipo: 'warning',
                //     mensaje: `No se encontró el despacho número ${nuevo}.`,
                // });
                agregarAlerta(`No se encontró el despacho número ${nuevo}.`, "warning");

            }
        } catch (error) {
            console.error('Error al buscar despacho extra:', error);
            agregarAlerta('Hubo un error al buscar el despacho. Intenta nuevamente.', 'error');

            // setAlerta({
            //     tipo: 'error',
            //     mensaje: 'Hubo un error al buscar el despacho. Intenta nuevamente.',
            // });
        }

        setDespachoExtra('');
    };

    const agregarAlerta = (mensaje, tipo = "warning") => {
        const id = new Date().getTime(); // ID único
        setAlertas((prev) => [...prev, { id, mensaje, tipo }]);

        setTimeout(() => {
            setAlertas((prev) => prev.filter((a) => a.id !== id));
        }, 5000); // 5 segundos
    };


    const handleEliminarDespachoExtra = (num) => {
        setNumerosDespachoExtra(prev => prev.filter(n => n !== num));
    };

    const handleEnterDespachoExtra = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAgregarDespachoExtra();
        }
    };

    const handleClose = () => {
        handleBuscar(numeroDespacho)
    }

    const handleBuscar = async (numero = numeroDespacho) => {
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
                let docs = despacho?.documentos_all || [];
                //const docs = documentos.concat(despacho?.documentos_bl);
                localStorage.setItem("numeroDespacho", numero);
                const nombreCliente = despacho.nombreCliente || 'Sin cliente';
                setClientePrincipal(nombreCliente || '');
                const adicionalesDetectados = [];

                const agrupado = {};
                docs.forEach(doc => {
                    const titulo = doc.titulo;
                    if (!agrupado[titulo]) agrupado[titulo] = [];

                    agrupado[titulo].push({
                        ...doc,
                        nombre: doc.nombre || doc.url?.split('/').pop() || 'documento.pdf',
                        fecha: doc.fecha || '—',
                        status: 'uploaded',
                        cargadoPreviamente: true
                    });

                    const esBase = documentosBaseTitulos.includes(titulo);
                    const esBL = documentosBLTitulos.includes(titulo);

                    if (!esBase && !esBL && !adicionalesDetectados.includes(titulo)) {
                        adicionalesDetectados.push(titulo);
                    }
                });

                setDocsByTitulo(agrupado);
                setTitulosAdicionales(adicionalesDetectados);

                // Agrupamos documentos base y BL aquí para mantener el estado actualizado
                const documentosBase = despacho.documentos?.filter((doc) => documentosBaseTitulos.includes(doc.titulo) && doc.enabled === true) || [];
                const documentosAdicionales = despacho.documentos_all?.filter((doc) => !documentosBaseTitulos.includes(doc.titulo) && doc.enabled === true) || [];
                const documentosBL = despacho.documentos_bl?.filter((doc) => documentosBLTitulos.includes(doc.titulo) && doc.enabled === true) || [];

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
                setTitulosAdicionales([]);
            }
        } catch (err) {
            console.error(err);
            setDocsByTitulo({});
            setTitulosAdicionales([]);
        }
    };

    useEffect(() => {
        if (numeroInicial) {
            setNumeroDespacho(numeroInicial);
            handleBuscar(numeroInicial);
        }
    }, [numeroInicial]);

    const handleFinalizarCarga = async () => {
        try {
            const todosNumerosDespacho = [numeroDespacho, ...numerosDespachoExtra].filter(Boolean);
            const numerosDespachoUnicos = Array.from(new Set(todosNumerosDespacho));

            const payload = {
                numeros_despacho: numerosDespachoUnicos,
                documentos: []
            };

            Object.entries(documentosNuevosPorTitulo).forEach(([titulo, docs]) => {
                const nuevosDocs = docs.filter(doc =>
                    doc.status === 'uploaded' &&
                    doc.url &&
                    (doc.cargadoPreviamente === false || doc.cargadoPreviamente === undefined)
                );

                nuevosDocs.forEach(doc => {
                    if (documentosBaseTitulos.includes(titulo)) {
                        payload.documentos.push({ titulo, url: doc.url, base: true, bl: false, nombre: doc.fileName, usuario: nombreUsuarioLogeado });
                    } else if (documentosBLTitulos.includes(titulo)) {
                        payload.documentos.push({ titulo, url: doc.url, base: false, bl: true, nombre: doc.fileName, usuario: nombreUsuarioLogeado });
                    } else {
                        payload.documentos.push({ titulo, url: doc.url, base: false, bl: false, nombre: doc.fileName, usuario: nombreUsuarioLogeado });

                    }
                });
            });

            if (payload.documentos.length === 0) {
                console.warn('No hay documentos nuevos para enviar.');
                Swal.fire({
                    icon: 'info',
                    title: 'Atención',
                    text: 'No hay documentos nuevos para enviar.',
                    timer: 2000,
                    showConfirmButton: false,
                    timerProgressBar: true
                });
                return;
            }

            const res = await clienteAxiosCloud.post(
                '/GestionDocumentos/upload-despacho-documentos',
                payload
            );

            // Extraemos data correctamente
            const data = res.data;

            if (data.message && Array.isArray(data.documentos)) {
                setDocumentosSubidos(data.documentos); // Guardamos los documentos con _id de respuesta

                Swal.fire({
                    icon: 'success',
                    title: 'Perfecto',
                    text: 'Documentos actualizados y enviados satisfactoriamente',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true
                }).then(() => {
                    // No recargamos nada, solo limpiamos documentos nuevos y cerramos modal si es necesario
                    setDocumentosNuevosPorTitulo({}); // Limpiamos docs nuevos
                    handleBuscar(numeroDespacho)
                    // Si quieres abrir modal mail, hazlo aquí (o mejor llamar a otra función desde el botón)
                    // setOpenModalMail(true);
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo subir correctamente. Intente nuevamente.',
                    showConfirmButton: true
                });
            }
        } catch (err) {
            console.error('Error al finalizar carga:', err);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al subir documentos. Intente nuevamente.',
                showConfirmButton: true
            });
        }
    };


    // const handleFinalizarYMostrarModal = async () => {
    //     // await handleFinalizarCarga();
    //     setOpenModalMail(true);
    // };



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
            <Box sx={{ py: 3, pb: 10 }}>
                <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Documentos del despacho
                    </Typography>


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
                                    const color = clienteDistinto ? '#fff3cd' : 'grey.300';

                                    const contenido = (
                                        <Box
                                            key={num}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                bgcolor: color,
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
                                        <Box key={num}>{contenido}</Box>
                                    );
                                })}
                            </Box>
                        </Box>

                    </Box>



                    <Tabs value={tab} onChange={handleTabChange} sx={{ mb: 3 }}>
                        <Tab label="Base" />
                        <Tab label="BL" />
                        <Tab label="Adicionales" />
                        {/**<Tab label="Contables" />*/}
                    </Tabs>

                    <Box>
                        {(tab === 0 ? documentosBaseTitulos : tab === 1 ? documentosBLTitulos : []).map((titulo) => (
                            <UploadDocumentoListadoPrincipal
                                key={titulo}
                                titulo={titulo}
                                nroDespacho={numeroDespacho}
                                documentosIniciales={docsByTitulo[titulo] || []}
                                documentosNuevos={documentosNuevosPorTitulo[titulo] || []}
                                onDocumentosChange={handleDocsChange}
                            />
                        ))}

                        {tab === 2 && (
                            <Box>
                                <Typography variant="h6" color="primary">
                                    TAB ADICIONALES ACTIVO
                                </Typography>

                                <Box display="flex" alignItems="center" mb={2}>
                                    <TextField
                                        label="Nuevo título"
                                        variant="outlined"
                                        size="small"
                                        value={nuevoTituloAdicional}
                                        onChange={(e) => setNuevoTituloAdicional(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAgregarTituloAdicional();
                                            }
                                        }}
                                    />
                                    <IconButton onClick={handleAgregarTituloAdicional}>
                                        <AddIcon />
                                    </IconButton>
                                </Box>
                                <Box display="flex" flexDirection="column" gap={2}>
                                    {titulosAdicionales.map((titulo) => (
                                        <UploadDocumentoListadoPrincipal
                                            key={titulo}
                                            titulo={titulo}
                                            nroDespacho={numeroDespacho}
                                            documentosIniciales={docsByTitulo[titulo] || []}
                                            documentosNuevos={documentosNuevosPorTitulo[titulo] || []}
                                            onDocumentosChange={handleDocsChange}
                                        />
                                    ))}
                                </Box>


                            </Box>

                        )}
                    </Box>
                </Paper>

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
                        onClick={() => router.push(`/gestion-documentos/gestion?numeroDespacho=${encodeURIComponent(numeroDespacho)}`)}
                    >
                        Gestion Documentos
                    </Button>
                    <Button
                        variant="outlined"
                        color="success"
                        onClick={() => router.push(`/gestion-documentos/1_N?numeroDespacho=${encodeURIComponent(numeroDespacho)}`)}
                    >
                        Carga simple
                    </Button>
                    {/*<Button variant="outlined" color="success">Cancelar</Button>*/}
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleFinalizarCarga}
                        disabled={!numeroDespacho || documentosNuevosPorTitulo.length === 0}
                    >
                        Guardar
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleFinalizarYMostrarModal}
                        disabled={!numeroDespacho || documentosNuevosPorTitulo.length === 0}
                    >
                        Enviar Mail
                    </Button>
                </Box>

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
        </Page>
    );
};

export default VistaDocumentosDespacho;
