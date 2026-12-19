'use client';

import { useEffect, useState } from 'react';

import {
  Autocomplete,
  Button,
  Container,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography
} from '@mui/material';
import Swal from 'sweetalert2';

import RowEstadoRobot from '@/components/EstadoRobots/RowEstadoRobot';
import Page from '@/components/Page';
import { getHistorialRobot } from '@/api';
import { container_shadow } from '@/views/DespachoController';
import { estadoRobots } from '@/utils/headers';

const EstadoRobot = () => {
  const [params, setParams] = useState({
    limit: 50,
    rowsPerPage: 50,
    skip: 0,
    paginaActual: 0,
    numero_robot: '619e564ff1abdd7210facdbd',
    input_numero_robot: 'Inscripción Valparaíso',
    buscar: true,
    busqueda_sigat: false
  });
  const [historial, setHistorial] = useState(undefined);
  const [ordenarPor, setOrdenarPor] = useState('');
  const [orden, setOrden] = useState('asc');

  useEffect(() => {
    obtenerHistorialRobot('619e564ff1abdd7210facdbd');
  }, []);

  const setSorted = (nombre) => () => {
    const isAsc = ordenarPor === nombre && orden === 'asc';
    setOrden(isAsc ? 'desc' : 'asc');
    setOrdenarPor(nombre);

    setParams((p) => {
      const nuevo = { ...p };
      delete nuevo.sort_despacho;
      delete nuevo.sort_cliente;
      delete nuevo.sort_din;
      delete nuevo.sort_fecha_aceptacion;
      delete nuevo.sort_fecha_pago;
      return { ...nuevo, [nombre]: isAsc ? -1 : 1, buscar: true };
    });
  };

  const obtenerHistorialRobot = async (idRobot) => {
    setHistorial(undefined);
    const fechaBusqueda = new Date(
      new Date().setDate(new Date().getDate() - 9)
    );
    const obj = {
      fecha: fechaBusqueda.toISOString(),
      id: idRobot
    };
    const data = await getHistorialRobot(obj);
    setHistorial(data);
  };

  const handleChange = (name, value) => {
    if (value === 'Consultas y Procesos') {
      setParams({
        ...params,
        [name]: '61952bf249778dccd528a5e0',
        input_numero_robot: value
      });
      obtenerHistorialRobot('61952bf249778dccd528a5e0');
    } else if (value === 'Inscripción Valparaíso') {
      setParams({
        ...params,
        [name]: '619e564ff1abdd7210facdbd',
        input_numero_robot: value
      });
      obtenerHistorialRobot('619e564ff1abdd7210facdbd');
    } else {
      setParams({ ...params, [name]: undefined, input_numero_robot: undefined });
    }
  };

  const actualizarListado = () => {
    if (params.input_numero_robot) {
      Swal.fire({
        icon: 'warning',
        title: 'Actualizando...',
        text: 'Espere unos segundos mientras buscamos nuevos registros.',
        showConfirmButton: false,
        timer: 3000
      });
      handleChange('numero_robot', params.input_numero_robot);
    }
  };

  const robots = ['Consultas y Procesos', 'Inscripción Valparaíso'];
  const isArray = Array.isArray(historial);

  return (
    <Page title="Estado Robots | Workflow Moya">
      <Container maxWidth="xl">
        <Grid container sx={{ ...container_shadow }}>
          <Grid item xs={12} mb={1} mx={2}>
            <Typography sx={{ fontWeight: 'bold' }}>Estado de Robots</Typography>
          </Grid>
          <Grid item xs={6} mb={1}>
            <Autocomplete
              style={{ width: 400 }}
              options={robots}
              value={params.input_numero_robot}
              sx={{ width: { xs: '70%', md: '40%', lg: '20%' }, my: 2 }}
              getOptionLabel={(option) => option || ''}
              inputValue={params.input_numero_robot}
              renderInput={(paramsInput) => (
                <TextField
                  {...paramsInput}
                  label="Seleccionar Robot"
                  variant="outlined"
                  size="small"
                />
              )}
              onInputChange={(event, newInputValue) => {
                setParams((oldState) => ({
                  ...oldState,
                  input_numero_robot: newInputValue,
                  paginaActual: 0,
                  skip: 0
                }));
              }}
              onChange={(event, newValue) =>
                handleChange('numero_robot', newValue)
              }
            />
          </Grid>
          <Grid item xs={6} mb={1} px={2}>
            <Button
              variant="contained"
              sx={{
                ml: { xs: 1, md: 3 },
                my: 'auto',
                mt: '2px',
                float: 'right'
              }}
              onClick={actualizarListado}
            >
              Actualizar Listado
            </Button>
          </Grid>
        </Grid>

        <Grid container sx={{ ...container_shadow }}>
          <Grid item xs={12}>
            {params.numero_robot ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      {estadoRobots.map((header) => (
                        <TableCell key={header.title} {...header.props}>
                          {header.key ? (
                            <TableSortLabel
                              active={ordenarPor === header.key}
                              direction={orden}
                              onClick={setSorted(header.key)}
                            >
                              {header.title}
                            </TableSortLabel>
                          ) : (
                            header.title
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {isArray && historial.length > 0 ? (
                      historial.map((robot, index) => (
                        <RowEstadoRobot
                          key={robot.ReleaseName || index}
                          robot={robot}
                        />
                      ))
                    ) : isArray && historial.length < 1 ? (
                      <Typography sx={{ color: '#FF8000' }} my={5} mx={2}>
                        No se encontraron registros para este robot.
                      </Typography>
                    ) : (
                      <Typography sx={{ color: '#FF8000' }} my={5} mx={2}>
                        Cargando información del historial...
                      </Typography>
                    )}
                  </TableBody>
                </Table>
                <TablePagination
                  labelRowsPerPage="Procesos por página:"
                  rowsPerPageOptions={[50]}
                  component="div"
                  count={historial?.length || 0}
                  rowsPerPage={50}
                  page={Math.max(0, Math.floor((params.skip || 0) / 50))}
                  onPageChange={(event, newPage) => {
                    setParams((v) => ({
                      ...v,
                      skip: newPage * v.rowsPerPage,
                      limit: newPage * v.rowsPerPage + v.rowsPerPage,
                      paginaActual: newPage,
                      buscar: true
                    }));
                  }}
                  onRowsPerPageChange={(event) => {
                    setParams((v) => ({
                      ...v,
                      limit: Number(event.target.value),
                      rowsPerPage: Number(event.target.value),
                      paginaActual: 0,
                      skip: 0,
                      buscar: true
                    }));
                  }}
                />
              </TableContainer>
            ) : (
              <Typography align="center">
                Seleccione un Robot para desplegar la información.
              </Typography>
            )}
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
};

export default EstadoRobot;
