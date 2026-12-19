'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Breadcrumbs, Button, Container, Grid, Link as MuiLink, Typography } from '@mui/material';
import NextLink from 'next/link';
import Swal from 'sweetalert2';

import clienteAxiosCloud from '@/config/axiosCloud';
import Page from '@/components/Page';
import tenant from '@/tenants';

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

const PUERTOS = [
  { value: '906', nombre: 'SAN ANTONIO' },
  { value: '905', nombre: 'VALPARAISO' },
  { value: '931', nombre: 'ANCUD' },
  { value: '903', nombre: 'ANTOFAGASTA' },
  { value: '901', nombre: 'ARICA' },
  { value: '942', nombre: 'CABO NEGRO' },
  { value: '205', nombre: 'CALBUCO' },
  { value: '918', nombre: 'CALDERA' },
  { value: '919', nombre: 'CALDERILLA' },
  { value: '950', nombre: 'CALETA COLOSO' },
  { value: '932', nombre: 'CASTRO' },
  { value: '911', nombre: 'CHACABUCO/PTO.AYSEN' },
  { value: '934', nombre: 'CHAITEN' },
  { value: '917', nombre: 'CHANARAL / BARQUITO' },
  { value: '940', nombre: 'CLARENCIA' },
  { value: '923', nombre: 'CONSTITUCION' },
  { value: '904', nombre: 'COQUIMBO' },
  { value: '926', nombre: 'CORONEL' },
  { value: '930', nombre: 'CORRAL' },
  { value: '819', nombre: 'ESCUADRON' },
  { value: '821', nombre: 'ESPERANZA' },
  { value: '999', nombre: 'GNL MEJILLONES' },
  { value: '941', nombre: 'GREGORIO' },
  { value: '937', nombre: 'GUARELLO' },
  { value: '946', nombre: 'GUAYACAN' },
  { value: '818', nombre: 'HUACHIPATO' },
  { value: '920', nombre: 'HUASCO / GUACOLDA' },
  { value: '902', nombre: 'IQUIQUE' },
  { value: '929', nombre: 'ISLA DE PASCUA' },
  { value: '922', nombre: 'JUAN FERNANDEZ' },
  { value: '928', nombre: 'LEBU' },
  { value: '909', nombre: 'LIRQUEN' },
  { value: '199', nombre: 'LOS VILOS' },
  { value: '927', nombre: 'LOTA' },
  { value: '915', nombre: 'MEJILLONES' },
  { value: '206', nombre: 'MICHILLA' },
  { value: '936', nombre: 'NATALES' },
  { value: '997', nombre: 'OTROS PTOS.CHILENOS' },
  { value: '947', nombre: 'PASO PEHUENCHE' },
  { value: '204', nombre: 'PATACHE' },
  { value: '913', nombre: 'PATILLOS' },
  { value: '925', nombre: 'PENCO' },
  { value: '939', nombre: 'PERCY' },
  { value: '208', nombre: 'POSEIDON' },
  { value: '938', nombre: 'PUERTO ANDINO' },
  { value: '207', nombre: 'PUERTO ANGAMOS' },
  { value: '817', nombre: 'PUERTO CABO FROWARD' },
  { value: '910', nombre: 'PUERTO MONTT' },
  { value: '943', nombre: 'PUERTO WILLIAMS' },
  { value: '912', nombre: 'PUNTA ARENAS' },
  { value: '933', nombre: 'QUELLON' },
  { value: '921', nombre: 'QUINTERO' },
  { value: '908', nombre: 'SAN VICENTE' },
  { value: '907', nombre: 'TALCAHUANO' },
  { value: '916', nombre: 'TALTAL' },
  { value: '944', nombre: 'TER.ANTARTICO CHILEN' },
  { value: '820', nombre: 'TERQUIM' },
  { value: '914', nombre: 'TOCOPILLA' },
  { value: '924', nombre: 'TOME' },
  { value: '935', nombre: 'TORTEL' },
  { value: '209', nombre: 'TRES PUENTES' },
  { value: '948', nombre: 'VENTANAS' },
  { value: '952', nombre: 'ZONA FRANCA IQUIQUE' },
  { value: '953', nombre: 'ZONA FRANCA PTA AREN' }
];

const ManifestacionNaviera = () => {
  const iframeRef = useRef(null);
  const [anios, setAnios] = useState([]);
  const [state, setState] = useState({
    Puerto: '906',
    Anio: undefined,
    Mes: undefined
  });

  useEffect(() => {
    const today = new Date();
    const yearHoy = today.getFullYear();
    const mesHoy = today.getMonth() + 1;
    const years = [];

    for (let inicio = 2019; inicio <= yearHoy; inicio += 1) {
      years.push(inicio);
    }

    setAnios(years);
    setState({
      Puerto: '906',
      Anio: String(yearHoy),
      Mes: MESES[mesHoy - 1]
    });

    async function consultarComext() {
      try {
        const response = await clienteAxiosCloud.post('/aduana/comextAduana', {
          puerto: '906',
          anio: String(yearHoy),
          mes: String(mesHoy)
        });

        if (response.status === 200 && iframeRef.current) {
          const htmlDocumentoDin = response.data;
          iframeRef.current.src = `data:text/html;charset=utf-8,${encodeURIComponent(htmlDocumentoDin)}`;
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No fue posible obtener la manifestación naviera.'
        });
      }
    }

    consultarComext();
  }, []);

  function handleChange(value, name) {
    setState((prev) => ({ ...prev, [name]: value }));
  }

  async function consultarData() {
    if (!state.Anio || !state.Mes || !state.Puerto) {
      Swal.fire({
        icon: 'warning',
        title: 'Falta información',
        text: 'Debe seleccionar un Puerto para realizar la búsqueda.'
      });
      return;
    }

    const numeroMes = MESES.findIndex((element) => element === state.Mes) + 1;

    try {
      const response = await clienteAxiosCloud.post('/aduana/comextAduana', {
        puerto: state.Puerto,
        anio: state.Anio,
        mes: numeroMes.toString()
      });

      if (response.data?.status === 404) {
        Swal.fire({
          icon: 'info',
          title: 'No hay resultados',
          text: 'Es posible que los filtros seleccionados no coincidan con información en la base de datos.'
        });
      } else if (response.status === 200 && iframeRef.current) {
        const htmlDocumentoDin = response.data;
        iframeRef.current.src = `data:text/html;charset=utf-8,${encodeURIComponent(htmlDocumentoDin)}`;
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No fue posible obtener la manifestación naviera.'
      });
    }
  }

  return (
    <Page title={`Consulta Manifestación | ${tenant.texts.appName}`}>
      <Container maxWidth="xl">
        <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <MuiLink component={NextLink} underline="hover" color="inherit" href="/home">
            Home
          </MuiLink>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Manifestacion Naviera
          </Typography>
        </Breadcrumbs>

        <Grid item xs={12} sx={{ backgroundColor: '#FFF', pl: 2, py: 2, borderRadius: '8px' }}>
          <Grid container>
            <Grid item xs="auto">
              <select
                value={state.Puerto}
                onChange={(e) => handleChange(e.target.value, 'Puerto')}
              >
                <option disabled>SELECCIONAR PUERTO</option>
                {PUERTOS.map((puerto) => (
                  <option key={puerto.value} value={puerto.value}>
                    {puerto.nombre}
                  </option>
                ))}
              </select>
            </Grid>
            <Grid item xs="auto" sx={{ mx: 1 }}>
              <select
                value={state.Anio ?? ''}
                onChange={(e) => handleChange(e.target.value, 'Anio')}
              >
                <option disabled value="">
                  {state.Anio || ''}
                </option>
                {anios.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </Grid>
            <Grid item xs="auto">
              <select
                value={state.Mes ?? ''}
                onChange={(e) => handleChange(e.target.value, 'Mes')}
              >
                <option disabled value="">
                  {state.Mes || ''}
                </option>
                {MESES.map((mes) => (
                  <option key={mes} value={mes}>
                    {mes}
                  </option>
                ))}
              </select>
            </Grid>
            <Grid item xs="auto">
              <Button
                variant="contained"
                sx={{ height: '40px', ml: 2 }}
                onClick={consultarData}
              >
                BUSCAR
              </Button>
            </Grid>
          </Grid>
        </Grid>

        <Box
          sx={{
            backgroundColor: '#FFF',
            pl: 2,
            py: 2,
            mt: 1,
            borderRadius: '8px'
          }}
        >
          <iframe
            ref={iframeRef}
            title="Comext Aduana"
            width="100%"
            style={{
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#FFF'
            }}
          />
        </Box>
      </Container>
    </Page>
  );
};

export default ManifestacionNaviera;
