import React, { useState } from 'react';
import { Grid, TableCell, Checkbox, TableRow } from '@mui/material';
import { makeStyles } from '@/utils/makeStylesCompat';
import { formatearFecha } from '../../../components/GenericActions';
import iconBarco from '@/imgs/Ship.svg';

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
    yellowBack: {
        background: "#FFF2CC",
        borderRadius: "20px",
    },
    blueBack: {
        background: "#CCF3FF  !important",
    },
    greyBack: {
        background: "#FFFFFF",
        marginTop: "20px !important",
    },
}))

const HeaderContenedores = ({ despacho, tipoCarga, almacenChecked, preAvisadoChecked, avisadoChecked }) => {

    // const path = (name) => `/static/icons/despachos/${name}.svg`;

    const [open, setOpen] = useState(false);
    const classes = useStyles();

    return (
        <React.Fragment >
            <TableRow
                className={(tipoCarga === "" || !tipoCarga) ? classes.greyBack : (tipoCarga === "FCL" ? classes.yellowBack : classes.blueBack)}
                onClick={() => setOpen(!open)}
            >

                <TableCell
                    sx={{
                        borderBottomLeftRadius: '12px !important',
                        borderTopLeftRadius: '12px !important',
                    }}
                >{despacho.numero_despacho}</TableCell>
                <TableCell>{despacho.referencia}</TableCell>
                <TableCell>{despacho.cliente.nombre}</TableCell>
                <TableCell>
                    <img style={{ display: 'inline', marginRight: '10px' }} src={iconBarco} display='inline' width='20px' alt='icono barco' />
                    {despacho.aduana.nombre}
                </TableCell>
                <TableCell>{despacho.nave}</TableCell>
                <TableCell>{formatearFecha(despacho.ultima_revision)}</TableCell>
                <TableCell>{despacho.manifiesto}</TableCell>
                <TableCell>
                    <Checkbox
                        defaultChecked
                        inputProps={{ 'aria-label': 'checkbox with default color' }}
                        // onChange= {handleSubmitCheckAlmacen}
                        checked={almacenChecked && true}
                        disabled
                    />
                </TableCell>
                <TableCell
                    sx={{
                        borderBottomRightRadius: '12px !important',
                        borderTopRightRadius: '12px !important',
                    }}
                >
                    <Grid container>
                        <Grid item lg={7} >
                            <Checkbox
                                defaultChecked
                                inputProps={{ 'aria-label': 'checkbox with default color' }}
                                checked={preAvisadoChecked && true}
                                disabled
                            />
                        </Grid>
                        <Grid item lg={3} >
                            <Checkbox
                                defaultChecked
                                inputProps={{ 'aria-label': 'checkbox with default color' }}
                                checked={avisadoChecked && true}
                                disabled
                            />
                        </Grid>
                    </Grid>
                </TableCell>

            </TableRow>

        </React.Fragment>
    )
}

export default HeaderContenedores;
