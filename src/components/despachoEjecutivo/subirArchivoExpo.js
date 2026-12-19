"use client";
//React
import { useCallback, useEffect, useState, Fragment } from 'react';
import { useDropzone } from 'react-dropzone';

//ConexiÃ³n
import { postComentario } from '@/api';
import clienteAxios from '@/config/axios';

//Material-ui
import {
  Alert,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  Snackbar,
  Typography,
  Divider,
  Box,
  TextField
} from '@mui/material';
import { CircularProgress } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';

//Complementos
import { timedSwal } from '@/helpers/swalHelpers';
import Swal from 'sweetalert2';
import clienteAxiosCloud from '@/config/axiosCloud';
const styleBoxModal = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '98vw', sm: '80%' },
  maxHeight: '98vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: '8px',
  p: 2,
};


// const
const theme = createTheme({
  typography: { fontSize: 12 },
  palette: {
    primary: {
      main: '#00AB55',
    },
  },
});

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

const SubirArchivoExpo = ({
  documentos: getDocumentos,
  numero_despacho,
  setDocumentos: setDocumentosProgreso,
  setSubirArchivo,
  documentosExtra,
  setDocExtras,
  esVerifica,
  despachosExtras,
  setDespachosExtras,
}) => {

  const usuarioLogeado = JSON.parse(localStorage.UserLogged)
  const nombreUsuarioLogeado = `${usuarioLogeado._id}`

  const [documentos, setDocumentos] = useState(getDocumentos)
  const [archivo, setArchivo] = useState(undefined);
  const [error, setError] = useState(undefined);
  const [loadingPeticion, setLoading] = useState(false);
  const [loadingScreen, setLoadingScreen] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [despachoExtra, setDespachoExtra] = useState(undefined);
  const [mensajeError, setMensajeError] = useState(undefined);
  const [showConfirm, setShowConfirm] = useState(false);
  const [responsable, setResponsable] = useState([])
  const [errorResp, setErrorResp] = useState(false);

  // fetching data

  const copia = (value) => value === false ? true : value === true && false;

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      setArchivo(acceptedFiles[0]);
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive, fileRejections, isDragAccept } = useDropzone({ onDrop, multiple: false })


  useEffect(() => { borrarTodo() }, [])


  useEffect(() => {
    if (fileRejections.length > 0) {
      setError("Solo puedes subir un archivo.");
    }
  }, [fileRejections])


  const errorArchivo = isDragActive && !isDragAccept ? "#F5B7B1" : "#F4F6F8";

  const handleCloseError = () => {
    setError(undefined);
  }

  useEffect(() => {
    if (responsable.length > 0) {
      setErrorResp(false)
    } else {
      setErrorResp(true)
    }
  }, [responsable])

  const handleChangeExtra = (name, value, index) => {
    let doc = documentosExtra[index];
    doc.checked = value;
    let docs = [...documentosExtra]
    docs[index] = doc;
    setDocExtras(docs);
  }


  const handleChange = (name, value, index) => {
   
    let doc = documentos[index];
    doc.checked = value;

    if (!value) doc.original = undefined

    let docs = [...documentos]
    docs[index] = doc;
    setDocumentos(docs);
  }


  const handleSubmitArchivo = async (envio) => {
    let codigosDespachos = [numero_despacho.toString()];
    if (despachosExtras.length > 0) codigosDespachos.push(...despachosExtras);

    if (!archivo) {
      timedSwal("error", "OcurrÃ­o un error", "Debes ingresar un archivo para poder guardar los cambios.")
      return
    };

    let puedeSubir = true;
    [...documentos].forEach(doc => {
      if (doc.checked && doc.original === undefined) {
        puedeSubir = false;
      }
    });

    [...documentosExtra].forEach(doc => {
      if (doc.checked && doc.original === undefined) {
        puedeSubir = false;
      }
    });

    let seleccionoDocumentos = [...documentos].some(d => d.checked === true)
    let seleccionoExtra = [...documentosExtra].some(d => d.checked === true)

    if (seleccionoDocumentos === false && seleccionoExtra === false) {
      timedSwal('error', 'OcurrÃ­o un error', 'Recuerda seleccionar alguno de los documentos.');
      return;
    }

    // if (puedeSubir === false) {
    //   timedSwal('error', 'OcurrÃ­o un error', 'Recuerda seleccionar si el tipo de documento es Original o Copia.')
    //   return;
    // };

    Swal.fire({
      title: "Cargando",
      icon: "info",
      text: "Se estan guardando los cambios, por favor espera.",
      closeOnClickOutside: false,
      closeOnEsc: false,
      showCancelButton: false,
      showConfirmButton: false,
      buttons: false
    })
    let fileExt = archivo.name.split('.').pop();
    let name = archivo.name.split('.').shift();
    let fd = new FormData();
    fd.append('filename', name);
    fd.append('extension', fileExt);
    fd.append('file', archivo);
    fd.append('nroDespacho', numero_despacho.toString())

    try {
      setLoading(true);
      const response = await clienteAxios.post('/file/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })

      if (response.status === 200) {
        const url = response.data.url;

        let docs = [...documentos];
        docs = docs.map(doc => doc.checked === true && doc.url ? { ...doc, historial: [...doc.historial, { ...doc, historial: undefined }] } : { ...doc });
        docs = docs.map(doc => doc.checked === true ? ({ ...doc, url }) : ({ ...doc, original: doc.url ? doc.original : undefined }));

        let docsExtra = [...documentosExtra].filter(doc => doc.titulo);
        docsExtra = docsExtra.map(doc => doc.checked === true && doc.url ? { ...doc, historial: [...doc.historial, { ...doc, historial: undefined }] } : { ...doc })
        docsExtra = docsExtra.map(doc => doc.checked === true ? ({ ...doc, url }) : ({ ...doc }));

        setDocExtras(docsExtra);
        setDocumentosProgreso(docs);
        docs.push(...docsExtra)

        const documentos_subidos = docs.filter(element => element.checked);
        const docsCompartido = [];

        documentos_subidos.forEach(doc => {
          // docsCompartido.push({
          //   "nombre": doc.titulo,
          //   "original": doc.original ? true : false,
          // })
          docsCompartido.push(doc.titulo)
        });

        // SE UTILIZA NUEVO ENDPOINT

        const { _id } = JSON.parse(localStorage.getItem('UserLogged'))
        let obj = {
          numero_despacho: codigosDespachos,
          id_usuario: _id,
          docs: docsCompartido,
          url
        };

        let responseChanges = await clienteAxiosCloud.post('/despachos_export/add_documento', obj);

        Swal.close();
        setLoading(false);

        if (responseChanges.status === 200) {
          postComentario(
            documentos_subidos.length > 1
              ? `Se han subido ${documentos_subidos.length} documentos (${documentos_subidos.map(item => ' ' + item.titulo)})`
              : `Se ha subido el documento ${documentos_subidos[0].titulo}`,
            numero_despacho
          );
          //enviarNotificacion()

          Swal.fire({
            icon: 'success',
            title: 'Perfecto',
            text: 'Archivo guardado satisfactoriamente',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
          })
          // Cierre de modal para envio en false (sin envio de crear solicitud)
            setShowConfirm(false)
            setSubirArchivo(false)
        }
        // CUANDO FALLA add_documento_compartido
        else {
          timedSwal("error", "OcurrÃ­o un error", "OcurrÃ­o un error al subir el archivo, por favor reintenta.")
        }
      }
      // CUANDDO FALLA file/upload
      else {
        timedSwal("error", "OcurrÃ­o un error", "OcurrÃ­o un error al subir el archivo, por favor reintenta.")
        setLoading(false)
      };
    } catch (error) {
      Swal.close();
      setLoading(false);
    }
  }


  const enviarNotificacion = async () => {
    try {
      let user_id = JSON.parse(localStorage.getItem('UserLogged'))._id;
      let obj = {
        titulo: 'Actualizacion de carpeta digital',
        mensaje: `Se ha actualizado la carpeta digital en el despacho ${numero_despacho}`,
        criticidad: 'media',
        categoria_id: '60d34cfd1af2bf000afba09d',
        usuario_generador_id: user_id,
        numero_despacho: numero_despacho,
        usuario_receptor_id: "60886be7eacf06000a601be4"
      }
      await clienteAxios.post(`/notificaciones/${user_id}/send`, obj);
    } catch (error) {

    }
  }


  const changeOriginal = (valor, i) => {
    if (archivo) {
      let doc = [...documentos][i];
      let docs = [...documentos];

      doc.original = valor;
      docs[i] = doc;

      setDocumentos(docs);
    } else
      timedSwal("info", "Documento no encontrado", "Debe subir un documento primero.")
  }


  const changeOriginalExtra = (valor, i) => {
    let doc = [...documentosExtra][i];
    let docs = [...documentosExtra];

    doc.original = valor;
    docs[i] = doc;

    setDocExtras(docs);
  }


  const changeCopia = (valor, i) => {
    if (archivo) {
      let doc = [...documentos][i];
      let docs = [...documentos];

      doc.original = valor === true ? false : true;
      docs[i] = doc;

      setDocumentos(docs);
    } else
      timedSwal("info", "Documento no encontrado", "Debe subir un documento primero.")
  }


  const changeCopiaExtra = (valor, i) => {
    let doc = [...documentosExtra][i];
    let docs = [...documentosExtra];

    doc.original = valor === true ? false : true;
    docs[i] = doc;

    setDocExtras(docs);
  }


  function cerrarModal() {
    Swal.fire({
      icon: 'warning',
      title: 'Â¿Desea volver atrÃ¡s?',
      text: 'Se borraran todos los cambios que no fueron guardados.',
      confirmButtonText: 'Volver',
      confirmButtonColor: '#00AB55',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
    }).then((respuesta) => {
      if (respuesta.isConfirmed) {
        borrarTodo()
        setSubirArchivo(false);
      }
    });
  }


  function handleSelectAll(value) {
    if (archivo) {
      setSelectAll(value);
      for (let i = 0; i < documentos.length; i++) {
        handleChange('checked', value, i);
        changeOriginal(value ? value : undefined, i);
      }
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Falta cargar Documento',
        text: 'Primero debes cargar un documento, antes de seleccionar.'
      })
    }
  }


  const handleInputDespachoExtra = (value) => {
    if (value && value.length !== 0) {
      setDespachoExtra(value);
    } else {
      setDespachoExtra(undefined);
    }
  }


  const handleAddDespachoExtra = async () => {
    setLoadingScreen(true);

    if (despachoExtra && despachoExtra.length > 5) {
      const despachos = despachosExtras;
      if (despachoExtra.toString() === numero_despacho.toString()) {
        setMensajeError('*Despacho agregado igual al despacho actual');
        setLoadingScreen(false);
        return false;
      }

      if (despachos.includes(despachoExtra)) {
        setMensajeError('*Despacho agregado');
        setLoadingScreen(false);
        return false;
      }

      const objPostDespachos = { numero_despacho: despachoExtra.toString() }
      const response = await clienteAxiosCloud.post('/despachos_export/search_detail_simple', objPostDespachos);

      if (response.data && Object.keys(response.data).length === 0) {
        setMensajeError('*Despacho incorrecto');
        setLoadingScreen(false);
        return false;
      }

      despachos.push(despachoExtra);
      setDespachosExtras(despachos);
      setMensajeError(undefined);
      setLoadingScreen(false);

    } else {
      setMensajeError('*Debe ingresar un despacho mÃ¡s reciente');
      setLoadingScreen(false);
    }
  }


  function pressEnter({ keyCode }) {
    if (keyCode === 13)
      handleAddDespachoExtra();
  }


  const handleRemoveDespachoExtra = (value) => {
    const despachos = despachosExtras.filter((despacho) => despacho.toString() !== value.toString());
    setDespachosExtras(despachos);
  }


  function borrarTodo() {
    let docsBase = [...documentos];
    let docsExtra = [...documentosExtra];

    for (let i = 0; i < docsBase.length; i++) {
      handleChange('checked', false, i);
      let doc = [...documentos][i];
      doc.original = undefined;
      docsBase[i] = doc;
    }

    for (let i = 0; i < docsExtra.length; i++) {
      handleChangeExtra('checked', false, i);
      let doc = [...documentosExtra][i];
      doc.original = undefined;
      docsExtra[i] = doc;
    }

    setDocExtras(docsExtra);
    setDocumentos(docsBase);
  }


  return (
    <Box sx={styleBoxModal} >
      <Grid container mb={2}>
        <Grid display='flex' alignItems='center' item xs={11} >
          <Typography sx={{ fontSize: '1.3rem!important', fontWeight: 'bold' }} color='#00AB55'>Selecciona los documentos</Typography>
        </Grid>
        <Grid item xs={1} display='flex' justifyContent='flex-end'>
          <IconButton onClick={() => setSubirArchivo(false)}>
            <CloseIcon style={{ fontSize: '20px' }} />
          </IconButton>
        </Grid>
        <Grid display='flex' alignItems='center' item xs={12} mt={1} >
          <Typography sx={{ fontSize: '1rem' }} color='#000000'>Despacho <b>{numero_despacho}</b></Typography>
        </Grid>
      </Grid>

      <Grid container sx={{ maxHeight: '74vh', overflowY: 'auto' }} >
        <Grid item xs={12} sm={6} >
          <Grid container sx={{ backgroundColor: errorArchivo, outline: '1px dashed #EAEDED', height: '90%', borderRadius: 1, padding: 3 }} {...getRootProps()}>
            <Grid align="center" item xs={12}  >
             {/*  <img style={{ marginTop: '0px', height: '85px', width: '100px' }} src={iconDescarga} alt='icono descargar' />  */}
              <input {...getInputProps()} />
              <Button fullWidth sx={{ mt: 2, mb: 2 }} variant="contained">Subir </Button>
              <Typography sx={{ mb: 3, fontSize: 13 }} display={{ xs: 'none', sm: 'block' }}>
                Arroja los documentos aquÃ­
              </Typography>
            </Grid>
          </Grid>
          {
            archivo &&
            <Grid
              container
              mt={1}
              sx={{ backgroundColor: "#F4F6F8", cursor: "pointer", borderRadius: 1}}
              onClick={() => setArchivo(undefined)}
            >
              <Grid item my="auto" xs={5}  >
                <Typography px={1} py={1}>{archivo.name}</Typography>
              </Grid>
              <Grid item xs={2}>
                <IconButton aria-label="delete">
                  <DeleteIcon />
                </IconButton>
              </Grid>
            </Grid>
          }
        </Grid>

        <Grid item xs={12} sm={6} px={2} mt={2}>
          <Typography
            textAlign='center'
            mb={2}
            fontWeight='bold'
            fontSize={{ xs: 14, sm: 16 }}
            color="#000000"
          >
            Agregar un depacho extra
          </Typography>

          <Grid container mb={3}>
            <Grid item xs={10}>
              <TextField
                fullWidth
                label="Ingrese Valor"
                variant="outlined"
                value={despachoExtra}
                onChange={(e) => handleInputDespachoExtra(e.target.value)}
                onKeyDown={pressEnter}
              />
            </Grid>

            <Grid item xs={2} align="center" >
              <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }}>
                <AddIcon style={{ fontSize: '20px' }} onClick={handleAddDespachoExtra} />
              </IconButton>
            </Grid>
          </Grid>

          <Typography
            textAlign='center'
            fontWeight='bold'
            mb={1}
            fontSize={{ xs: 14, sm: 16 }}
            color="#000000"
          >
            Despachos agregados
          </Typography>

          {mensajeError &&
            (
              <Typography sx={{ fontWeight: 'bold', mb: 1, fontSize: '10px' }} color='#FF0000'>{mensajeError}</Typography>
            )
          }
          <Box sx={{ maxHeight: "100px", overflowY: "auto" }}>
            {
              loadingScreen === true
                ?
                <CircularProgress />
                :
                despachosExtras.length > 0 && despachosExtras.map((despacho, index) => (
                  <Grid container component="div" display="flex" key={index}>
                    <Grid item xs={6}>
                      <Typography color="#000000">{despacho}</Typography>
                    </Grid>

                    <Grid item xs={4} my="auto" align="right">
                      <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }}>
                        <DeleteIcon style={{ fontSize: '20px' }} onClick={() => handleRemoveDespachoExtra(despacho)} />
                      </IconButton>
                    </Grid>

                  </Grid>
                ))
            }
          </Box>
        </Grid>

        <Grid item xs={12} mt={4} sx={{ paddingTop: '5px' }}>
          <Box>
            <FormControlLabel
              control={<Checkbox checked={selectAll} onChange={(e) => handleSelectAll(e.target.checked)} />}
              label={
                <Typography sx={{ fontSize: { xs: "12px", lg: "14px" }, fontWeight: selectAll ? "bold" : "normal" }}>
                  Marcar Todo
                </Typography>
              }
            />
          </Box>
          <Divider />
        </Grid>

        <Grid item xs={12} sm={6} sx={{ px: { xs: 0, sm: 2 } }}>
          {
            esVerifica &&
            <Grid container>
              <Grid item xs={8} mt={2}>
                <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#00AB55'>
                  Documento de recepcion SIGAD
                </Typography>
              </Grid>
              <Grid item xs={2} mt={2} align="center">
                <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Original</Typography>
              </Grid>
              <Grid item xs={2} mt={2} align="center">
                <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Copia</Typography>
              </Grid>
              <Grid item xs={8} my="auto">
                <FormControlLabel
                  control={<Checkbox checked={documentos[7].checked === true ? true : false} onChange={v => handleChange("checked", v.target.checked, 7)} />}
                  label={<Typography sx={{ fontSize: { xs: "12px", lg: "14px" }, fontWeight: documentos[7].checked ? "bold" : "normal" }}>{documentos[7].titulo}</Typography>}
                />
              </Grid>
              <Grid item xs={2} align="center">
                <Checkbox checked={documentos[7]?.original ?? false} onChange={v => changeOriginal(v.target.checked, 7)} />
              </Grid>
              <Grid item xs={2} align="center">
                <Checkbox checked={copia(documentos[7]?.original ?? true)} onChange={v => changeCopia(v.target.checked, 7)} />
              </Grid>
            </Grid>
          }
          <Grid container>
            <Grid item xs={8} mt={2}>
              <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#00AB55'>Documentos Base</Typography>
            </Grid>
            {/* <Grid item xs={2} mt={2} align="center">
              <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Original</Typography>
            </Grid>
            <Grid item xs={2} mt={2} align="center">
              <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Copia</Typography>
            </Grid> */}
            {
              documentos.map((doc, i) =>
                <Fragment key={i}>
                  <Grid item xs={8} my="auto">
                    <FormControlLabel
                      control={
                        <Checkbox
                          defaultChecked={doc?.checked ?? false}
                          checked={doc?.checked ?? false}
                          onChange={v => handleChange("checked", v.target.checked, i)}
                        />
                      }
                      label={
                        <Box mt={doc.url ? 1 : 0}>
                          <Typography
                            fontSize={{ xs: 12, lg: 14 }}
                            fontWeight={doc.checked && 'bold'}
                          >
                            {doc.titulo}
                          </Typography>
                          {
                            doc.url &&
                            <Typography color={'error'} fontSize={{ xs: 9, sm: 11 }} m={0} p={0}>
                              Actualmente contiene un archivo.
                            </Typography>
                          }
                        </Box>
                      }
                    />
                  </Grid>
                  {/* <Grid item xs={2} align="center">
                    <Checkbox defaultChecked={doc?.original ?? false} checked={doc?.original ?? false} onChange={v => changeOriginal(v.target.checked, i)} />
                  </Grid>
                  <Grid item xs={2} align="center">
                    <Checkbox defaultChecked={copia(doc?.original ?? true)} checked={copia(doc?.original ?? true)} onChange={v => changeCopia(v.target.checked, i)} />
                  </Grid> */}
                </Fragment>
              )
            }
          </Grid>
        </Grid>

        <Grid item xs={12} sm={6} sx={{ px: { xs: 0, sm: 2 } }}>
          <Grid container>
            {
              Array.isArray(documentosExtra) && documentosExtra.length > 0
                ?
                <>
                  <Grid item xs={8} mt={2}>
                    <Typography sx={{ fontWeight: 'bold', mb: 1 }} color='#00AB55'>Documentos Adicionales</Typography>
                  </Grid>
                  {/* <Grid item xs={2} mt={2} align="center">
                    <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Original</Typography>
                  </Grid>
                  <Grid item xs={2} mt={2} align="center">
                    <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mb: 1 }} >Copia</Typography>
                  </Grid> */}
                  {documentosExtra.map((doc, i) => doc.titulo &&
                    <Fragment key={i}>
                      <Grid item xs={8} my="auto">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={doc.checked}
                              onChange={v => handleChangeExtra("checked", v.target.checked, i)}
                            />
                          }
                          label={
                            <Box mt={doc.url && 1}>
                              <Typography
                                fontSize={{ xs: 12, lg: 14 }}
                                fontWeight={doc.checked && 'bold'}
                              >
                                {doc.titulo}
                              </Typography>
                              {
                                doc.url &&
                                <Typography color={'error'} fontSize={{ xs: 9, sm: 11 }} m={0} p={0}>
                                  Actualmente contiene un archivo.
                                </Typography>
                              }
                            </Box>
                          }
                        />
                      </Grid>
                      {/* <Grid item xs={2} align="center">
                        <Checkbox checked={doc?.original ?? false} onChange={v => changeOriginalExtra(v.target.checked, i)} />
                      </Grid>
                      <Grid item xs={2} align="center">
                        <Checkbox checked={copia(doc?.original ?? true)} onChange={v => changeCopiaExtra(v.target.checked, i)} />
                      </Grid> */}
                    </Fragment>
                  )}
                </>
                :
                <>
                  <Grid item xs={12} mt={2}>
                    <Typography sx={{ fontWeight: 'bold', mb: 1, mt: 2 }} color='#00AB55'>Documentos Adicionales</Typography>
                  </Grid>
                  <Typography sx={{ fontSize: { xs: 12, lg: 14 }, mt: 1 }} >Sin documentos adicionales</Typography>
                </>
            }
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12} mt={1} pb={1} textAlign={{ xs: 'center', sm: 'right' }}>
        <Button
          sx={{ backgroundColor: "#637381", mr: 3, boxShadow: "none" }}
          variant="contained"
          color="primary"
          disabled={loadingPeticion}
          onClick={cerrarModal}
        >
          Cerrar
        </Button>
        <Button variant="contained" color="primary" disabled={loadingPeticion} onClick={() => handleSubmitArchivo(false)}>
          Guardar
        </Button>
      </Grid>
      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={error ? true : false}
        autoHideDuration={3000}
        onClose={handleCloseError}
      >
        <Alert onClose={handleCloseError} severity="error">
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default SubirArchivoExpo;

