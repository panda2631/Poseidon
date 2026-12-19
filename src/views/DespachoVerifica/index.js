"use client";

import { Container, Grid, Table, TableBody, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
// import ModalNotificar from '@/components/controller/ModalNotificar';
import ProgresoCarpetaEjecutivo from '@/components/despachoEjecutivo/progresoCarpeta';
import RowDespacho from '@/components/gestionVerifica/RowDespacho';
import TableHeader from '@/components/HeaderTable';
import LoadingScreen from '@/components/LoadingScreen';
import Page from '@/components/Page';
import clienteAxios from '@/config/axios';
import { detalle_verifica } from '@/utils/headers';
import { container_shadow } from '../DespachoController';

const DespachoVerifica = () => {
    
    const routeParams = useParams();
  const numero_despacho = Array.isArray(routeParams?.numero_despacho) ? routeParams.numero_despacho[0] : routeParams?.numero_despacho;
    
    const [ despacho,setDespacho ] = useState(undefined);
    const [ loading, setLoading ] = useState(true)

    useEffect(() => {

        const getDespacho = async () =>{
            try {
                let response = await clienteAxios.post('/despachos/verifica/6082de3cb72aeb000b8cdbbd/search_by',{numero_despacho})
                //codigo ya no disponible 02112022
                //if(response.status === 200 && Array.isArray(response.data) && response.data.length > 0){
                if(response.status === 200 && Array.isArray(response.data.data) && response.data.data.length > 0){
                    //codigo ya no disponible 02112022
                    //setDespacho(response.data[0]);
                    setDespacho(response.data.data[0]);
                    setLoading(false);
                }
                setLoading(false);
            } catch (error) {
                setLoading(false);
            }
        }
        if(numero_despacho){
            getDespacho();
        }

    }, [numero_despacho])

    if(loading === true) return <LoadingScreen />

    return(
        <>
        <Page title="Resumen Despacho">
            <Container maxWidth="xl">
                <Grid container sx={{...container_shadow}}>
                    <Grid item xs={6} my="auto">
                        <Typography component={Link} to='/mi-gestion-verifica' sx={{textDecoration:'underline'}}>Volver a los despachos</Typography>
                    </Grid>
                    <Grid item xs={6} my="auto" align="right">
                        {/* <ModalNotificar despacho={despacho} /> */}
                    </Grid>
                </Grid>
                <Grid container sx={{...container_shadow}}>
                    <Grid item xs={12}>
                        <Table>
                                <TableHeader noFilter headers={detalle_verifica}/>
                                <TableBody>
                                    {despacho &&
                                        <RowDespacho 
                                            viewOnly
                                            despacho={despacho}
                                        />
                                    }
                                </TableBody>
                            </Table>
                    </Grid>
                </Grid>
                <Grid container sx={{...container_shadow}}>
                    <ProgresoCarpetaEjecutivo despacho={despacho} esVerifica/>
                </Grid>
            </Container>
        </Page>
        </>
    )
}

export default DespachoVerifica;






