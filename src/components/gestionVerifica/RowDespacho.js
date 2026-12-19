"use client";

/* eslint-disable react-hooks/exhaustive-deps */
import { Chip, Collapse, IconButton, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
import MoreVert from '@mui/icons-material/MoreVert';
import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import iconAvion from '@/icons/aircraft.svg';
import iconBarco from '@/icons/ship.svg';
import iconCamion from '@/icons/truck.svg';
import { formateoFecha } from '@/utils/formateoFecha';
import { GetPrioridad } from '@/utils/getPrioridad';
import { LightTooltip } from '@/views/MiGestionViewV2';
// import ModalApuntes from '../controller/ModalApuntes';
import ProgresoCarpetaEjecutivo from '../despachoEjecutivo/progresoCarpeta';

const pendiente = { backgroundColor: '#d4d5d7', color: '#637381', fontWeight: 'bold' }
const aprobada = { backgroundColor: '#cceedd', color: '#00AB55', fontWeight: 'bold' }

const RowDespacho = ({ despacho, viewOnly }) => {

    const [despachoProps, setDespacho] = useState({
        fecha_eta: new Date(),
        despachoIcon: undefined,
        classChip: undefined,
        prioridad: undefined,
    })

    const [open, setOpen] = useState(false);
    const [aprobado, setAprobado] = useState(false)

    useEffect(() => {
        if (despacho) {
            let despachoIcon;
            let ejecutivo;
            const fecha_eta = formateoFecha(despacho?.fecha_eta_final);
            if (despacho.tipo_aduana) {
                const aduana = despacho.tipo_aduana;

                despachoIcon = aduana.toLowerCase().includes('marÃ­') ? iconBarco
                    : aduana.toLowerCase().includes('aer') ? iconAvion
                        : iconCamion;
            }

            if (despacho.ejecutivo) {
                ejecutivo = `${despacho.ejecutivo.nombres}`
            }
            if (Array.isArray(despacho.documentos) && despacho.documentos[7] && despacho.documentos[7].url) {
                setAprobado(true);
            }
            else setAprobado(false);
            setDespacho({ despachoIcon, fecha_eta, ejecutivo })
        }
    }, [despacho])

    const { prioridad, class: classChip } = GetPrioridad(despacho.urgencia);

    let sx = { fontSize: { xs: '12px', lg: '14px' }, border: '2px solid #f4f6f8', borderRight: '0px' };

    return (
        <>
            <div style={{ marginBottom: '10px' }} />
            <TableRow hover onClick={() => setOpen(!open)} >
                <TableCell sx={{ ...sx, fontWeight: "bold" }} >
                    {despacho.numero_despacho}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    {despacho.nombreCliente}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    <img
                        style={{ display: 'inline', marginRight: '10px' }}
                        src={despachoProps.despachoIcon} display="inline" width="20px" alt="icono barco"
                    />
                    {despacho?.aduana?.nombre}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    <Tooltip
                        title={
                            <>
                                Fecha SIGAD: {formateoFecha(despacho.fecha_estimada_arribo)}<br />
                                Fecha Aduana: {formateoFecha(despacho.fecha_estimada_arribo_aduana)}<br />
                                Fecha AceptaciÃ³n: {formateoFecha(despacho.fecha_aceptacion_din)}
                            </>
                        }
                    >
                        <Typography>
                            {despacho?.fecha_eta_final ? formateoFecha(despacho.fecha_eta_final) : 'Sin Fecha'}
                        </Typography>
                    </Tooltip>
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    <Chip className={classChip} label={prioridad} />
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    <Chip
                        variant="filled"
                        sx={aprobado === true ? { ...aprobada, minWidth: '87px' } : { ...pendiente, minWidth: '87px' }}
                        label={aprobado === true ? 'Aprobado' : 'Pendiente'}
                    />
                </TableCell>

                {!viewOnly &&
                    <TableCell sx={{ ...sx, borderRight: '2px solid #f4f6f8', borderLeft: 0 }}>
                        null
                        <LightTooltip title="Ver Detalle" placement="top" >
                            <IconButton component={Link} to={`/despacho-verifica/${despacho.numero_despacho}`} aria-label="expand row" size="small" >
                                <MoreVert />
                            </IconButton>
                        </LightTooltip>
                    </TableCell>
                }
            </TableRow>

            <TableRow>
                <TableCell sx={open === true && { borderBottom: '2px solid #f4f6f8' }} style={{ padding: 0 }} colSpan={12}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <ProgresoCarpetaEjecutivo despacho={despacho} viewOnly esVerifica />
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    )
}

export default RowDespacho;






