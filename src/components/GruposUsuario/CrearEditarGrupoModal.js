'use client';

import { useEffect, useState } from 'react';

import {
  Autocomplete,
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  Modal,
  TextField,
  Typography
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import Swal from 'sweetalert2';

import { getUsuariosGrupo } from '@/api';
import TokenValidator from '@/components/TokenValidator';
import LightTooltipComponent from '@/components/Tooltip/LightTooltip';
import clienteAxiosCloud from '@/config/axiosCloud';
import { timedSwal } from '@/helpers/swalHelpers';

const styleBox = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '40vw',
  minHeight: '60vh',
  maxHeight: '80vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: '8px',
  p: 2
};

const grupoInicial = {
  nombre: '',
  descripcion: '',
  vigencia: true
};

const CrearEditarGrupoModal = ({ data, titulo, fetchData }) => {
  const [open, setOpen] = useState(false);
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [usuariosAsociados, setUsuariosAsociados] = useState([]);
  const [grupo, setGrupo] = useState(grupoInicial);

  useEffect(() => {
    if (!open) return;

    obtenerUsuarios();

    if (data) {
      if (data.usuarios?.length > 0) {
        setUsuariosAsociados(
          data.usuarios.map((item) => ({
            ...item,
            id: item.id_us || item.id
          }))
        );
      } else {
        setUsuariosAsociados([]);
      }

      setGrupo({
        nombre: data.nombre || '',
        descripcion: data.descripcion || '',
        vigencia: data.vigencia
      });
    } else {
      setGrupo(grupoInicial);
      setUsuariosAsociados([]);
    }
  }, [open, data]);

  async function obtenerUsuarios() {
    try {
      const dataUsuarios = await getUsuariosGrupo();
      if (Array.isArray(dataUsuarios)) {
        setUsuarios(dataUsuarios);
      }
    } catch (error) {
      console.error(error);
    }
  }

  function agregarUsuario() {
    const idSeleccionado = usuarioSeleccionado?.id || usuarioSeleccionado?._id;

    if (!idSeleccionado) return;

    if (!usuariosAsociados.some((item) => (item.id || item._id) === idSeleccionado)) {
      setUsuariosAsociados([
        ...usuariosAsociados,
        { ...usuarioSeleccionado, id: idSeleccionado }
      ]);
    }
  }

  function quitarUsuarioDelListado(id) {
    if (id) {
      setUsuariosAsociados(
        usuariosAsociados.filter((el) => (el.id || el._id) !== id)
      );
    }
  }

  const validarInputs = () => {
    if (!grupo.nombre) {
      Swal.fire({
        icon: 'warning',
        title: 'Falta Información',
        text: 'El campo nombre es obligatorio.'
      });
      return false;
    }

    return true;
  };

  const handleChange = (event) => {
    setGrupo({ ...grupo, [event.target.name]: event.target.value });
  };

  const handleChangeAutocomplete = (value) => {
    setUsuarioSeleccionado(value);
  };

  const onSubmit = async () => {
    if (!validarInputs()) return;

    const users = usuariosAsociados.map((item) => item.id || item._id);

    if (titulo === 'Editar Grupo') {
      try {
        const response = await clienteAxiosCloud.put('/grupos_usuarios/grupo', {
          id: data?._id,
          nombre: grupo.nombre,
          descripcion: grupo.descripcion,
          vigencia: grupo.vigencia,
          usuarios: users
        });

        if (response.status === 200) {
          Swal.fire({
            icon: 'success',
            title: 'Grupo Modificado',
            text: 'Se han guardado los cambios realizados al grupo.'
          }).then((result) => {
            if (result) {
              fetchData();
              cerrarModal();
            }
          });
        } else {
          timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
        }
      } catch (error) {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }

      return;
    }

    try {
      const response = await clienteAxiosCloud.post('/grupos_usuarios/crear_grupo', {
        nombre: grupo.nombre,
        descripcion: grupo.descripcion,
        vigencia: true,
        usuarios: users
      });

      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Grupo Creado',
          text: 'Se ha creado el grupo con éxito.'
        }).then((result) => {
          if (result) {
            fetchData();
            cerrarModal();
          }
        });
      } else {
        timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
      }
    } catch (error) {
      timedSwal('error', 'Ocurrió un error', 'Por favor reintenta.');
    }
  };

  function cerrarModal() {
    setGrupo(grupoInicial);
    setUsuariosAsociados([]);
    setUsuarioSeleccionado(null);
    setOpen(false);
  }

  return (
    <>
      <TokenValidator />
      {titulo === 'Crear Grupo' ? (
        <Button
          sx={{ mr: 2 }}
          variant="contained"
          endIcon={<PersonRoundedIcon />}
          onClick={() => setOpen(true)}
        >
          {titulo}
        </Button>
      ) : (
        <Button
          sx={{ mr: 2 }}
          variant="outlined"
          endIcon={<PersonRoundedIcon />}
          onClick={() => setOpen(true)}
          disabled={!data?.vigencia}
        >
          {titulo}
        </Button>
      )}
      <Modal open={open} onClose={cerrarModal}>
        <Box sx={styleBox}>
          <Grid container sx={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <Grid item xs={11} sx={{ my: 1 }}>
              <Typography color="#00ab55" variant="h5">
                {data ? 'Editar Grupo' : 'Crear Grupo'}
              </Typography>
            </Grid>
            <Grid item xs={1}>
              <IconButton onClick={cerrarModal} aria-label="Cerrar">
                <CloseRoundedIcon />
              </IconButton>
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Nombre</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="text"
                size="small"
                fullWidth
                name="nombre"
                value={grupo.nombre}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={4} mt={2}>
              <Typography fontSize={14}>Descripción</Typography>
            </Grid>
            <Grid item xs={8} mt={2} sx={{ textAlign: 'right' }}>
              <TextField
                type="text"
                size="small"
                fullWidth
                name="descripcion"
                value={grupo.descripcion}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} sx={{ my: 2 }}>
              <Divider sx={{ my: 1 }} />
            </Grid>

            <Grid item xs={4}>
              <Typography fontSize={14}>Añadir Usuario</Typography>
            </Grid>
            <Grid item xs={7} sx={{ textAlign: 'right' }}>
              <Autocomplete
                sx={{ borderRadius: '10px' }}
                id="auto-complete-usuarios"
                style={{ width: '100%' }}
                options={usuarios}
                value={usuarioSeleccionado}
                getOptionLabel={(option) => option?.nom_completo || ''}
                isOptionEqualToValue={(option, value) =>
                  (option?.id || option?._id) === (value?.id || value?._id)
                }
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" size="small" />
                )}
                onChange={(_, value) => handleChangeAutocomplete(value)}
              />
            </Grid>
            <Grid item xs={1}>
              <LightTooltipComponent
                title="Añadir usuario a lista de asociados"
                placement="top"
              >
                <IconButton onClick={agregarUsuario} aria-label="Añadir usuario">
                  <AddCircleIcon />
                </IconButton>
              </LightTooltipComponent>
            </Grid>

            {usuariosAsociados.length > 0 && (
              <Grid item xs={12} sx={{ mt: 2 }}>
                {usuariosAsociados.map((usuario, index) => (
                  <Grid
                    container
                    key={`${usuario.id || usuario._id || index}`}
                    sx={{ backgroundColor: '#cceedd', borderRadius: '8px', mt: 0.5 }}
                  >
                    <Grid
                      item
                      xs={11}
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                    >
                      <Typography fontSize={14}>
                        {usuario.nombres} {usuario.apellidos}
                      </Typography>
                    </Grid>
                    <Grid item xs={1}>
                      <LightTooltipComponent
                        title="Quitar usuario de la lista de asociados"
                        placement="top"
                      >
                        <IconButton
                          onClick={() =>
                            quitarUsuarioDelListado(usuario.id || usuario._id)
                          }
                          aria-label="Quitar usuario"
                        >
                          <RemoveCircleIcon />
                        </IconButton>
                      </LightTooltipComponent>
                    </Grid>
                  </Grid>
                ))}
              </Grid>
            )}

            <Grid item xs={12} mt={4} textAlign="center">
              <Button variant="contained" onClick={onSubmit}>
                Guardar
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </>
  );
};

export default CrearEditarGrupoModal;
