//React

//Material-ui
import { makeStyles } from '@/utils/makeStylesCompat';
import { Autocomplete, Button, Chip, chipClasses, Grid, Link, Paper, TextField, Typography } from '@mui/material'
import {useEffect, useState} from 'react';

import WarningIcon from '@mui/icons-material/Warning';

import { styled } from '@mui/material/styles';

//Custom hooks
import useFilter from '@/hooks/useFilter';

//Componentes

//Complementos
import { shadowContainer } from '../containerStyle'

//ConexiÃ³n
import clienteAxios from '@/config/axios';



const useStyles = makeStyles((theme) => ({
  root: {
  },
  grid: {
    [theme.breakpoints.down('sm')]: {
      maxWidth: '100%',
      margin: '0',
    },
  },
  input: {
    maxWidth: '180px',
    [theme.breakpoints.down('sm')]: {
      maxWidth: '80%'
    },
  },
  button: {
    [theme.breakpoints.down('sm')]: {
      width: '20%',
      display: 'none',
    },
    [theme.breakpoints.up('sm')]: {
      display: 'flex',
    },
  },
}));


export const FiltroContainer = ({ name, params, setParams, paramsFilter, setParamsFilter, fetchData, data, datavencidos, setPage}) => {

  const PaperOutlined = styled(Paper)({...(datavencidos > 0 && {borderWidth: 2, borderColor: 'red'})});
  const PaperOutlinedWarning = styled(Paper)({...(data > 0 && {borderWidth: 2, borderColor: '#FFB700'})});
  const ChipAlert = styled(Chip)({...(datavencidos > 0 && {backgroundColor: 'red', color: 'white'}), marginLeft: 15, padding: 15, ...(datavencidos === 0 && {backgroundColor: 'yellow', color: 'black'})});
  const ChipAlertWarning = styled(Chip)({...(data > 0 && {backgroundColor: '#FFB700', color: 'white'}), marginLeft: 15, padding: 15, ...(data === 0 && {backgroundColor: 'yellow', color: 'black'})});

  const classes = useStyles();

  const [cliente, setCliente] = useState('')
  const [listaClientes, setListaClientes] = useState([])
  const [clientesLoading, setClientesLoading] = useState(true)


  useEffect(() => {
    const getListaClientes = async () => {
      let response = await clienteAxios.post('/Clientes/get_clientes');

      if (response.status === 200) {
        setListaClientes(response.data.clientes);
        setClientesLoading(false)
      }
    };

    if (clientesLoading) getListaClientes()
  }, [clientesLoading])

  // useEffect(() => {
  //   setParamsFilter({...paramsFilter, nombre: cliente, limit: 50, skip: 0 })
  //   setParams({...params, nombre: cliente, limit: 50, skip: 0})    
  //   setPage(1)
  //   // fetchData()
  //   /* eslint-disable react-hooks/exhaustive-deps */
  // }, [cliente])

  // useEffect(() => {
  //   if (buscar){
  //     fetchData()
  //     setBuscar(false)
  //   }
  // }, [buscar])

  return (
    <>
      <Grid container sx={{justifyContent: 'space-between'}} >

        <Grid item xs={3.8}  sx={{ ...shadowContainer, justifyContent: 'flex-start', display: 'flex', alignItems: 'center' }} className={classes.grid}>
          <Autocomplete
            sx={{ marginRight: '8px', minWidth: '300px' }}
            defaultValue={''}
            disabled={clientesLoading}
            options={clientesLoading ? [{ nombre: "Cargando..." }] : listaClientes}
            getOptionLabel={(option) => option}
            renderInput={(params) => <TextField {...params} size='small' label={clientesLoading ? 'Cargando...' : cliente ? 'Clientes' : 'Todos'} variant='outlined' />}
            onChange={(_, value, reason) => {
              reason === 'clear' ?
                setCliente(''):
                setCliente(value)
            }}
          />

          <Button
            className={classes.button}
            variant="contained"
            onClick={() => {
              setParamsFilter({...paramsFilter, nombre: cliente, limit: 50, skip: 0 });
              setParams({...params, nombre: cliente, limit: 50, skip: 0}) 
            }}
          >
            BUSCAR
          </Button>

        </Grid>

        <Grid item  sx={{alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
         <PaperOutlined variant={(datavencidos > 0) ? 'outlined' : 'elevation'}>
          <Grid container sx={{justifyContent: 'space-evenly', alignItems: 'center'}}>
            <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600}} color='text.primary'> Vencidos:
             <ChipAlert
              sx={{
                [`& .${chipClasses.icon}`]: {
                  color: "white"
                }
              }}
              icon={datavencidos > 0 ? <WarningIcon /> : <></>} label={datavencidos}/>
            </Typography>
            { !params.vencidos &&
              <Link
                xs={1}
                sx={{ fontSize: '18px', fontWeight: 600}}
                component="button"
                variant="body2"
                onClick={() => {
                 setParams({...params, vencidos: true, por_expirar: false })
                 setParamsFilter({...params, vencidos: true, por_expirar: false})
                }}
              >
              Ver
              </Link>
            }
            { params.vencidos &&
              <Link
                xs={1}
                sx={{ fontSize: '18px', fontWeight: 600}}
                component="button"
                variant="body2"
                onClick={() => {
                 setParams({...params, vencidos: false, por_expirar: false })
                 setParamsFilter({...params, vencidos: false, por_expirar: false })
                }}
              >
              Ver Todo
              </Link>
            }
          </Grid>
         </PaperOutlined>
        </Grid>

        <Grid item  sx={{alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={4}>
         <PaperOutlinedWarning variant={(data > 0) ? 'outlined' : 'elevation'}>
          <Grid container sx={{justifyContent: 'space-evenly', alignItems: 'center'}}>
            <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600}} color='text.primary'> Por Expirar:
             <ChipAlertWarning
              sx={{
                [`& .${chipClasses.icon}`]: {
                  color: "white"
                }
              }}
              icon={data > 0 ? <WarningIcon /> : <></>} label={data}/>
            </Typography>
            { !params.por_expirar &&
              <Link
                xs={1}
                sx={{ fontSize: '18px', fontWeight: 600}}
                component="button"
                variant="body2"
                onClick={() => {
                 setParams({...params, por_expirar: true, vencidos: false })
                 setParamsFilter({...params, por_expirar: true, vencidos: false })
                }}
              >
              Ver
              </Link>
            }
            { params.por_expirar &&
              <Link
                xs={1}
                sx={{ fontSize: '18px', fontWeight: 600}}
                component="button"
                variant="body2"
                onClick={() => {
                 setParams({...params, por_expirar: false, vencidos: false })
                 setParamsFilter({...params, por_expirar: false, vencidos: false })
                }}
              >
              Ver Todo
              </Link>
            }
          </Grid>
         </PaperOutlinedWarning>
        </Grid>

      </Grid>



    </>
  )
}

