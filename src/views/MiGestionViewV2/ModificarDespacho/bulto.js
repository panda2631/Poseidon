import { Button, alpha, TableCell, TableRow, TextField } from '@mui/material';
import { makeStyles, withStyles } from '@/utils/makeStylesCompat';
import { useEffect, useState } from 'react';
import clienteAxios from '@/config/axios';
import { askSwal, NumberFormatCustom, timedSwal } from '@/helpers/swalHelpers';
import { GreyInputModificarDespacho } from '@/styles';

import imgDelete from '../../../icons/MiGestion/icono-delete.svg';

let sx = { backgroundColor: 'transparent!important', textAlign: 'left', border: '2px solid #f4f6f8', borderRight: '0px' }

const Bulto = ({ bulto, readOnly, bultos, setBultos, indice, bool, setBool, numero_despacho }) => {

    const [bultoEditar, setBulto] = useState(undefined);
    const [fechaRetiro, setFechaRetiro] = useState(undefined);
    const classes = useStyles();

    const handleChange = ({ target: { name, value } }) => {
        setBulto({ ...bultoEditar, [name]: value });
        let obj = bulto;
        obj[name] = value;
        let newBultos = bultos;
        newBultos[indice] = obj;
        setBultos(newBultos)
        setBool(!bool)
    }

    // const handleChangeDates = (name, value) => {
    //     setBulto({ ...bultoEditar, [name]: value });
    //     let obj = bulto;
    //     obj[name] = value;
    //     let newBultos = bultos;
    //     newBultos[indice] = obj;
    //     setBultos(newBultos)
    //     setBool(!bool)
    // }

    const handleDelete = async () => {
        let newBultos = bultos;
        newBultos = newBultos.filter((b, i) => i !== indice);
        let obj = {
            id: {
                numero_despacho
            },
            changes: {
                bultos: newBultos
            }
        }

        if (bulto._id) {
            try {
                let response = await clienteAxios.put('/despachos', obj)
                if (response.status === 200) {
                    timedSwal("success", "Â¡Perfecto!", "Bulto eliminado satisfactoriamente.")
                    setBultos(newBultos)
                } else
                    timedSwal("error", "OcurrÃ­o un error", "OcurrÃ­o un error al eliminar el bulto seleccionado, por favor reintenta.");
            } catch (error) {
                timedSwal("error", "OcurrÃ­o un error", "OcurrÃ­o un error al eliminar el bulto seleccionado, por favor reintenta.");
            }
        }
        else
            setBultos(newBultos);
    }

    useEffect(() => {
        if (bulto) {
            if (bulto.fecha_retiro) {
                setFechaRetiro(bulto.fecha_retiro.replace(/-/g, '/').replace(/T.+/, ''));
            } else {
                if (bulto.fecha_retiro && bulto.fecha_retiro !== "1899-12-30T00:00:00.000Z")
                    setFechaRetiro(bulto.fecha_retiro.replace(/-/g, '/').replace(/T.+/, ''));
                else
                    setFechaRetiro(undefined);
            }
            setBulto(bulto);
        }
    }, [bulto]);

    return (
        <>
            {bultoEditar &&
                <>
                    <div style={{ marginBottom: '10px' }}></div>
                    <TableRow >

                        <TableCell sx={{ ...sx }} >
                            <GreyInputModificarDespacho
                                inputProps={{ readOnly }}
                                value={bultoEditar.tipo?.toUpperCase()}
                                name="tipo"
                                sx={{ width: { xs: "85px", lg: "auto" } }}
                                onChange={handleChange}
                                style={{ backgroundColor: 'transparent', height: '12px !important' }}
                            />
                        </TableCell>
                        <TableCell sx={{ ...sx, borderLeft: "0px" }}>
                            <TextField
                                variant="standard"
                                sx={{ backgroundColor: 'rgba(145, 158, 171, 0.24)', width: '90px', borderRadius: '7px', fontSize: '13px', }}
                                inputProps={{ readOnly }}
                                InputProps={{
                                    inputComponent: NumberFormatCustom,
                                }}
                                value={bultoEditar.peso}
                                name="peso"
                                onChange={handleChange}
                            />
                        </TableCell >
                        <TableCell sx={{ ...sx, borderLeft: "0px" }}>
                            <GreyInputModificarDespacho
                                inputProps={{ readOnly }}
                                value={bultoEditar.dato?.toUpperCase()}
                                name="dato"
                                sx={{ width: '105px' }}
                                onChange={handleChange}
                                style={{ backgroundColor: 'transparent', height: '12px !important' }}
                            />
                        </TableCell>
                        {/* <TableCell sx={{ ...sx, borderLeft: "0px" }}>
                            <GreyInputModificarDespacho
                                inputProps={{ readOnly }}
                                value={bultoEditar.almacen}
                                name="almacen"
                                sx={{ width: '105px' }}
                                onChange={handleChange}
                                style={{ backgroundColor: 'transparent', height: '12px !important' }}
                            />
                        </TableCell> */}
                        <TableCell sx={{ ...sx, borderLeft: "0px" }}>
                            <GreyInputModificarDespacho
                                inputProps={{ readOnly }}
                                value={bultoEditar.transporte?.toUpperCase()}
                                name="transporte"
                                sx={{ width: '105px' }}
                                onChange={handleChange}
                                style={{ backgroundColor: 'transparent', height: '12px !important' }}
                            />
                        </TableCell>
                        <TableCell sx={{ ...sx, borderLeft: "0px" }}>
                            <GreyInputModificarDespacho
                                inputProps={{ readOnly }}
                                value={bultoEditar.guia?.toUpperCase()}
                                name="guia"
                                sx={{ width: '105px' }}
                                onChange={handleChange}
                                style={{ backgroundColor: 'transparent', height: '12px !important' }}
                            />
                        </TableCell>
                        <TableCell sx={{ ...sx, borderLeft: "0px" }}>
                            <GreyInputModificarDespacho
                                value={fechaRetiro && new Date(fechaRetiro).toLocaleDateString()}
                                sx={{ width: '105px', cursor: 'pointer' }}
                                onChange={handleChange}
                                name="fecha_retiro"
                                inputProps={{ readOnly }}
                            // inputProps={{ className: classes.datePicker, readOnly }}
                            // format="dd-MM-yyyy"
                            // KeyboardButtonProps={{ 'aria-label': 'cambiar fecha', }}
                            />
                        </TableCell>
                        <TableCell sx={{ ...sx, borderLeft: "0px" }} >
                            <GreyInputModificarDespacho
                                name="hora_desde"
                                value={bultoEditar.hora_desde}
                                onChange={handleChange}
                                sx={{ width: '85px', cursor: 'pointer' }}
                                readOnly={readOnly}
                            // inputProps={{ className: classes.datePicker, readOnly }}
                            // KeyboardButtonProps={{ 'aria-label': 'cambiar fecha' }}
                            />
                        </TableCell>
                        <TableCell sx={{ ...sx, borderLeft: "0px" }} >
                            <GreyInputModificarDespacho
                                name="hora_hasta"
                                sx={{ width: '85px', cursor: 'pointer' }}
                                value={bultoEditar.hora_hasta}
                                onChange={handleChange}
                                inputProps={{ readOnly }}
                            />
                        </TableCell>
                        {!readOnly &&
                            <TableCell sx={{ fontSize: { xs: 12, lg: 14 }, border: "2px solid #f4f6f8", borderLeft: "0px" }} >
                                <ColorButtonDelete
                                    variant="outlined"
                                    sx={{ marginRight: '10px', }}
                                    onClick={() => askSwal('ConfirmaciÃ³n', 'Â¿EstÃ¡s seguro de eliminar el bulto seleccionado?, es una acciÃ³n irreversible.', handleDelete)}
                                >
                                    <img className={classes.imageIcon} width="15px" height="15px" src={imgDelete} alt="delete" />
                                </ColorButtonDelete>
                            </TableCell>
                        }
                    </TableRow>
                </>
            }
        </>
    );
}

const ColorButtonDelete = withStyles((theme) => ({
    root: {
        boxShadow: "0px 3px 1px -2px rgb(0 0 0 / 20%), 0px 2px 2px 0px rgb(0 0 0 / 14%), 0px 1px 5px 0px rgb(0 0 0 / 12%)",
        background: '#FFF',
        border: 'none',

        paddingRight: 0,
        paddingLeft: 0,
        paddingTop: "8px !important",
        "&:hover": {
            background: '#e6e9ec',
            border: 'none',
        },
    },
}))(Button);

const useStyles = makeStyles((theme) => ({
    datePicker: {
        backgroundColor: '#919eab3d',
        borderRadius: '8px',
        padding: '4px 10px',
        fontSize: '14px',
        border: 'none',
        width: '110px',
        '&:focus': {
            boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
            borderColor: theme.palette.primary.main,
        },

    },
}))

export default Bulto;

