"use client";


import tenant from '@/tenants';
//React
import { Fragment, useEffect, useState } from 'react';

//Mui
import { Box, Alert, Accordion, AccordionDetails, AccordionSummary, Button, Grid, IconButton, Modal, Snackbar, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import RemoveIcon from '@mui/icons-material/Remove';
import BackupIcon from '@mui/icons-material/Backup';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

//Componentes
import { GreyInputSigat } from '@/views/MiGestionViewV2';
import { ProgresoCircular } from '../circularProgress';
// ModalNotificar no migrado en Fase 6
import ModalHistorialExpo from './ModalHistorialExpo';

//Complementos
import PropTypes from 'prop-types';
import SubirArchivoExpo from '../despachoEjecutivo/subirArchivoExpo';
import Swal from 'sweetalert2';
import clienteAxiosCloud from '@/config/axiosCloud';
import { timedSwal } from '@/helpers/swalHelpers';

const acciones = [
  { name: 'Ver', columns: 1 },
  { name: 'Borrar', columns: 1 },
  { name: 'Subido Por', columns: 3 },
  { name: 'Fecha', columns: 3 },
  // { name: 'Original', columns: 1 },
  // { name: 'Copia', columns: 1 }
]
const accionesExtra = ['Ver', 'Original', 'Copia', 'Editar', 'Borrar'];

const docExtra = {
  titulo: undefined,
  orden: undefined,
  base: false,
  original: undefined,
  url: undefined,
  sinSubir: true,
};

/**
 * Componente Carpeta digital, la cual sirve tanto como para visualizar documentos y subirlos.
 * @param {object} despacho al cual se leeran/subiran documentos.
 * @param {bool} viewOnly para especificar si solo sera para visualizar documentos.
 * @param {bool} esController para especificar si el usuario sera controller.
 * @param {bool} notificar para activar el boton de notificar.
 * @param {bool} esVerifica para especificar si el usuario sera verifica.
 */


const ProgresoCarpetaEjecutivo = ({
  despacho,
  viewOnly,
  notificar,
  esVerifica,
  arrayDocumentos,
  onClose,
  despachosExtras,
  setDespachosExtras,
  cantidadDocumentos,
  fetchData
}) => {

  const [error, setError] = useState(false);
  const [subirArchivo, setSubirArchivo] = useState(false);
  const [enviarArchivos, setEnviarArchivos] = useState(false);
  const [bool, setBool] = useState(false);
  const [documentos, setDocumentos] = useState([])
  const [documentosExtra, setDocExtras] = useState([]);

  const [dinDocument, setDinDocument] = useState(despacho?.documento_Din?.url ?? undefined);

  // const porcentaje = 14 * [...documentos].slice(0, 7).filter(d => d.url).length;
  const porcentaje = 14 * [...documentos].filter(d => d.url).length;
  const usuarioLogeado = JSON.parse(localStorage.UserLogged)
  const nombreUsuarioLogeado = `${usuarioLogeado._id}`


  useEffect(() => {
    if (arrayDocumentos && Array.isArray(arrayDocumentos)) {
      let docs = arrayDocumentos.filter((doc)=> doc.base === true);
      let extras = arrayDocumentos.filter((doc)=> doc.base !== true);
      // let docs = [...arrayDocumentos].slice(0, 7);
      // let extras = [...arrayDocumentos].slice(7, arrayDocumentos.length);
      setDocumentos(docs);
      setDocExtras(extras);
    }
  }, [])


  const handleShowDocumento = (url) => {
    if (url) {
      let name_url = url.split('/o/').pop().split('?').shift();
      let vizualizar_url = `${tenant.storage.documentsBaseUrl}/${name_url}`
      window.open(vizualizar_url, '_blank').focus();

      setError(false);
    }
    else {
      setError(true);
    }
  }

  const handleDeleteDocumento = (id) => {
    if (id) {
      Swal.fire({
        icon: 'warning',
        title: 'Â¿EstÃ¡ seguro?',
        text: 'No podrÃ¡ recuperar el documento seleccionado.',
        confirmButtonText: 'Borrar',
        confirmButtonColor: '#00AB55',
        showCancelButton: true,
        cancelButtonText: 'Cancelar',
      }).then(async (respuesta) => {
        if (respuesta.isConfirmed) {
          try {          
            const objPostDocumento = { 
              numero_despacho: despacho.numero_despacho,
              id_documento: id,
              id_usuario: nombreUsuarioLogeado
            }
            const response = await clienteAxiosCloud.delete('/despachos_export', {data: objPostDocumento});
            if (response.status === 200)
              Swal.fire({
                icon: 'warning',
                title: 'Eliminar Documento',
                text: 'Haz eliminado el documento seleccionado.'
              }).then((result) => {
                  if (result){
                    let docs = [...documentos]
                    docs = docs.map((item) => item._id === id ? {...item, url: undefined} : {...item})
                    setDocumentos(docs)
                  }
              })
            else
              timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
        } catch (error) {
            console.log("ðŸš€ -> handleDeleteDocumento -> error:", error)
            timedSwal('error', 'OcurrÃ­o un error', 'Por favor reintenta.');
        }
        }
      });
    }
  }

  const agregarDocExtra = () => {
    let newDE = [...documentosExtra];
    newDE.push({ ...docExtra });

    setDocExtras(newDE)
  }


  const handleChangeExtra = (index, value) => {
    documentosExtra[index].titulo = value;
    setBool(!bool)
  }


  const handleShowEditar = (index) => {
    documentosExtra[index].editar = true;
    setBool(!bool)
  }


  const handleBorrar = (index) => {
    let newDE = [...documentosExtra].filter((doc, i) => i !== index);
    setDocExtras(newDE);
  }


  const sinArchivo = (url) => {
    if (!url || url.length < 1) return { boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px", opacity: 0.5 };
    else return { boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }
  }

  return (
    <>
      <Grid container pb={2} >
        <Grid display='flex' alignItems='center' item xs={11} mb={1}>
          <Typography sx={{ fontSize: '1rem' }} color='#000000'>Despacho <b>{despacho.numero_despacho}</b></Typography>
        </Grid>
        <Grid item xs={1} display='flex' justifyContent='flex-end' pb={2}>
          <IconButton onClick={() => onClose(false)}>
            <CloseIcon />
          </IconButton>
        </Grid>

        <Grid item xs={12} md={6} >
          <Grid container>
            <Grid item xs={12} sm={4} align="center" sx={{ pr: { xs: 0, sm: 2 } }}>
              {/* PROGRESO */}
              <ProgresoCircular value={porcentaje >= 98 ? 100 : porcentaje} size="9rem">
                <Typography align='center' sx={{ fontSize: '2rem!important', paddingBottom: '20px' }}>
                  <span style={{ color: "#637381", fontSize: "1rem" }}>
                    Total
                  </span>
                  <br />
                  {/* {[...documentos].slice(0, 7).filter(d => d.url).length}/7 */}
                  {[...documentos].filter(d => d.url).length}/7
                </Typography>
              </ProgresoCircular>

              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column', mt: 3 }}>
                {
                  !viewOnly &&
                  <Button variant="contained" fullWidth color="primary" onClick={() => setSubirArchivo(true)}>
                    Subir
                    <BackupIcon sx={{ ml: 2 }} />
                  </Button>
                }

                {arrayDocumentos?.length > 0 && <ModalHistorialExpo arrayDocumentos={arrayDocumentos} />}

                {null}

                {
                  !viewOnly && documentos?.filter(d => d.url).length > 0 && 
                  <Button variant="contained" fullWidth color="primary" onClick={() => setEnviarArchivos(true)}>
                    Enviar documentos
                  </Button>
                }
              </Box>
            </Grid>

            <Grid item xs={12} sm={8} sx={{ mt: { xs: 4, sm: 0 } }}>
              {/* {
                (documentos[7] && documentos[7].url) || esVerifica &&
                <>
                  <Grid container >
                    <Grid xs={12} item>
                      <Typography sx={{ fontSize: '1rem' }} color='#00AB55'>Documento DIN</Typography>
                    </Grid>
                    <Grid item xs={6} />
                    {acciones.map(accion =>
                      <Grid item xs={accion.columns} key={accion} my="auto" align="center">
                        <Typography sx={{ fontSize: '11px!important' }}>{accion.nombre}</Typography>
                      </Grid>
                    )}
                  </Grid>

                  <Grid container mt={1} mb={2}>
                    <Grid item my="auto" xs={6} key={documentos[7]?.titulo}>
                      <Typography sx={{ fontSize: '12px' }}>{documentos[7]?.titulo}</Typography>
                    </Grid>

                    <Grid item my="auto" xs={2} align="center">
                      <IconButton sx={{ ...sinArchivo(documentos[7]?.url) }} onClick={() => handleShowDocumento(documentos[7].url)}>
                        <VisibilityIcon style={{ fontSize: '20px' }} />
                      </IconButton>
                    </Grid>
                    <Grid item xs={2} align="center">
                      <IconButton sx={{ backgroundColor: documentos[7]?.original === true ? "rgba(0, 171, 85, 0,2)!important" : "rgba(33, 43, 54, 0,2)!important" }}>
                        {documentos[7]?.original === true ?
                          <CheckIcon style={{ fontSize: '20px', color: '#00AB55' }} />
                          :
                          <RemoveIcon style={{ fontSize: '20px' }} />
                        }

                      </IconButton>
                    </Grid>
                    <Grid item xs={2} align="center">
                      <IconButton sx={{ backgroundColor: documentos[7]?.original === false && documentos[7]?.sinSubir === false ? "rgba(0, 171, 85, 0,2)" : "rgba(33, 43, 54, 0,2)" }}>
                        {documentos[7]?.original === false && documentos[7]?.url ?
                          <CheckIcon style={{ fontSize: '20px', color: '#00AB55' }} />
                          :
                          <RemoveIcon style={{ fontSize: '20px' }} />
                        }
                      </IconButton>
                    </Grid>
                  </Grid>
                </>
              } */}

              <Typography sx={{ fontSize: '1rem' }} color='#00AB55'>Documentos Base</Typography>

              <Grid container >
                <Grid item xs={4} />
                {
                  acciones.map(accion =>
                    <Grid item xs={accion.columns} key={accion.name} my="auto" align="center">
                      <Typography sx={{ fontSize: '11px!important' }}>{accion.name}</Typography>
                    </Grid>
                  )
                }
              </Grid>

              <Grid container mt={1}>
                {[...documentos].map((doc, index) =>
                // {[...documentos].slice(0, 7).map((doc, index) =>
                  <Fragment key={index}>
                    <Grid item my="auto" xs={4} key={doc.titulo}>
                      <Typography sx={{ fontSize: '12px' }}>{doc.titulo}</Typography>
                    </Grid>

                    <Grid item my="auto" xs={1} align="center">
                      <IconButton sx={{ ...sinArchivo(doc.url) }} onClick={() => handleShowDocumento(doc.url)}>
                        <VisibilityIcon style={{ fontSize: '20px' }} />
                      </IconButton>
                    </Grid>

                    <Grid item my="auto" xs={1} align="center">
                      <IconButton sx={{ ...sinArchivo(doc.url) }} onClick={() => handleDeleteDocumento(doc._id)} disabled={doc.url ? false : true}>
                        <DeleteIcon style={{ fontSize: '20px' }} />
                      </IconButton>
                    </Grid>

                    <Grid item xs={3}>
                      <Typography fontSize="12px" color={"#a1abb3"}>{(doc?.usuario_creacion === '' || doc?.usuario_creacion === undefined) ? 'No Disponible' : doc?.usuario_creacion}</Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography fontSize="10px" color="#637381">{doc?.fecha ? doc.fecha.slice(0, 16).replace("T", ' ').replace('-', '/').replace('-', '/') : 'No Disponible'}</Typography>
                    </Grid>

                    {/* <Grid item xs={1} align="center">
                      <IconButton sx={{ backgroundColor: doc.original === true ? "rgba(0, 171, 85, 0,2)!important" : "rgba(33, 43, 54, 0,2)!important" }}>
                        {doc.original === true ?
                          <CheckIcon style={{ fontSize: '20px', color: '#00AB55' }} />
                          :
                          <RemoveIcon style={{ fontSize: '20px' }} />
                        }
                      </IconButton>
                    </Grid>

                    <Grid item xs={1} align="center">
                      <IconButton sx={{ backgroundColor: doc.original === false && doc.sinSubir === false ? "rgba(0, 171, 85, 0,2)" : "rgba(33, 43, 54, 0,2)" }}>
                        {doc.original === false && doc.url ?
                          <CheckIcon style={{ fontSize: '20px', color: '#00AB55' }} />
                          :
                          <RemoveIcon style={{ fontSize: '20px' }} />
                        }
                      </IconButton>
                    </Grid> */}
                  </Fragment>
                )}
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* ADICIONALES */}
        <Grid
          item
          xs={12}
          md={6}
          sx={{ maxHeight: "380px", overflowY: "auto", pl: { xs: 0, sm: 2 }, mt: { xs: 6, md: 0 } }}
        >
          {/* <Accordion defaultExpanded={(despacho && despacho.doc_mandato && despacho.doc_mandato.mandato && despacho.doc_mandato.mandato.documento) ? false : true}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
            > */}

      <Grid container mt={1}>
        <Grid item xs={8} >
          <Typography sx={{ fontSize: '1rem' }} color='#00AB55'>Documentos Adicionales {(documentosExtra.length > 0 || despacho?.documento_despacho || despacho?.documento_desembolso)  ? `(${documentosExtra.length + (despacho?.documento_despacho ? 1 : 0) + (despacho?.documento_desembolso ? 1 : 0)})` : ''}</Typography>
        </Grid>

        {!viewOnly &&
          <Grid item xs={4} align="right">
            <Button variant="contained" onClick={agregarDocExtra}>Agregar</Button>
          </Grid>
        }
      </Grid>
            {/* </AccordionSummary> */}

            {/* <AccordionDetails> */}

              <Grid container>
                <Grid item xs={viewOnly ? 6 : 4} />
                {
                  documentosExtra.length > 0 && !viewOnly && accionesExtra.map(accion =>
                    <Grid item xs={1.6} key={accion} my="auto" align="center">
                      <Typography sx={{ fontSize: '11px!important' }}>{accion}</Typography>
                    </Grid>
                  )
                }

                {
                  documentosExtra.length > 0 && viewOnly && acciones.map(accion =>
                    <Grid item xs={2} key={accion} my="auto" align="center">
                      <Typography sx={{ fontSize: '11px!important' }}>{accion}</Typography>
                    </Grid>
                  )
                }

                {
                  (documentosExtra.length > 0 || despacho?.documento_despacho || despacho?.documento_desembolso)
                    ?
                    <>
                      {documentosExtra.length > 0 && documentosExtra.map((doc, i) =>
                        <Fragment key={i}>
                          <Grid item xs={viewOnly ? 6 : 4} my="auto" key={i}>
                            {doc.url && !doc.editar ?
                              <Typography sx={{ fontSize: { xs: "12px", lg: "14px" } }}>{doc.titulo}</Typography>
                              :
                              <GreyInputSigat value={doc.titulo} onChange={(e) => handleChangeExtra(i, e.target.value)} sx={{ fontSize: { xs: "11px", lg: "14px" }, mb: 0 }} placeholder="Nombre documento" />
                            }
                          </Grid>

                          <Grid item my="auto" xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleShowDocumento(doc.url)}>
                              <VisibilityIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ backgroundColor: doc.original === true ? "rgba(0, 171, 85, 0,2)!important" : "rgba(33, 43, 54, 0,2)!important" }}>
                              {doc.original === true ?
                                <CheckIcon style={{ fontSize: '20px', color: '#00AB55' }} />
                                :
                                <RemoveIcon style={{ fontSize: '20px' }} />
                              }

                            </IconButton>
                          </Grid>
                          <Grid item xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ backgroundColor: doc.original === false && doc.sinSubir === false ? "rgba(0, 171, 85, 0,2)" : "rgba(33, 43, 54, 0,2)" }}>
                              {doc.original === false && doc.url ?
                                <CheckIcon style={{ fontSize: '20px', color: '#00AB55' }} />
                                :
                                <RemoveIcon style={{ fontSize: '20px' }} />
                              }
                            </IconButton>
                          </Grid>
                          <Grid item display={viewOnly && "none"} xs={1.6} my="auto" align="center">
                            <IconButton disabled={!doc.url || doc.editar === true || viewOnly} sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleShowEditar(i)}>
                              <EditIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={1.6} display={viewOnly && "none"} my="auto" align="center">
                            <IconButton disabled={doc.url ? true : false || viewOnly} sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleBorrar(i)}>
                              <DeleteIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                        </Fragment>
                      )
                      }

                      {despacho?.documento_despacho &&
                        <Fragment>
                          <Grid item xs={viewOnly ? 6 : 4} my="auto" >
                            <Typography sx={{ fontSize: { xs: "12px", lg: "14px" } }}>Documento Despacho</Typography>
                          </Grid>

                          <Grid item my="auto" xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleShowDocumento(despacho?.documento_despacho)}>
                              <VisibilityIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ backgroundColor: "rgba(33, 43, 54, 0,2)!important" }}>
                              <RemoveIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ backgroundColor: "rgba(33, 43, 54, 0,2)" }}>
                              <RemoveIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item display={viewOnly && "none"} xs={1.6} my="auto" align="center">
                            <IconButton disabled={true} sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }}>
                              <EditIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={1.6} display={viewOnly && "none"} my="auto" align="center">
                            <IconButton disabled={true} sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }}>
                              <DeleteIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                        </Fragment>
                      }

                      {despacho?.documento_desembolso &&
                        <Fragment>
                          <Grid item xs={viewOnly ? 6 : 4} my="auto" >
                            <Typography sx={{ fontSize: { xs: "12px", lg: "14px" } }}>Documento Desembolso</Typography>
                          </Grid>

                          <Grid item my="auto" xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }} onClick={() => handleShowDocumento(despacho?.documento_desembolso)}>
                              <VisibilityIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ backgroundColor: "rgba(33, 43, 54, 0,2)!important" }}>
                              <RemoveIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={viewOnly ? 2 : 1.6} align="center">
                            <IconButton sx={{ backgroundColor: "rgba(33, 43, 54, 0,2)" }}>
                              <RemoveIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item display={viewOnly && "none"} xs={1.6} my="auto" align="center">
                            <IconButton disabled={true} sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }}>
                              <EditIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                          <Grid item xs={1.6} display={viewOnly && "none"} my="auto" align="center">
                            <IconButton disabled={true} sx={{ boxShadow: "0px 2px 6px #D4D4D4", borderRadius: "6px", padding: "5px" }}>
                              <DeleteIcon style={{ fontSize: '20px' }} />
                            </IconButton>
                          </Grid>
                        </Fragment>
                      }
                    </>
                    :
                    <Grid item xs={12} align="center">
                      <img src={iconVacio} alt="Sin archivos" />
                      <Typography sx={{ mt: 2 }}>AÃºn sin documentaciÃ³n adicional.</Typography>
                    </Grid>

                }

              </Grid>

            {/* </AccordionDetails> */}
          {/* </Accordion> */}

          {
            despacho?.doc_mandato?.mandato?.find(e => e?.tipo == 'exportacion')
              ?
              <Accordion >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                >
                  <Typography sx={{ fontSize: '1rem' }} color='#00AB55'>Documento Mandato</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container>
                    <Grid item xs={6} />


                    <Grid item xs={2} my="auto" align="center">
                      <Typography sx={{ fontSize: '11px!important' }}>Ver</Typography>
                    </Grid>

                    <Grid item xs={6} my="auto">
                      <Typography sx={{ fontSize: { xs: "12px", lg: "14px" } }}>Mandato de exportaciÃ³n</Typography>
                    </Grid>

                    <Grid item my="auto" xs={2} align="center">
                      <IconButton sx={{ boxShadow: '0px 2px 6px #D4D4D4', borderRadius: '6px', padding: '5px' }} onClick={() => handleShowDocumento(despacho?.doc_mandato?.mandato.find(e => e.tipo == 'exportacion').documento)}>
                        <VisibilityIcon style={{ fontSize: '20px' }} />
                      </IconButton>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
              :
              <></>
          }
        </Grid>
      </Grid>

      <Modal open={subirArchivo} onClose={() => setSubirArchivo(false)} BackdropComponent='static'>
        <SubirArchivoExpo
          esVerifica={esVerifica}
          documentos={documentos}
          documentosExtra={documentosExtra}
          setDocExtras={setDocExtras}
          numero_despacho={despacho.numero_despacho}
          setDocumentos={setDocumentos}
          setSubirArchivo={setSubirArchivo}
          setDespachosExtras={setDespachosExtras}
          despachosExtras={despachosExtras}
        />
      </Modal>
      
      {/* <Modal open={enviarArchivos} onClose={() => setEnviarArchivos(false)} BackdropComponent='static'>
        <EnviarArchivos
          // esVerifica={esVerifica}
          documentos={arrayDocumentos}
          // documentosExtra={documentosExtra}
          // setDocExtras={setDocExtras}
          numero_despacho={despacho.numero_despacho}
          // setDocumentos={setDocumentos}
          setEnviarArchivos={setEnviarArchivos}
          // setDespachosExtras={setDespachosExtras}
          // despachosExtras={despachosExtras}
        />
      </Modal> */}

      <Snackbar open={error} autoHideDuration={6000} onClose={() => setError(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setError(false)} severity="error">
          Debes subir un archivo para poder visualizarlo.
        </Alert>
      </Snackbar>
    </>
  );
}

ProgresoCarpetaEjecutivo.propTypes = {

  despacho: PropTypes.object.isRequired,
  viewOnly: PropTypes.bool,
  esController: PropTypes.bool,
  notificar: PropTypes.bool,
  esVerifica: PropTypes.bool
}
export default ProgresoCarpetaEjecutivo;










