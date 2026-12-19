'use client';

import React, { useEffect, useState } from 'react';
import {
    Modal,
    Box,
    Typography,
    IconButton,
    Grid,
    TextField,
    Button,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Chip,
    CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import Swal from 'sweetalert2';
import { timedSwal } from '@/helpers/swalHelpers';
import { cloudEndpoint } from '@/config/axios';

import useGetGrupos from '@/hooks/api/grupos/useGetGrupos';
import useGetRecepcionResponsables from '@/hooks/api/home/useGetRecepcionResponsables';

const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 400,
    bgcolor: "background.paper",
    boxShadow: 24,
    p: 3,
    borderRadius: "10px",
};

export default function ModalMail({ open, onClose, numeroDespacho, docs }) {
    const [recepcionistasSeleccionados, setRecepcionistasSeleccionados] = useState([]);
    const [grupoSeleccionado, setGrupoSeleccionado] = useState([]);
    const [correoInput, setCorreoInput] = useState("");
    const [correoAdicional, setCorreoAdicional] = useState([]);
    const [observacion, setObservacion] = useState("");
    const [loadingEnvio, setLoadingEnvio] = useState(false);

    const {
        data: recepcionistas,
        isFetching: loadingRecepcionistas,
        error: errorRecep,
        fetchData: fetchRecepcionistas,
    } = useGetRecepcionResponsables();

    const {
        data: grupos,
        loading: loadingGrupos,
        error: errorGrupos,
        fetchData: fetchGrupos,
    } = useGetGrupos({});

    const { _id, email } = JSON.parse(localStorage.UserLogged);
    const nombreUsuarioLogeado = `${_id}`;

    useEffect(() => {
        if (open) {
            fetchRecepcionistas();
            fetchGrupos();
        }
    }, [open]);

    const handleGrupoToggle = (id) => {
        setGrupoSeleccionado((prev) =>
            prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
        );
    };

    const handleRecepcionistaToggle = (id) => {
        setRecepcionistasSeleccionados((prev) =>
            prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
        );
    };

    const handleCorreoKeyDown = (e) => {
        if (e.key === "Enter" && correoInput.trim() !== "") {
            e.preventDefault();
            const correo = correoInput.trim();
            if (esEmailValido(correo) && !correoAdicional.includes(correo)) {
                setCorreoAdicional([...correoAdicional, correo]);
                setCorreoInput("");
            }
        }
    };

    const esEmailValido = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    const eliminarCorreo = (correo) => {
        setCorreoAdicional(correoAdicional.filter((c) => c !== correo));
    };

    const handleEnviar = async () => {
        setLoadingEnvio(true);
        try {
            const solicitud = {
                numero_despacho: [numeroDespacho],
                documentos: docs,
                usuario_responsable: recepcionistasSeleccionados,
                grupo_cc: grupoSeleccionado,
                usuario: nombreUsuarioLogeado,
                correo_alternativo: correoAdicional,
                observacion: observacion,
            };

            const response = await fetch(cloudEndpoint('/carpeta_digital/enviar_bl'), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(solicitud),
            });

            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'Perfecto',
                    text: 'Documentos enviados satisfactoriamente',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true
                }).then((respuesta) => {
                    if (respuesta) {
                        onClose();
                        limpiarFormulario();
                    }
                });
            } else {
                timedSwal("error", "Ocurrió un error", "Ocurrió un error al enviar los documentos, por favor reintenta.");
            }
        } catch (error) {
            console.error(error);
            timedSwal("error", "Error de red", "No se pudo conectar al servidor.");
        } finally {
            setLoadingEnvio(false);
        }
    };

    const limpiarFormulario = () => {
        setRecepcionistasSeleccionados([]);
        setGrupoSeleccionado([]);
        setCorreoAdicional([]);
        setCorreoInput("");
        setObservacion("");
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={style}>
                <Grid container justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="h2" fontWeight="bold">
                        FORMULARIO DE ENVÍO
                    </Typography>
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Grid>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    CC: {email || 'No disponible'}
                </Typography>
                {(loadingRecepcionistas || loadingGrupos) ? (
                    <Box display="flex" justifyContent="center" my={4}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {/* Recepcionistas */}
                        <FormControl fullWidth margin="normal">
                            <InputLabel id="recepcionista-label">Recepcionistas</InputLabel>
                            <Select
                                labelId="recepcionista-label"
                                multiple
                                value={recepcionistasSeleccionados}
                                label="Recepcionistas"
                                onChange={(e) => setRecepcionistasSeleccionados(e.target.value)}
                                renderValue={(selected) => (
                                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                        {selected.map((id) => {
                                            const r = recepcionistas.find((r) => r.id === id);
                                            return (
                                                <Chip
                                                    key={id}
                                                    label={r ? r.label : id}
                                                    onClick={() => handleRecepcionistaToggle(id)}
                                                />
                                            );
                                        })}
                                    </Box>
                                )}
                            >
                                {recepcionistas?.map((r) => (
                                    <MenuItem key={r.id} value={r.id}>
                                        {r.label}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errorRecep && (
                                <Typography color="error">Error al cargar recepcionistas</Typography>
                            )}
                        </FormControl>

                        {/* Grupos */}
                        <FormControl fullWidth margin="normal">
                            <InputLabel id="grupo-label">Grupos</InputLabel>
                            <Select
                                labelId="grupo-label"
                                multiple
                                value={grupoSeleccionado}
                                onChange={(e) => setGrupoSeleccionado(e.target.value)}
                                renderValue={(selected) => (
                                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                        {selected.map((id) => {
                                            const grupo = grupos.find((g) => g._id === id);
                                            return (
                                                <Chip
                                                    key={id}
                                                    label={grupo ? grupo.nombre : id}
                                                    onClick={() => handleGrupoToggle(id)}
                                                />
                                            );
                                        })}
                                    </Box>
                                )}
                            >
                                {grupos?.map((g) => (
                                    <MenuItem key={g._id} value={g._id}>
                                        {g.nombre}
                                    </MenuItem>
                                ))}
                            </Select>
                            {errorGrupos && (
                                <Typography color="error">Error al cargar grupos</Typography>
                            )}
                        </FormControl>

                        {/* Correo adicional */}
                        <FormControl fullWidth margin="normal">
                            <TextField
                                label="Correo adicional"
                                value={correoInput}
                                onChange={(e) => setCorreoInput(e.target.value)}
                                onKeyDown={handleCorreoKeyDown}
                                placeholder="correo@ejemplo.com + Enter"
                            />
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
                                {correoAdicional.map((correo, index) => (
                                    <Chip
                                        key={index}
                                        label={correo}
                                        onDelete={() => eliminarCorreo(correo)}
                                    />
                                ))}
                            </Box>
                        </FormControl>

                        {/* Observación */}
                        <TextField
                            label="Observación"
                            fullWidth
                            margin="normal"
                            multiline
                            minRows={3}
                            value={observacion}
                            onChange={(e) => setObservacion(e.target.value)}
                            placeholder="Escribe alguna observación..."
                        />

                        {/* Botón enviar */}
                        <Button
                            variant="contained"
                            color="primary"
                            fullWidth
                            sx={{ mt: 2 }}
                            onClick={handleEnviar}
                            disabled={loadingEnvio || recepcionistasSeleccionados.length === 0}
                        >
                            {loadingEnvio ? "Enviando..." : "Enviar"}
                        </Button>
                    </>
                )}
            </Box>
        </Modal>
    );
}
