import tenant from '@/tenants';
import moment from 'moment';
import { useEffect, useState } from 'react';
import LoadingScreen from '@/components/LoadingScreen';
import Page from '@/components/Page';
import { Area, TinyArea } from '@/components/SimpleCharts';

import clienteAxios, { cloudEndpoint } from '@/config/axios';
import { shadowContainer } from '@/components/containerStyle';
import {
    Typography,
    Container, 
    Grid,
    TextField,
    Autocomplete,
    Button
} from '@mui/material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
export const container_shadow = {
    backgroundColor: '#FFFFFF',
    borderRadius: '6px',
    width: '100%',
    boxShadow: "0px 2px 6px #D4D4D4",
    padding: '10px 10px',
    marginBottom: '10px'
}



const DashboardTesoreria = () => {
    //variables para control de la pagina
    const [loading, setLoading] = useState(true);
    const [usuariosLoading, setUsuariosLoading] = useState(true)
    const [data, setData] = useState({
        dataMensual: [],
        dataAcumulativa: [],
        dataFacturasTerminadas:[],
        dataFacturasTerminadasAcumuladas:[],
        dataFacturasPendientes:[],
        dataFacturasPendientesAcumuladas:[],
        dataFacturasTotales:[],
        dataFacturasTotalesAcumuladas:[],
        totales: {
            totalesFacturasTerminadas:0,
            totalesFacturasPendientes:0,
            totalesFacturasPagosRealizados:0,
        }
    });
    const [listaUsuarios, setListaUsuarios] = useState([]);

    //formulario
    const [fechaInicial,setFechaInicial] = useState('');
    const [fechaCierre,setFechaCierre] = useState('');
    const [solicitado, setSolicitado] = useState('');
    const [graficoMostrado, setGraficoMostrado] = useState(1);

    //visualizacion de datos
    const [fechasSelecciadas,setFechasSeleccionadas] = useState('Al dia de hoy');
    const [personaSeleccionada,setPersonaSeleccionada] = useState('Persona escogida: Todos');
    
    //configuracion de los graficos
    const [config,setConfig] = useState({
        data:[],
        isStack: true,
        xField: 'fecha',
        yField: 'value',
        seriesField: 'type',
        legend: {
            layout: 'horizontal',
            position: 'bottom',
        },
        label:true,
        // label: {
        //   position: 'middle',
        //   // 'top', 'bottom', 'middle'
        //   layout: [
        //     {
        //       type: 'interval-adjust-position',
        //     },
        //     {
        //       type: 'interval-hide-overlap',
        //     },
        //     {
        //       type: 'adjust-color',
        //     },
        //   ],
        // },
        colorField: 'type', // or seriesField in some cases
        color: ({ type }) => {
            if(type === 'Facturas Terminadas'){
            return '#009933';
            }
            return '#FFFF33';
        },
        padding: 100,
        height: 600,
        annotations:[],
        isStack:false,
        smooth:true,
    });

    const [configFacturasTerminadas,setConfigFacturasTermiandas] = useState({
        height: 60,
        autoFit: true,
        data:[],
        smooth: true,
        color: '#E5FEEA',
        pattern: {
          type: 'line',
          cfg: {
            stroke: '#009933',
          },
        },
        line:{
            color:'#009933'
        }
    });
    const [configFacturasPendientes,setConfigFacturasPendientes] = useState({
        height: 60,
        autoFit: true,
        data:[],
        smooth: true,
        color: '#E5FEEA',
        pattern: {
          type: 'line',
          cfg: {
            stroke: '#009933',
          },
        },
        line:{
            color:'#009933'
        }
       
    });
    const [configFacturasTotales,setConfigFacturasTotales] = useState({
        height: 60,
        autoFit: true,
        data:[],
        smooth: true,
        color: '#E5FEEA',
        pattern: {
          type: 'line',
          cfg: {
            stroke: '#009933',
          },
        },
        line:{
            color:'#009933'
        }
    });

    //carga inicial
    useEffect(() => {

        let inicioFecha = moment().subtract(12,'months').startOf('month').format('YYYY-MM-DD');
        let finFecha = moment().endOf('month').format('YYYY-MM-DD');

        busquedaDatosDashboard(inicioFecha,finFecha,solicitado);
        getListaUsuarios();
        setFechaInicial(inicioFecha);
        setFechaCierre(finFecha);

        setFechasSeleccionadas(`${moment.utc(inicioFecha).format('DD-MM-YYYY')} al ${moment.utc(finFecha).format('DD-MM-YYYY')}`)

    }, []);

    //busqueda listado de usuarios
    const getListaUsuarios = async () => {
        try{
            let response = await clienteAxios.post(cloudEndpoint('/pagos/v2/pendientes_por_nombre'));
            setListaUsuarios(response.data.data);
            setUsuariosLoading(false)
        }catch(error){
            console.log(error)
        }
       
    };
  
    //busqueda de datos del dashboard
    const busquedaDatosDashboard = async (fechaInicial,fechaCierre,solicitado) => {
        try{
            const body = {
                fecha_desde:fechaInicial,
                fecha_hasta:fechaCierre,
                usuario: solicitado !== '' ? solicitado  : '',
            }

            let response = await clienteAxios.post('/pagos/dashboard',body);

            let newData = response.data.data.sort(function(a, b) {
                return a.mes - b.mes || a.anio - b.anio;
            }); 
        

            let dataFacturasTerminadas = [];
            let dataFacturasTerminadasAcumuladas = [];
            let dataFacturasPendientes = [];
            let dataFacturasPendientesAcumuladas = [];
            let dataFacturasTotales = [];
            let dataFacturasTotalesAcumuladas = [];
            
            let facturasTerminadas = [];
            let facturasPendientes = [];

            let newArrayFacturasAcumuladas= [];


            //totales
            let totalesFacturasTerminadas = 0;
            let totalesFacturasPendientes = 0;
            let totalesFacturasPagosRealizados = 0;
           
            newData.forEach(data => {
                if(data.type === 'Facturas Terminadas'){
                    dataFacturasTerminadas.push(data.value);
                    facturasTerminadas.push({...data});
                    totalesFacturasTerminadas = totalesFacturasTerminadas + data.value;
                }else{
                    dataFacturasPendientes.push(data.value);
                    facturasPendientes.push({...data});
                    totalesFacturasPendientes = totalesFacturasPendientes + data.value;
                }
                totalesFacturasPagosRealizados = totalesFacturasPagosRealizados +data.value;
            });

            let sumaFacturasTerminadas = 0;
            let sumaFacturasPendientes = 0;
            

            facturasTerminadas.forEach((factura) => {
                let encontrada = facturasPendientes.filter((fac)=> fac.mes === factura.mes && fac.anio === factura.anio)[0];
                if(encontrada){
                    dataFacturasTotales.push(factura.value + encontrada.value);
                    sumaFacturasPendientes = encontrada.value + sumaFacturasPendientes;
                    encontrada.value = sumaFacturasPendientes;
                    newArrayFacturasAcumuladas.push(encontrada);
                }

                sumaFacturasTerminadas = factura.value + sumaFacturasTerminadas;
                factura.value = sumaFacturasTerminadas;
                newArrayFacturasAcumuladas.push(factura);

                //se agregan a un arreglo de suma de facturas pendientes y terminadas
                dataFacturasPendientesAcumuladas.push(sumaFacturasPendientes);
                dataFacturasTerminadasAcumuladas.push(sumaFacturasTerminadas);

                //se hace push a la suma acumulada de ambas
                dataFacturasTotalesAcumuladas.push( sumaFacturasTerminadas + sumaFacturasPendientes);
            });
            
            setData({
                dataMensual: newData,
                dataAcumulativa: newArrayFacturasAcumuladas,
                dataFacturasTerminadas,
                dataFacturasTerminadasAcumuladas,
                dataFacturasPendientes,
                dataFacturasPendientesAcumuladas,
                dataFacturasTotales,
                dataFacturasTotalesAcumuladas,
                totales:{
                    totalesFacturasTerminadas,
                    totalesFacturasPendientes,
                    totalesFacturasPagosRealizados,
                }
            });

            setConfig({
                ...config,
                data: graficoMostrado === 1 ? newArrayFacturasAcumuladas : newData,
                loading:false,
            });

            setConfigFacturasTermiandas({
                ...configFacturasTerminadas,
                data: graficoMostrado === 1 ?  dataFacturasTerminadasAcumuladas : dataFacturasTerminadas,
            });

            setConfigFacturasPendientes({
                ...configFacturasPendientes,
                data: graficoMostrado === 1 ? dataFacturasPendientesAcumuladas : dataFacturasPendientes,
            });

            setConfigFacturasTotales({
                ...configFacturasTotales,
                data: graficoMostrado === 1 ? dataFacturasTotalesAcumuladas : dataFacturasTotales,
            });

            setLoading(false);

            if(solicitado){
                setPersonaSeleccionada(`Persona escogida: ${solicitado}`)
            }else{
                setPersonaSeleccionada('Persona escogida: Todos')
            }

            if(fechaInicial && fechaCierre){
                setFechasSeleccionadas(`${fechaInicial} al ${fechaCierre}`)
            }
            
        }catch(error){
            console.log(error)
            setLoading(false);
        }
    };

    const cambiarData = (graficoSeleccionado) =>{
        setConfig({
            ...config,
            data: graficoSeleccionado === 1 ? data.dataAcumulativa : data.dataMensual,
            loading:false,
        });

        setConfigFacturasTermiandas({
            ...configFacturasTerminadas,
            data: graficoSeleccionado === 1 ?  data.dataFacturasTerminadasAcumuladas : data.dataFacturasTerminadas,
        });

        setConfigFacturasPendientes({
            ...configFacturasPendientes,
            data: graficoSeleccionado === 1 ? data.dataFacturasPendientesAcumuladas : data.dataFacturasPendientes,
        });

        setConfigFacturasTotales({
            ...configFacturasTotales,
            data: graficoSeleccionado === 1 ? data.dataFacturasTotalesAcumuladas : data.dataFacturasTotales,
        });
        setGraficoMostrado(graficoSeleccionado);
    }

    //busqueda ejecuta desde el formulario
    const busqueda = async () =>{
        try{
            setLoading(true);
            busquedaDatosDashboard(fechaInicial,fechaCierre,solicitado);
        }catch(error){
            console.log(error)
            setLoading(false);
        }
    }

    const limpiarBusqueda = async () =>{
        try{
            let inicioFecha = moment().subtract(12,'months').startOf('month').format('YYYY-MM-DD');
            let finFecha = moment().endOf('month').format('YYYY-MM-DD');
            setFechaInicial(inicioFecha);
            setFechaCierre(finFecha);
            setSolicitado('');
            setLoading(true);
            busquedaDatosDashboard(inicioFecha,finFecha,'');
        }catch(error){
            setLoading(false);
        }
    }

    if (loading) return <LoadingScreen />

    return (
        <Page title={"Despacho Controller | ${tenant?.texts?.appName || 'Agencia'}"}>
            <Container maxWidth="xl">
                <Grid container sx={{ ...shadowContainer, p: 2 }}>
                    <Grid item xs={12}>
                        <Typography sx={{ fontWeight: 'bold', mb: 2 }}>
                            Facturas pendientes
                        </Typography>
                    </Grid>
                    <Grid item xs={12} sm={5} md='auto' textAlign='center' pl={1} py={{ xs: 1, sm: 0 }}>
                        <TextField
                            type='date'
                            label='Fecha solicitud inicial'
                            InputLabelProps={{ shrink: true }}
                            size={'small'}
                            value={fechaInicial}
                            onChange={(event) => {
                                if(event.target.value){
                                    if(moment.utc(fechaCierre).isSameOrBefore(moment.utc(event.target.value))){
                                        setFechaInicial((moment.utc(fechaCierre).subtract(1,'month').startOf('month').format('YYYY-MM-DD')));
                                        return;
                                    }
                                    let diff = moment.utc(fechaCierre).diff(moment.utc(event.target.value),'months');
                                    if(diff > 12){
                                        setFechaInicial((moment.utc(fechaCierre).subtract(12,'months').startOf('month').format('YYYY-MM-DD')));
                                        return;
                                    }
                                    setFechaInicial(event.target.value)
                                }
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={5} md='auto' pl={1} textAlign='center' py={{ xs: 1, sm: 0 }}>
                        <TextField
                            type='date'
                            label='Fecha solicitud cierre'
                            InputLabelProps={{ shrink: true }}
                            size={'small'}
                            value={fechaCierre}
                            onChange={(event) => {
                                if(event.target.value){
                                    if(moment.utc(fechaInicial).isSameOrAfter(moment.utc(event.target.value))){
                                        setFechaCierre((moment.utc(fechaInicial).add(1,'month').endOf('month').format('YYYY-MM-DD')));
                                        return;
                                    }
                                    let diff = moment.utc(fechaCierre).diff(moment.utc(event.target.value),'months');
                                    if(diff > 12){
                                        setFechaCierre((moment.utc(fechaInicial).add(12,'months').endOf('month').format('YYYY-MM-DD')));
                                        return;
                                    }
                                    setFechaCierre(event.target.value)
                                }
                            }}
                        />
                    </Grid>
                    <Grid
                        item
                        xs={12}
                        sm={3}
                        md={2}
                        mt={{ xs: 2, md: 0 }}
                        display='flex'
                        justifyContent={{ xs: 'center', sm: 'right' }}
                        alignItems='center'
                    >
                        <Typography fontSize={14}>Buscar por solicitado:</Typography>
                    </Grid>
                    <Grid item xs={12} sm={5} md={3} pl={1} mt={{ xs: 2, md: 0 }}>
                        <Autocomplete
                            inputValue={solicitado?.nombre}
                            disabled={usuariosLoading}
                            options={usuariosLoading ? [{ nombre: "Cargando..." }] : listaUsuarios}
                            getOptionLabel={(option) => option.nombre ? option.nombre : ''}
                            value={listaUsuarios.filter((usu)=> usu.nombre === solicitado)[0]=== undefined ? {} : listaUsuarios.filter((usu)=> usu.nombre === solicitado)[0]}
                            renderInput={(params) => <TextField {...params} size='small' label={usuariosLoading ? 'Cargando...' : 'Solicitado'} variant='outlined' />}
                            onChange={(_, value) => {
                                if(value){
                                    setSolicitado(value.nombre)
                                }else{
                                    setSolicitado('')
                                }
                            }}
                        />
                        {/* <Autocomplete
                            sx={{ flexGrow: 1 }}
                            inputValue={solicitado?.nombre}
                            disabled={usuariosLoading}
                            options={usuariosLoading ? [{ nombre: "Cargando..." }] : listaUsuarios}
                            getOptionLabel={(option) => option.nombre ? option.nombre : ''}
                            renderInput={(params) => <TextField {...params} size='small' label={usuariosLoading ? 'Cargando...' : solicitado ? 'Solicitados' : 'Todos'} variant='outlined' />}
                            onChange={(_, value) => { setSolicitado(value) }}
                        /> */}
                    </Grid>
                    <Grid item xs={12} md={5} lg={4} display='flex' py={{ xs: 1, sm: 0 }}>
                        <Button
                            variant='contained'
                            sx={{ height: 40, ml: 1, marginLeft:'auto', marginRight:'auto' }}
                            onClick={busqueda}
                            endIcon={<FilterAltIcon />}
                        >
                            Buscar
                        </Button>
                        <Button
                            variant='contained'
                            sx={{ height: 40, ml: 1, marginLeft:'auto', marginRight:'auto' }}
                            onClick={limpiarBusqueda}
                            endIcon={<FilterAltOffIcon />}
                        >
                            Limpiar
                        </Button>
                    </Grid>
                   
                </Grid>
                {/* <Grid container sx={{ ...container_shadow, marginBottom: "20px" }}>
                    <Grid item xs={12} style={{marginTop:20,}}>
                        <Column {...config} />
                    </Grid>
                </Grid> */}
                <Grid container sx={{ ...container_shadow}}>
                    <Grid item xs={12} sm={12} md={12} style={{marginTop:20,padding:10,textAlign:"center"}}>
                        <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
                            { fechasSelecciadas }
                        </Typography>
                        <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
                            { personaSeleccionada }
                        </Typography>
                    </Grid>
                </Grid>
                <Grid container>
                    <Grid item xs={12} sm={4} md={4} style={{marginTop:10,paddingRight:5}}>
                        <Grid container sx={{ ...container_shadow, marginBottom: "20px" }}>
                            <Grid item xs={12} sm={12} md={7} style={{marginTop:20,padding:10,textAlign:"center"}}>
                                <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
                                    Facturas Terminadas
                                </Typography>
                                <Typography sx={{ fontWeight: 'bold', mb: 2 ,fontSize:30 }}>
                                    {data.totales.totalesFacturasTerminadas}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={12} md={5} style={{marginTop:20,padding:10}}>
                                <TinyArea {...configFacturasTerminadas} />
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12} sm={4} md={4} style={{marginTop:10,paddingLeft:5,paddingRight:5}}>
                        <Grid container sx={{ ...container_shadow, marginBottom: "20px" }}>
                            <Grid item xs={12} sm={12} md={7} style={{marginTop:20,padding:10,textAlign:"center"}}>
                                <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
                                    Facturas Pendientes
                                </Typography>
                                <Typography sx={{ fontWeight: 'bold', mb: 2 ,fontSize:30 }}>
                                    {data.totales.totalesFacturasPendientes}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={12} md={5} style={{marginTop:20,padding:10}}>
                                <TinyArea {...configFacturasPendientes} />
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={12} sm={4} md={4} style={{marginTop:10,paddingLeft:5}}>
                        <Grid container sx={{ ...container_shadow, marginBottom: "20px" }}>
                            <Grid item xs={12} sm={12} md={7} style={{marginTop:20,padding:10,textAlign:"center"}}>
                                <Typography sx={{ fontWeight: 'bold', mb: 1 }}>
                                    Pagos realizados
                                </Typography>
                                <Typography sx={{ fontWeight: 'bold', mb: 2 ,fontSize:30 }}>

                                {data.totales.totalesFacturasPagosRealizados}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={12} md={5} style={{marginTop:20,padding:10}}>
                                <TinyArea {...configFacturasTotales} />
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
                
                <Grid container sx={{ ...container_shadow, marginBottom: "20px" }}>
                        
                    <Grid item xs={12} style={{marginTop:20 }} display='flex' >
                        <Button
                            variant={graficoMostrado === 1 ? 'contained' : '' }
                            sx={{ height: 40, ml: 1, marginLeft:'auto', marginRight:'auto' }}
                            onClick={()=>cambiarData(1)}
                            //endIcon={<FilterAltIcon />}
                        >
                            Acumulativo
                        </Button>
                        <Button
                             variant={graficoMostrado === 2 ? 'contained' : '' }
                            sx={{ height: 40, ml: 1, marginLeft:'auto', marginRight:'auto' }}
                            onClick={()=>cambiarData(2)}
                            //endIcon={<FilterAltOffIcon />}
                        >
                            Mensual
                        </Button>
                    </Grid>
                    <Grid item xs={12} style={{marginTop:20,}}>
                        <Area {...config} />
                    </Grid>
                </Grid>
            </Container>
        </Page>
    )
}

export default DashboardTesoreria;


