import React, { useEffect, useState } from 'react';
import { Button, TableCell, Grid, TableRow, InputBase, TextField } from '@mui/material';
import { makeStyles, withStyles } from '@/utils/makeStylesCompat';
import tenant from '@/tenants';
import imgDelete from '../../../icons/MiGestion/icono-delete.svg';
import { alpha } from '@mui/material/styles';
import cloneDeep from 'lodash/cloneDeep';
import Swal from 'sweetalert2';
import clienteAxios from '@/config/axios';
import FileCopyOutlinedIcon from '@mui/icons-material/FileCopyOutlined';
import { toDateInputValue, toTimeInputValue } from '@/utils/dateInput';

const GreyInputModificarDespacho = withStyles((theme) => ({
    input: {
        padding: '4px 10px',
        border: 'none',
        backgroundColor: 'rgba(145, 158, 171, 0.24)',
        borderRadius: '8px',
        fontSize: '14px',
        width: '110px',
        '&:focus': {
            boxShadow: `${alpha(theme.palette.primary.main, 0.25)} 0 0 0 0.2rem`,
            borderColor: theme.palette.primary.main,
        },
    }
}))(InputBase);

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

    col: {
        [theme.breakpoints.down('md')]: {
            marginTop: "16px"
        },
        [theme.breakpoints.up('md')]: {
            marginLeft: "16px"
        },
    },
    buttons: {
        [theme.breakpoints.down('lg')]: {
            margin: "16px 0"
        }
    },
    root: {
        '& > *': {
            borderBottom: 'unset',
        },
    },
    buttonSave: {
        background: "#00AB55",
        color: "#FFFFFF",
        marginLeft: 10,
        height: 32,
    },
    btnDelete: {
        color: "red",
    },
    disabledBtn: {
        backgroundColor: "grey",
        color: "#FFFFFF",
        marginLeft: 10,
        height: 32,
    },
    boxButtons: {
        marginTop: 15
    },
    formControl: {
        minWidth: 130,
        heigth: 20
    },
    containerError: {
        background: "red",
        border: "1px solid red"
    },
    imageIcon: {
        heigth: 15,
        width: 15,
    },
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

const ContainerExistentes = ({ numeroDespacho, data, indice, despachosLlega, despachosEditLlega, setDespachosLlega, setDespachoEditLlega, llegaSetBool, llegaBool, setNuevosContainers, nuevosContainers }) => {
    const classes = useStyles();
    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [selectedTime, setSelectedTime] = useState(new Date())
    const [bool, setBool] = useState(false);

    useEffect(() => {
        setSelectedDate(data.hora_retiro)
        setSelectedTime(data.fecha_retiro)
    }, [data])

    const handleDateChange = (date, id) => {
        const i = despachosLlega[0].containers.findIndex((data) => data._id === id);
        if (i >= 0) {
            let containers = despachosLlega[0].containers;
            containers[i]['hora_retiro'] = date.toString();

            let despachoEditar = cloneDeep(despachosLlega);
            despachoEditar[0].containers = containers;

            setDespachosLlega(despachoEditar);
            setDespachoEditLlega(despachoEditar[0].containers);
        }
        setSelectedDate(date);
    };

    const handleChangeContainer = async (valor, id) => {

        let { value, name } = valor.target;

        const i = despachosLlega[0].containers.findIndex((data) => data._id === id);

        if (i >= 0) {
            let containers = despachosLlega[0].containers;
            containers[i][name] = value;

            let despachoEditar = cloneDeep(despachosLlega);
            despachoEditar[0].containers = containers;

            setDespachosLlega(despachoEditar);
            setDespachoEditLlega(despachoEditar[0].containers);
        }
    }

    const copyData = (data) => {
        let obj = { ...data }
        delete obj._id;
        obj.numero = undefined;
        let containers = nuevosContainers;
        containers.push(obj);
        llegaSetBool(!llegaBool);

        setNuevosContainers(containers);
    }

    const handleChangeContainerFecha = async (valor, id) => {
        const i = despachosLlega[0].containers.findIndex((data) => data._id === id);
        if (i >= 0) {
            let containers = despachosLlega[0].containers;
            containers[i].fecha_retiro = valor.toString();
            setSelectedTime(valor)

            let despachoEditar = cloneDeep(despachosLlega);
            despachoEditar[0].containers = containers;

            setDespachosLlega(despachoEditar);
            setDespachoEditLlega(despachoEditar[0].containers);
        }
    }

    const handleDelete = async (numero_contenedor) => {
        const copiaDespachoEdit = despachosEditLlega;
        try {
            let indexContainer = despachosEditLlega.findIndex(
                (e) => e.numero === numero_contenedor
            )
            copiaDespachoEdit.splice(indexContainer, 1);
            setDespachoEditLlega(copiaDespachoEdit);
            llegaSetBool(!llegaBool);
            setBool(!bool);
            await clienteAxios.delete(`/despachos/operador/${tenant.api.operatorId}/delete_container`, { data: { numero_despacho: numeroDespacho, container: { numero: numero_contenedor } } })
            let timerInterval;
            Swal.fire({
                icon: "success",
                title: "Â¡Perfecto!",
                text: "Contenedor eliminado correctamente.",
                timer: 2000,
                timerProgressBar: true,
                willOpen: () => {
                    Swal.showLoading();
                    timerInterval = setInterval(() => {
                        const content = Swal.getContent();
                        if (content) {
                            const b = content.querySelector("b");
                            if (b) {
                                b.textContent = Swal.getTimerLeft();
                            }
                        }
                    }, 100);
                },
                willClose: () => {
                    clearInterval(timerInterval);
                },
            });
        } catch (error) {
            return error;
        }
    }

    const askFirst = (numero_contenedor) => {
        Swal.fire({
            title: "Â¿Eliminar contenedor?",
            text: "Â¡Esta es una acciÃ³n irreversible!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#5373EA",
            confirmButtonText: "Continuar",
            cancelButtonColor: "#d33",
            cancelButtonText: "Cancelar",
            reverseButtons: true,
        }).then((result) => {
            if (result.isConfirmed) {
                handleDelete(numero_contenedor);
            }
        });
    };

    return (<>
        <TableRow key={indice} sx={{ borderBottom: '1px solid #EAEDED', }}>

            <TableCell sx={{ padding: '15px 5px!important' }}>
                <GreyInputModificarDespacho
                    sx={{ marginLeft: '10px' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    //   className={ errorTitulo ? "errorBackGeneric" : "txtFieldModifyDesp"}
                    value={data.numero ? data.numero : ""}
                    name="numero"
                    size="small"
                    disabled
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '50px' }}
                    value={data.bulto ? data.bulto : ""}
                    name="bulto"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '50px' }}
                    value={data.dato ? data.dato : ""}
                    name="dato"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '90px' }}
                    value={data.peso ? data.peso : ""}
                    name="peso"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '90px' }}
                    value={data.guia ? data.guia : ""}
                    name="guia"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    value={data.devolucion_vacio ? data.devolucion_vacio : ""}
                    name="devolucion_vacio"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '75px' }}
                    value={data.tarjeton ? data.tarjeton : ""}
                    name="tarjeton"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <Grid container justify="space-around">
                    <TextField
                        type="date"
                        size="small"
                        className={classes.datePicker}
                        sx={{ width: '140px', cursor: 'pointer!important' }}
                        value={toDateInputValue(selectedTime)}
                        onChange={(e) => handleChangeContainerFecha(e.target.value, data._id)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>

            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <Grid container justify="space-around">
                    <TextField
                        type="time"
                        size="small"
                        className={classes.datePicker}
                        sx={{ width: '110px', cursor: 'pointer' }}
                        value={toTimeInputValue(selectedDate)}
                        onChange={(e) => handleDateChange(e.target.value, data._id)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>

            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '50px' }}
                    value={data.maquina ? data.maquina : ""}
                    name="maquina"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px' }}>
                <GreyInputModificarDespacho
                    style={{ backgroundColor: 'transparent', height: '12px !important' }}
                    onChange={(valor) => handleChangeContainer(valor, data._id)}
                    className="txtFieldModifyDesp"
                    sx={{ width: '75px' }}
                    value={data.eje ? data.eje : ""}
                    name="eje"
                    size="small"
                />
            </TableCell>
            <TableCell sx={{ padding: '15px 5px!important' }} >
                <ColorButtonDelete
                    variant="outlined"
                    onClick={() => askFirst(data.numero)}
                    sx={{ marginRight: '10px' }}

                >
                    <img className={classes.imageIcon} src={imgDelete} alt="delete" />
                </ColorButtonDelete>
                <ColorButtonDelete
                    variant="outlined"
                    sx={{ width: '20px' }}
                    onClick={() => copyData(data)}
                >
                    <FileCopyOutlinedIcon style={{ color: "#637381", fontSize: "20px" }} />
                </ColorButtonDelete>
            </TableCell>

        </TableRow>
    </>)

}

export default ContainerExistentes;

