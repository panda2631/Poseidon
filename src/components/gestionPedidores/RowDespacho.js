/* eslint-disable react-hooks/exhaustive-deps */
import { Chip, Collapse, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import iconAvion from '@/icons/aircraft.svg';
import iconBarco from '@/icons/ship.svg';
import iconCamion from '@/icons/truck.svg';
import { formateoFecha } from '@/utils/formateoFecha';
import { GetPrioridad } from '@/utils/getPrioridad';
import ProgresoCarpetaEjecutivo from '../despachoEjecutivo/progresoCarpeta';
// import ModalApuntes from '../controller/ModalApuntes';

const RowDespacho = ({ despacho, pestanaAbierta, setPestana, indice }) => {

    const [open, setOpen] = useState(false)
    const [despachoProps, setDespacho] = useState({
        fecha_eta: new Date(),
        despachoIcon: undefined,
        classChip: undefined,
        prioridad: undefined,
        ejecutivo: undefined
    })

    const { ejecutivo } = despachoProps;

    useEffect(() => {
        if (despacho) {
            let despachoIcon;
            let fecha_eta = formateoFecha(despacho?.fecha_eta_final);
            let ejecutivo;
            if (despacho.aduana) {
                let aduana = despacho?.aduana;
                despachoIcon = aduana?.tipo?.toLowerCase().includes('mar') ? iconBarco
                    : aduana?.tipo?.toLowerCase().includes('aer') ? iconAvion
                        : iconCamion;
            }

            if (despacho.ejecutivo) {
                ejecutivo = `${despacho.ejecutivo.nombres}`
            }
            setDespacho({ despachoIcon, fecha_eta, ejecutivo })
        }
    }, [despacho])

    const handleOpen = () => {
        if (open === false) {
            setPestana(indice);
            setOpen(true)
        }
        else {
            setOpen(false)
        }

    }

    useEffect(() => {
        if (pestanaAbierta !== indice) {
            setOpen(false)
        }
    }, [pestanaAbierta])

    const { prioridad, class: classChip } = GetPrioridad(despacho.fecha_estimada_arribo_aduana, despacho.estado);

    let sx = { fontSize: { xs: '12px', lg: '14px' }, border: '2px solid #f4f6f8', borderRight: '0px' };

    return (
        <>
            <div style={{ marginBottom: '10px' }} />
            <TableRow onClick={handleOpen} sx={{ cursor: 'pointer' }} hover>
                <TableCell sx={{ ...sx, fontWeight: "bold" }} >
                    {despacho.numero_despacho}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    {despacho.cliente && despacho?.cliente?.nombre}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    {ejecutivo}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    <img
                        style={{ display: 'inline', marginRight: '10px' }}
                        src={despachoProps.despachoIcon} display="inline" width="20px" alt="icono barco"
                    />
                    {despacho.aduana?.nombre}
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }} >
                    <Tooltip
                        title={
                            <>
                                Fecha SIGAD: {formateoFecha(despacho.fecha_estimada_arribo)}<br />
                                Fecha Aduana: {formateoFecha(despacho.fecha_estimada_arribo_aduana)}<br />
                                Fecha Aceptación: {formateoFecha(despacho.fecha_aceptacion_din)}
                            </>
                        }
                    >
                        <Typography>
                            {despacho?.fecha_eta_final ? formateoFecha(despacho.fecha_eta_final) : 'Sin Fecha'}
                        </Typography>
                    </Tooltip>
                </TableCell>

                <TableCell sx={{ ...sx, borderLeft: 0 }}>
                    <Chip className={classChip} label={prioridad} />
                </TableCell>

                <TableCell sx={{ ...sx, borderRight: '2px solid #f4f6f8', borderLeft: 0 }}>
                    null
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell sx={open === true && { borderBottom: '2px solid #f4f6f8' }} style={{ padding: 0 }} colSpan={12}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <ProgresoCarpetaEjecutivo despacho={despacho} notificar />
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    )
}

export default RowDespacho;
