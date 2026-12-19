import {
  Box,
  Button,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Modal,
  Select,
  Typography,
  Chip
} from "@mui/material";
import { askSwal } from "@/helpers/swalHelpers";
import { timedSwal } from "@/helpers/swalHelpers";
import { useDropzone } from "@/utils/useDropzoneCompat";
import { LightTooltip } from "@/components/Tooltip/LightTooltip";
import { postComentario } from "@/api";
import { useCallback, useEffect, useState } from "react";
import clienteAxios from "@/config/axios";
import clienteAxiosCloud from "@/config/axiosCloud";
import Swal from "sweetalert2";
import tenant from "@/tenants";

import { BillOfLadingIcon } from "@/icons/CarpertaBl/BillOfLadingIcon";
import { BillOfLadingIconFile } from "../ActionIcon/BillOfLadingIconFile";
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloseIcon from '@mui/icons-material/Close';
import HighlightOffRoundedIcon from '@mui/icons-material/HighlightOffRounded';

import ModalMail from './ModalCarpetaDigitalBL';  // ajusta la ruta si está en otra carpeta

const fileName = [
  { value: 'BL Copia' },
  { value: 'BL Original' },
  { value: 'BL Corregido' },
  { value: 'BL Endoso' },
  { value: 'BL Canjeado' }
];

export const CarpetaBlModal = ({ despacho, fetchData, soloIcono, disableClick = false }) => {
  //Estados para saber cuando tenemos una url en cada opcion y poder realizar una accion sin recargar pagina
  const [urlBlCopia, setUrlBlCopia] = useState(undefined)
  const [urlBlOriginal, setUrlBlOriginal] = useState(undefined)
  const [urlBlCorregido, setUrlBlCorregido] = useState(undefined)
  const [urlBlEndoso, setUrlBlEndoso] = useState(undefined)
  const [urlBlCanjeado, setUrlBlCanjeado] = useState(undefined)
  const [colorIcon, setColorIcon] = useState('default');
  const [toolTipBl, setToolTipBl] = useState('Sin BL');
  const [show, setShow] = useState(false);
  const [archivos, setArchivos] = useState(undefined);
  const [loading, setLoading] = useState(false);
  // Carga BL
  const [nombreArchivo, setNombreArchivo] = useState(undefined);
  const [openModalMail, setOpenModalMail] = useState(false);


  useEffect(() => {
    if (!urlBlCanjeado && !urlBlCopia && !urlBlCorregido && !urlBlOriginal && !urlBlEndoso)
      cambiarColorIconoCarpeta()
  }, [urlBlCanjeado, urlBlEndoso, urlBlCopia, urlBlCorregido, urlBlOriginal])


  // array de documentos
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      setArchivos((acceptedFiles));
    }
  }, [])

  const { getRootProps, getInputProps } = useDropzone({ onDrop, multiple: false });


  // show document
  const handleChangeShowDocument = (name) => {
    let url
    //Guardamos en url la ruta del documento que desean ver
    if (name === 'BL Copia') url = urlBlCopia
    if (name === 'BL Original') url = urlBlOriginal
    if (name === 'BL Corregido') url = urlBlCorregido
    if (name === 'BL Endoso') url = urlBlEndoso
    if (name === 'BL Canjeado') url = urlBlCanjeado

    //Quitamos la palabra Download de la ruta para que se visualice y no descarge inmediatamente
    if (url) {
      const name_url = url.split('/o/').pop().split('?').shift();
      const visualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`;
      window.open(visualizar_url, '_blank')
    }
  }

  // delete row
  const handleChangeDeleteInput = (index) => {
    setArchivos(archivos?.filter((file, i) => i !== index))
  }

  // select type of file
  const handleChangeTipo = (value) => {
    setNombreArchivo(value);
    // setArchivos(archivos?.find((file, i) => i !== index))
  }

  // submit document
  const handleSubmitArchivo = async () => {
    if (!archivos) {
      timedSwal("error", "Ocurrío un error", "Debes ingresar un archivo para poder guardar los cambios.")
      return
    };


    if (nombreArchivo === undefined) {
      timedSwal("error", "Ocurrío un error", "Debes ingresar el tipo de BL");
      return
    }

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


    let fileExt = archivos[0]?.name?.split('.').pop();
    let name = archivos[0]?.name?.split('.').shift();

    let fd = new FormData();
    fd.append('filename', name);
    fd.append('extension', fileExt);
    fd.append('file', archivos[0]);
    fd.append('nroDespacho', despacho.numero_despacho.toString())

    try {
      setLoading(true);
      let response = await clienteAxios.post('/file/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (response.status === 200) {
        let url = response.data.url;

        //Dependiendo la seleccion será donde guardamos la url
        if (nombreArchivo === 'BL Canjeado') {
          setUrlBlCanjeado(response.data.url)
          cambiarColorIconoCarpeta(nombreArchivo)
        }
        if (nombreArchivo === 'BL Endoso') {
          setUrlBlEndoso(response.data.url)
          cambiarColorIconoCarpeta(nombreArchivo)
        }
        if (nombreArchivo === 'BL Corregido') {
          setUrlBlCorregido(response.data.url)
          cambiarColorIconoCarpeta(nombreArchivo)
        }
        if (nombreArchivo === 'BL Original') {
          setUrlBlOriginal(response.data.url)
          cambiarColorIconoCarpeta(nombreArchivo)
        }
        if (nombreArchivo === 'BL Copia') {
          setUrlBlCopia(response.data.url)
          cambiarColorIconoCarpeta(nombreArchivo)
        }
        const user = JSON.parse(localStorage.UserLogged);
        let usuario = `${user.nombres} ${user.apellidos}`;
        let payload = {
          numero_despacho: despacho.numero_despacho,
          usuario,
          documentos_bl: [{
            titulo: nombreArchivo,
            url: url,
            nombre: archivos[0].name
          }],
        }

        let responseChanges = await clienteAxiosCloud.post("/GestionDocumentos/add_document_bl", payload);
        Swal.close();
        setLoading(false);

        if (responseChanges.status === 200) {

          postComentario(
            `Se ha agregado un ${nombreArchivo}`,
            despacho.numero_despacho
          );

          Swal.fire({
            icon: 'success',
            title: 'Perfecto',
            text: 'Archivo guardado satisfactoriamente',
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true
          }).then(res => { if (res && fetchData) fetchData() })
        }
        else {
          timedSwal("error", "Ocurrío un error", "Ocurrío un error al subir el archivo, por favor reintenta.")
        }
      }
      else {
        timedSwal("error", "Ocurrío un error", "Ocurrío un error al subir el archivo, por favor reintenta.")
        setLoading(false)
      };
    } catch (error) {
      Swal.close();
      setLoading(false);
    }
  }


  // document component
  const acceptedFileItems = archivos?.map((file, i) => (

    <ListItem sx={{ display: 'flex', gap: 1, paddingX: 0 }} key={file.path}>
      <Grid item xs={6} >
        <Typography sx={{ fontSize: '12px' }}>
          <b>{i + 1}. </b>{(file.path).substring(0, 28)}
        </Typography>
      </Grid>

      <Grid item xs={6}>
        <FormControl size="small" fullWidth>
          <InputLabel
            id="demo-multiple-checkbox-label"
            sx={{ backgroundColor: 'white' }}
          >
            Selecciona Tipo BL
          </InputLabel>
          <Select
            labelId="demo-multiple-checkbox-label"
            id="demo-multiple-checkbox"
            value={fileName.value}
            size='small'
            onChange={(e) => handleChangeTipo(e.target.value)}
          >
            {
              fileName.map((option, i) => (
                <MenuItem key={option.value} value={option.value}>
                  <ListItemText primary={option.value} />
                </MenuItem>
              ))

            }
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={1}>
        <IconButton aria-label="delete" onClick={() => handleChangeDeleteInput(i)} >
          <DeleteIcon />
        </IconButton>
      </Grid>

    </ListItem>

  ));


  function cambiarColorIconoCarpeta(nombreDocumento) {
    if (nombreDocumento === 'BL Canjeado') {
      setColorIcon("#00AB55");
      setToolTipBl(nombreDocumento);
    } else if (nombreDocumento === 'BL Corregido') {
      setColorIcon("#4582F0");
      setToolTipBl(nombreDocumento);
    } else if (nombreDocumento === 'BL Endoso') {
      setColorIcon("#9A4EAE");
      setToolTipBl(nombreDocumento);
    } else if (nombreDocumento === 'BL Original') {
      setColorIcon("#FFC107");
      setToolTipBl(nombreDocumento);
    } else if (nombreDocumento === 'BL Copia') {
      setColorIcon("#FF4842");
      setToolTipBl(nombreDocumento);
    } else {
      setColorIcon("default");
      setToolTipBl('Sin BL');
    }
  }


  // reset elemenet y busqueda de documentos existentes con seteo de url
  useEffect(() => {
    if (despacho && despacho.documentos_bl) {
      for (let index = 0; index < despacho.documentos_bl.length; index++) {
        const documento = despacho.documentos_bl[index];
        if (documento?.titulo === 'BL Canjeado') {
          setUrlBlCanjeado(documento.url)
          cambiarColorIconoCarpeta(documento.titulo)
        }
        if (documento?.titulo === 'BL Endoso') {
          setUrlBlEndoso(documento.url)
          cambiarColorIconoCarpeta(documento.titulo)
        }
        if (documento?.titulo === 'BL Corregido') {
          setUrlBlCorregido(documento.url)
          cambiarColorIconoCarpeta(documento.titulo)
        }
        if (documento?.titulo === 'BL Original') {
          setUrlBlOriginal(documento.url)
          cambiarColorIconoCarpeta(documento.titulo)
        }
        if (documento?.titulo === 'BL Copia') {
          setUrlBlCopia(documento.url)
          cambiarColorIconoCarpeta(documento.titulo)
        }
      }
    }
    if (!show) setArchivos([]);
  }, [show])

  // open
  const handleChangeOpen = () => {
    setShow(true)
  }


  async function moverBlAHistorial(tipoBl) {
    const objBl = {
      numero_despacho: despacho.numero_despacho,
      titulo: tipoBl
    }
    const res = await clienteAxios.put('/despachos/disable_document_bl', objBl)

    if (res.status === 200) {
      if (tipoBl === 'BL Copia') setUrlBlCopia(undefined)
      if (tipoBl === 'BL Original') setUrlBlOriginal(undefined)
      if (tipoBl === 'BL Corregido') setUrlBlCorregido(undefined)
      if (tipoBl === 'BL Endoso') setUrlBlEndoso(undefined)
      if (tipoBl === 'BL Canjeado') setUrlBlCanjeado(undefined)
      if (fetchData) fetchData()
    }
  }


  function consultarEliminacionBL(tipoBl) {
    askSwal(
      'Eliminar BL',
      '¿Está seguro de eliminar este BL?',
      () => moverBlAHistorial(tipoBl),
    )
  }


  return (
    <>
      {soloIcono
        ?
        <LightTooltip title={toolTipBl} placement="top">
          <IconButton style={{ padding: '3px' }} onClick={() => disableClick ? null : handleChangeOpen()}>
            <BillOfLadingIcon colorUrgenciaBl={colorIcon} />
          </IconButton>
        </LightTooltip>
        :
        <Button variant="contained" onClick={() => handleChangeOpen()}>
          Subir BL
        </Button>
      }

      {/* Modal */}
      <Modal open={show} onClose={() => setShow(false)}>
        <Box sx={style}>
          {/* TITULO */}
          <Grid container mb={4}>
            <Grid item xs={11} display='flex'>
              <Typography mr={3} variant="h4" color="#00AB55">Bill of lading</Typography>
            </Grid>
            <Grid item xs={1} display='flex' justifyContent='flex-end'>
              <IconButton onClick={() => setShow(false)}>
                <CloseIcon style={{ fontSize: '20px' }} />
              </IconButton>
            </Grid>
          </Grid>

          {/* Document */}
          <Grid container gap={3} flexWrap={'nowrap'} mb={3}>
            {/* Copia */}
            <Grid item xs={3} justifyContent='center' textAlign={'center'}>
              <Box mb={1} sx={{
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: urlBlCopia ? '#FF4842' : '#D4D4D4',
                width: 80,
                height: 80,
                borderRadius: 50
              }}>
                <BillOfLadingIconFile sx={urlBlCopia ? { fontSize: '48px' } : { fontSize: 48, color: '#979797' }} />
              </Box>
              <Typography mb={1} textAlign={'center'}>
                Copia
              </Typography>
              <Grid container gap={1} justifyContent={'center'}>
                <Button
                  name='BL Copia'
                  onClick={() => handleChangeShowDocument('BL Copia')}
                  variant="contained"
                  endIcon={urlBlCopia ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  disabled={!urlBlCopia}
                >
                  {urlBlCopia ? 'Ver' : 'No Disponible'}
                </Button>

                {urlBlCopia &&
                  <IconButton
                    color="error"
                    children={<DeleteIcon />}
                    onClick={() => consultarEliminacionBL('BL Copia')}
                  />
                }
              </Grid>
            </Grid>

            {/* Original */}
            <Grid item xs={3} justifyContent='center' textAlign={'center'}>
              <Box mb={1} sx={{
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: urlBlOriginal ? '#FFC107' : '#D4D4D4',
                width: 80,
                height: 80,
                borderRadius: 50
              }}>
                <BillOfLadingIconFile sx={urlBlOriginal ? { fontSize: '48px' } : { fontSize: 48, color: '#979797' }} />
              </Box>

              <Typography mb={1} textAlign={'center'}>
                Original
              </Typography>

              <Grid container gap={1} justifyContent={'center'}>
                <Button
                  name='BL Original'
                  onClick={() => handleChangeShowDocument('BL Original')}
                  variant="contained"
                  endIcon={urlBlOriginal ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  disabled={!urlBlOriginal}
                >
                  {urlBlOriginal ? 'Ver' : 'No Disponible'}
                </Button>

                {urlBlOriginal &&
                  <IconButton
                    color="error"
                    children={<DeleteIcon />}
                    onClick={() => consultarEliminacionBL('BL Original')}
                  />
                }
              </Grid>
            </Grid>


            {/* Corregido */}
            <Grid item xs={3} justifyContent='center' textAlign={'center'}>
              <Box mb={1} sx={{
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: urlBlCorregido ? '#4582F0' : '#D4D4D4',
                width: 80,
                height: 80,
                borderRadius: 50
              }}>
                <BillOfLadingIconFile sx={urlBlCorregido ? { fontSize: '48px' } : { fontSize: 48, color: '#979797' }} />
              </Box>

              <Typography mb={1} textAlign={'center'}>
                Corregido
              </Typography>

              <Grid container gap={1} justifyContent={'center'}>
                <Button
                  name='BL Corregido'
                  onClick={() => handleChangeShowDocument('BL Corregido')}
                  variant="contained"
                  endIcon={urlBlCorregido ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  disabled={!urlBlCorregido}
                >
                  {urlBlCorregido ? 'Ver' : 'No Disponible'}
                </Button>

                {urlBlCorregido &&
                  <IconButton
                    color="error"
                    children={<DeleteIcon />}
                    onClick={() => consultarEliminacionBL('BL Corregido')}
                  />
                }
              </Grid>
            </Grid>

            {/* Endoso */}
            <Grid item xs={3} justifyContent='center' textAlign={'center'}>
              <Box mb={1} sx={{
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: urlBlEndoso ? '#9A4EAE' : '#D4D4D4',
                width: 80,
                height: 80,
                borderRadius: 50
              }}>
                <BillOfLadingIconFile sx={urlBlEndoso ? { fontSize: '48px' } : { fontSize: 48, color: '#979797' }} />
              </Box>

              <Typography mb={1} textAlign={'center'}>
                Endoso
              </Typography>

              <Grid container gap={1} justifyContent={'center'}>
                <Button
                  name='BL Endoso'
                  onClick={() => handleChangeShowDocument('BL Endoso')}
                  variant="contained"
                  endIcon={urlBlEndoso ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  disabled={!urlBlEndoso}
                >
                  {urlBlEndoso ? 'Ver' : 'No Disponible'}
                </Button>

                {urlBlEndoso &&
                  <IconButton
                    color="error"
                    children={<DeleteIcon />}
                    onClick={() => consultarEliminacionBL('BL Endoso')}
                  />
                }
              </Grid>
            </Grid>

            {/* Canjeado */}
            <Grid item xs={3} justifyContent='center' textAlign={'center'}>
              <Box mb={1} sx={{
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: urlBlCanjeado ? '#00AB55' : '#D4D4D4',
                width: 80,
                height: 80,
                borderRadius: 50
              }}>
                <BillOfLadingIconFile sx={urlBlCanjeado ? { fontSize: '48px' } : { fontSize: 48, color: '#979797' }} />
              </Box>

              <Typography mb={1} textAlign={'center'}>
                Canjeado
              </Typography>

              <Grid container gap={1} justifyContent={'center'}>
                <Button
                  name='BL Canjeado'
                  onClick={() => handleChangeShowDocument('BL Canjeado')}
                  variant="contained"
                  endIcon={urlBlCanjeado ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  disabled={!urlBlCanjeado}
                >
                  {urlBlCanjeado ? 'Ver' : 'No Disponible'}
                </Button>

                {urlBlCanjeado &&
                  <IconButton
                    color="error"
                    children={<DeleteIcon />}
                    onClick={() => consultarEliminacionBL('BL Canjeado')}
                  />
                }
              </Grid>
            </Grid>
          </Grid>

          <Divider />

          <Grid container mt={2} gap={3} alignContent='center' flexWrap={'nowrap'} justifyContent='space-between'>

            <Grid item xs='auto' {...getRootProps()} alignSelf='center'>
              <input {...getInputProps()} />
              <Button endIcon={<UploadFileIcon />} variant="contained">
                Agregar BL
              </Button>
            </Grid>

            {/* Nuevo botón Subir sin acción aún */}
            {/* Tu botón que abre el modal */}
            <Button
              variant="contained"
              color="secondary"
              onClick={() => setOpenModalMail(true)}
              disabled={
                !Array.isArray(despacho.documentos_bl) ||
                !despacho.documentos_bl.some(doc =>
                  [
                    'BL Corregido',
                    'BL Endoso',
                    'BL Canjeado'
                  ].includes(doc.titulo)
                )
              }
            >
              Enviar BL a Recepcion
            </Button>


            {/* El modal */}
            <ModalMail
              open={openModalMail}
              onClose={() => setOpenModalMail(false)}
              numeroDespacho={despacho.numero_despacho}
              docs={despacho.documentos_bl}
            />
            <Grid item xs={7}>
              {
                acceptedFileItems &&
                <List>
                  {acceptedFileItems}
                </List>
              }
            </Grid>

            {
              archivos && archivos?.length > 0 &&
              <Grid item xs='auto' justifyContent={'flex-end'} alignSelf='center'>
                <Button fullWidth variant="contained" onClick={() => handleSubmitArchivo()}>
                  Subir
                </Button>
              </Grid>
            }

          </Grid>


        </Box>
      </Modal>
    </>
  )
}


const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '60%',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 3,
  borderRadius: '10px'
};
