'use client';

//React
import { useEffect, useState } from 'react';

import { TagsInput } from 'react-tag-input-component';
//Material-ui
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Checkbox,
    Chip,
    Divider,
    FormControl,
    FormControlLabel,
    Grid,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    TextField,
    Typography
} from '@mui/material';

import {
    validaEmail,
} from '@/utils/validaciones';
import clienteAxiosCloud from '@/config/axiosCloud';
import CloseIcon from '@mui/icons-material/Close';
import Swal from 'sweetalert2';
import { timedSwal } from '@/helpers/swalHelpers';
import useGetRecepcionResponsables from '@/hooks/api/home/useGetRecepcionResponsables';
import useGetGruposUsuario from '@/hooks/api/home/useGetGruposUsuario';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const styleBoxModal = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '98vw', sm: '50%' },
    maxHeight: '98vh',
    bgcolor: 'background.paper',
    boxShadow: 24,
    borderRadius: '8px',
    overflowY: 'auto',

    p: 2,
};

const EnviarArchivos = ({ documentos, documentosExtra, documentosbl, numero_despacho, setEnviarArchivos }) => {

    const usuarioLogeado = getUsuarioLogeado() || {};
    const nombreUsuarioLogeado = usuarioLogeado._id ? `${usuarioLogeado._id}` : '';
    const [loadingPeticion, setLoading] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [docs, setDocs] = useState(Array.isArray(documentos) ? [...documentos] : []);
    const [docsExtras, setDocsExtras] = useState([...documentosExtra]);
    const [docsBL, setDocsBL] = useState([...documentosbl]);
    const [responsable, setResponsable] = useState([])
    const [grupo, setGrupo] = useState([])
    const [correos, setCorreos] = useState([]);
    const [errorDocs, setErrorDocs] = useState(false);
    const [errorResp, setErrorResp] = useState(false);
    const [correoAlternativoError, setCorreoAlternativoError] = useState(false);
    const [observacion, setObservacion] = useState('');

    const [error, setError] = useState({
        correo: undefined
    });

    // fetching data
    const { data: responsables } = useGetRecepcionResponsables();
    // fetching data
    const { data: grupos } = useGetGruposUsuario();

    const handleSelectAll = (value) => {
        let docsSeleccionados = [...docs].map((item) => { return { ...item, checked: value } })
        setDocs(docsSeleccionados)
        let docsExtrasSeleccionados = [...docsExtras].map((item) => { return { ...item, checked: value } })
        setDocsExtras(docsExtrasSeleccionados)
        let docsBLSeleccionados = [...docsBL].map((item) => { return { ...item, checked: value } })
        setDocsBL(docsBLSeleccionados)
        setSelectAll(value)
    }

    //console.log([...documentos]);

    const handleChange = (value, index) => {
        let doc = docs[index];
        doc.checked = value;

        let documentos = [...docs]
        documentos[index] = doc;
        setDocs(documentos);
    }

    const handleChangeExtra = (value, index) => {
        let doc = docsExtras[index];
        doc.checked = value;

        let docs = [...docsExtras]
        docs[index] = doc;
        setDocsExtras(docs);
    }

    const handleChangeBL = (value, index) => {
        let doc = docsBL[index];
        doc.checked = value;

        let docs = [...docsBL]
        docs[index] = doc;
        setDocsBL(docs);
    }

    // function
    function verificarCorreos() {
        if (correos.length > 0) {
            let errorCorreo = false;
            correos.forEach(correo => {
                if (!validaEmail(correo)) {
                    errorCorreo = true;
                    setCorreos(correos, correos.pop());
                    setError({ ...error, correo: 'Correo inválido. Por favor vuelva a ingresar el correo.' });
                    return;
                }
                ;
            });
            if (correos.length > 5) {
                errorCorreo = true;
                setCorreos(correos, correos.pop());
                setError({ ...error, correo: 'Lo sentimos, por normas bancarias sólo se pueden ingresar 5 correos.' });
            }
            ;
            if (!errorCorreo) setError({ ...error, correo: undefined });
        } else
            setError({ ...error, correo: undefined });
    };


    useEffect(() => {
        verificarCorreos();
    }, [correos]);

    useEffect(() => {
        setErrorDocs((docs.some((item) => item.checked) || docsBL.some((item) => item.checked) || docsExtras.some((item) => item.checked) ? false : true))
    }, [docs, docsExtras, docsBL])

    useEffect(() => {
        if (responsable.length > 0) {
            setErrorResp(false)
        } else {
            setErrorResp(true)
        }
    }, [responsable])

    const handleSubmit = async () => {

        try {
            Swal.fire({
                title: "Cargando",
                icon: "info",
                text: "Se estan enviando los documentos, por favor espera.",
                closeOnClickOutside: false,
                closeOnEsc: false,
                showCancelButton: false,
                showConfirmButton: false,
                buttons: false
            })
            setLoading(true)
            function extraerDocumentosSeleccionados(lista) {
                return lista
                    .filter(item => item.checked)
                    .flatMap(item =>
                        item.documentos.map(doc => ({
                            _id: doc._id,
                            titulo: doc.titulo,
                            url: doc.url,
                            fecha: doc.fecha_creacion,
                            usuario: doc.usuario || "",
                        }))
                    );
            }

            const arrayDocs = extraerDocumentosSeleccionados(docs);
            const arrayDocsExtras = extraerDocumentosSeleccionados(docsExtras);
            const arrayDocsBL = extraerDocumentosSeleccionados(docsBL);
            const arrayDocumentos = [...arrayDocs, ...arrayDocsExtras, ...arrayDocsBL];

            const solicitud = {
                numero_despacho: [numero_despacho],
                documentos: arrayDocumentos,
                usuario_responsable: responsable.map(item => item.id),
                grupo_cc: grupo.map(item => item.id),
                usuario: nombreUsuarioLogeado,
                correo_alternativo: correos,
                observacion: observacion
            }
            const response = await clienteAxiosCloud.post('/carpeta_digital/crear_solicitud/v2', solicitud)

            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Perfecto',
                    text: 'Documentos enviados satisfactoriamente',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true
                }).then(respuesta => respuesta && setEnviarArchivos(false))
            } else {
                timedSwal("error", "Ocurrió un error", "Ocurrió un error al enviar los documentos, por favor reintenta.")
            }
        } catch (error) {
            timedSwal("error", "Ocurrió un error", "Ocurrió un error al enviar los documentos.")
            setLoading(false)
        }
    }
    return (
        <Box
            sx={{
                ...styleBoxModal,
                display: 'flex',
                flexDirection: 'column',
                height: '90vh',  // altura fija para que funcione scroll interno
                width: '90vw',   // ejemplo, para no ser demasiado ancho
                maxWidth: '900px',
            }}
        >
            {/* Contenedor scrollable con todo el contenido (formulario, listas, etc) */}
            <Box
                sx={{
                    overflowY: 'auto',
                    flexGrow: 1,
                    pr: 1,
                    // para evitar que el contenido quede oculto por los botones fijos
                    mb: '56px',
                }}
            >
                <Grid container mb={2}>
                    <Grid display='flex' alignItems='center' item xs={11} >
                        <Typography sx={{ fontSize: '1.3rem!important', fontWeight: 'bold' }} color='#00AB55'>
                            Selecciona los documentos
                        </Typography>
                    </Grid>
                    <Grid item xs={1} display='flex' justifyContent='flex-end'>
                        <IconButton onClick={() => setEnviarArchivos(false)}>
                            <CloseIcon style={{ fontSize: '20px' }} />
                        </IconButton>
                    </Grid>
                    <Grid display='flex' alignItems='center' item xs={12} mt={2} mb={2} >
                        <TextField
                            sx={{ marginRight: '8px', maxWidth: { sm: '80%', md: '180px' } }}
                            id="outlined-despacho"
                            type='number'
                            label="Nro. Despacho"
                            name='numero_despacho'
                            size={'small'}
                            value={numero_despacho}
                            variant="outlined"
                            InputProps={{ readOnly: true }}
                        />
                    </Grid>

                    <Grid item xs={12} mb={1}>
                        <FormControl sx={{ width: '100%' }}>
                            <Autocomplete
                                id="outlined-responsables"
                                multiple
                                options={responsables}
                                placeholder="Enviar documentos a"
                                getOptionLabel={(responsable) => responsable.label}
                                renderInput={(params) => (
                                    <TextField label="Recepcionista" placeholder="Recepcionista" {...params} />
                                )}
                                renderOption={(props, option) => (
                                    <li {...props} key={option.id}>
                                        {option.label}
                                    </li>
                                )}
                                renderTags={(selected, getTagProps) =>
                                    selected.map((option, index) => (
                                        <Chip {...getTagProps({ index })} key={option.id} label={option.label} size="small" />
                                    ))
                                }
                                sx={{ minWidth: { xs: '100%', md: '300px' } }}
                                value={responsable}
                                limitTags={2}
                                onChange={(event, newValue) => setResponsable(newValue)}
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} mb={1}>
                        <FormControl sx={{ width: '100%' }}>
                            <Autocomplete
                                id="outlined-grupos"
                                multiple
                                options={grupos}
                                placeholder="Con copia a"
                                getOptionLabel={(grupo) => grupo.label}
                                renderInput={(params) => (
                                    <TextField label="Seleccione grupo" placeholder="Seleccione grupo" {...params} />
                                )}
                                renderOption={(props, option) => (
                                    <li {...props} key={option.id}>
                                        {option.label}
                                    </li>
                                )}
                                renderTags={(selected, getTagProps) =>
                                    selected.map((option, index) => (
                                        <Chip {...getTagProps({ index })} key={option.id} label={option.label} size="small" />
                                    ))
                                }
                                sx={{ minWidth: { xs: '100%', md: '300px' } }}
                                value={grupo}
                                limitTags={2}
                                onChange={(event, newValue) => setGrupo(newValue)}
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} onMouseMove={verificarCorreos} sx={{ width: '100%' }}>
                        <TagsInput
                            className={{ tag: { height: '24px' } }}
                            name='correo'
                            value={correos}
                            onChange={setCorreos}
                            placeHolder='correo@ejemplo.com'
                            style={{ width: '100%' }}  // para que ocupe todo el contenedor
                        />
                        {error.correo
                            ? <Typography color='error'>{error.correo}</Typography>
                            : <Typography color={'#c4c4c4'}>Presionar Enter para agregar otro correo (Máximo 5 correos).</Typography>
                        }
                    </Grid>


                    <Grid item xs={12} mt={2}>
                        <TextField
                            label="Observación"
                            placeholder="Ingrese una observación adicional"
                            multiline
                            rows={3}
                            fullWidth
                            value={observacion}
                            onChange={(e) => setObservacion(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12} mt={2}>
                        <Box>
                            <FormControlLabel
                                control={<Checkbox checked={selectAll} onChange={(e) => handleSelectAll(e.target.checked)} />}
                                label={
                                    <Typography
                                        sx={{ fontSize: { xs: '12px', lg: '14px' }, fontWeight: selectAll ? 'bold' : 'normal' }}
                                    >
                                        Marcar Todo
                                    </Typography>
                                }
                            />
                        </Box>
                        <Divider />
                    </Grid>

                    <Grid item xs={12}>
                        <Grid container>
                            {/* Documentos Base */}
                            <Grid item xs={12} sm={6} sx={{ px: { xs: 0, sm: 2 } }}>
                                <Grid container>
                                    <Grid item xs={12} mt={2}>
                                        <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#00AB55'>
                                            Documentos Base
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <List dense>
                                            {docs.map((doc, i) => (
                                                <ListItem sx={{ pl: 0 }} key={i}>
                                                    <ListItemIcon>
                                                        {doc.documentos && doc.documentos.length > 0 ? (
                                                            <Checkbox
                                                                checked={doc?.checked ?? false}
                                                                onChange={(v) => handleChange(v.target.checked, i)}
                                                                disabled={loadingPeticion}
                                                            />
                                                        ) : (
                                                            <Checkbox disabled checked={false} sx={{ visibility: 'hidden' }} />
                                                        )}
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={<Typography fontSize={{ xs: 12 }}>{doc.titulo}</Typography>}
                                                        secondary={
                                                            <>
                                                                <Typography fontSize={{ xs: 11 }}>
                                                                    {doc.documentos?.length > 0 ? `${doc.documentos.length} archivo${doc.documentos.length > 1 ? 's' : ''}` : null}
                                                                </Typography>
                                                                {(!doc.documentos || doc.documentos.length === 0) && (
                                                                    <Typography color="error" fontSize={{ xs: 10 }}>
                                                                        Este documento no puede ser seleccionado porque falta contenido.
                                                                    </Typography>
                                                                )}
                                                            </>
                                                        }
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Grid>
                                </Grid>
                            </Grid>

                            {/* Documentos Adicionales */}
                            <Grid item xs={12} sm={6} sx={{ px: { xs: 0, sm: 2 } }}>
                                <Grid container>
                                    <Grid item xs={12} mt={2}>
                                        <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#00AB55'>
                                            Documentos Adicionales
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <List dense>
                                            {docsExtras.map((doc, i) => (
                                                <ListItem sx={{ pl: 0 }} key={i}>
                                                    <ListItemIcon>
                                                        {doc.documentos && doc.documentos.length > 0 ? (
                                                            <Checkbox
                                                                checked={doc?.checked ?? false}
                                                                onChange={(v) => handleChangeExtra(v.target.checked, i)}
                                                                disabled={loadingPeticion}
                                                            />
                                                        ) : (
                                                            <Checkbox disabled checked={false} sx={{ visibility: 'hidden' }} />
                                                        )}
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={<Typography fontSize={{ xs: 12 }}>{doc.titulo}</Typography>}
                                                        secondary={
                                                            <Typography fontSize={{ xs: 11 }}>
                                                                {doc.documentos?.length > 0 ? `${doc.documentos.length} archivo${doc.documentos.length > 1 ? 's' : ''}` : null}
                                                            </Typography>
                                                        }
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Grid>
                                </Grid>
                            </Grid>

                            {/* Documentos BL */}
                            <Grid item xs={12} sm={6} sx={{ px: { xs: 0, sm: 2 } }}>
                                <Grid container>
                                    <Grid item xs={12} mt={2}>
                                        <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#00AB55'>
                                            Documentos BL
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <List dense>
                                            {docsBL.map((doc, i) => (
                                                <ListItem sx={{ pl: 0 }} key={i}>
                                                    <ListItemIcon>
                                                        {doc.documentos && doc.documentos.length > 0 ? (
                                                            <Checkbox
                                                                checked={doc?.checked ?? false}
                                                                onChange={(v) => handleChangeBL(v.target.checked, i)}
                                                                disabled={loadingPeticion}
                                                            />
                                                        ) : (
                                                            <Checkbox disabled checked={false} sx={{ visibility: 'hidden' }} />
                                                        )}
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={<Typography fontSize={{ xs: 12 }}>{doc.titulo}</Typography>}
                                                        secondary={
                                                            <>
                                                                <Typography fontSize={{ xs: 11 }}>
                                                                    {doc.documentos?.length > 0
                                                                        ? `${doc.documentos.length} archivo${doc.documentos.length > 1 ? 's' : ''}`
                                                                        : null}
                                                                </Typography>
                                                                {(!doc.documentos || doc.documentos.length === 0) && (
                                                                    <Typography color="error" fontSize={{ xs: 10 }}>
                                                                        Este documento no puede ser seleccionado porque falta contenido.
                                                                    </Typography>
                                                                )}
                                                            </>
                                                        }
                                                    />

                                                </ListItem>
                                            ))}
                                        </List>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>


                    <Grid item xs={12} sm={12}>
                        <Grid container>
                            {errorResp && (
                                <Grid item xs={12} mt={2}>
                                    <Alert severity="error">Debe seleccionar al menos un responsable</Alert>
                                </Grid>
                            )}
                            {errorDocs && (
                                <Grid item xs={12} mt={2}>
                                    <Alert severity="error">Debe marca al menos un documento</Alert>
                                </Grid>
                            )}
                        </Grid>
                    </Grid>
                </Grid>
            </Box>

            {/* Botones fijos abajo */}
            <Box
                sx={{
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: '#fff',
                    borderTop: '1px solid #ccc',
                    py: 1,
                    px: 2,
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 2,
                    zIndex: 20,
                }}
            >
                <Button
                    sx={{ backgroundColor: '#637381', boxShadow: 'none' }}
                    variant="contained"
                    color="primary"
                    disabled={loadingPeticion}
                    onClick={() => setEnviarArchivos(false)}
                >
                    Cerrar
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={errorDocs || errorResp || correoAlternativoError}
                    onClick={handleSubmit}
                >
                    Enviar
                </Button>
            </Box>
        </Box>
    );
}

export default EnviarArchivos;
