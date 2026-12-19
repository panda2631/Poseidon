"use client";

import { Box, Breadcrumbs, Button, Card, CardContent, Container, Grid, Link, Tab, Tabs, Typography } from '@mui/material';
import Page from '@/components/Page'

import Ejecutivos from '@/icons/ModulosIcons/employee.svg'
import Operaciones from '@/icons/ModulosIcons/worker.svg'
import Recepcion from '@/icons/ModulosIcons/receptionist.svg'
import Controller from '@/icons/ModulosIcons/operator.svg'
import Pedidores from '@/icons/ModulosIcons/project.svg'
import Verifica from '@/icons/ModulosIcons/complain.svg'
import Naviera from '@/icons/ModulosIcons/sailor.svg'
import Tesoreria from '@/icons/ModulosIcons/bank.svg'
import Profile from '@/icons/ModulosIcons/personal-information.svg'
import Search from '@/icons/ModulosIcons/search.svg'

import { useState } from 'react';
import NextLink from 'next/link';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const gestion = [
  { title: 'Ejecutivos', img: Ejecutivos, href: '/mi-gestion-ejecutivo', disabled: false },
  { title: 'Pedidores', img: Pedidores, href: '/mi-gestion-pedidores', disabled: false },
  { title: 'RecepciÃ³n', img: Recepcion, href: '/mi-gestion-recepcion', disabled: false },
  { title: 'Verifica', img: Verifica, href: '/mi-gestion-verifica', disabled: true },
  { title: 'Operaciones', img: Operaciones, href: '/mi-gestion', disabled: false },
  { title: 'Naviera', img: Naviera, href: '/mi-gestion-naviera', disabled: true },
  { title: 'Controller', img: Controller, href: '/mi-gestion-controller', disabled: false },
  { title: 'Resumen Despacho', img: Search, href: '/resumen-despachos', disabled: false }
]

const contable = [
  { title: 'TesorerÃ­a', img: Tesoreria, href: '/pagos-tgr' }
]

const mantencion = [
  { title: 'Editar Perfiles', img: Profile, href: '/perfiles' },
  { title: 'Editar Grupos', img: Ejecutivos, href: '/grupos' }
]


const perfil = ((typeof getUsuarioLogeado === 'function' ? getUsuarioLogeado() : getUsuarioLogeado) || {}).perfil || {};


function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Grid container >
          {children}
        </Grid>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

export default function MiGestionGerencia() {

  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Page title="Mi gestiÃ³n">
      <Container maxWidth="xl">

        <Breadcrumbs aria-label='breadcrumb' sx={{ fontSize: '14px', marginBottom: '24px' }}>
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color='text.primary'>Mi GestiÃ³n {perfil.nombre}</Typography>
        </Breadcrumbs>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={value} onChange={handleChange} aria-label="tab" >
            <Tab label="GestiÃ³n" {...a11yProps(0)} sx={{ paddingX: 4 }} style={{ marginRight: 0 }} />
            <Tab label="Contable" {...a11yProps(1)} sx={{ paddingX: 4 }} style={{ marginRight: 0 }} />
            <Tab label="MantenciÃ³n" {...a11yProps(2)} sx={{ paddingX: 4 }} style={{ marginRight: 0 }} />
          </Tabs>
        </Box>

        <TabPanel value={value} index={0}>
          <Grid container spacing={2}>
            {
              gestion.map(({ title, img, href, disabled }) => (
                <Grid item xs={12} md={3} key={title}>
                  <Card variant='outlined' sx={{ backgroundColor: disabled === true && '#d4d4d4' }}>
                    <Button fullWidth component={NextLink} href={href} disabled={disabled}>
                      <CardContent>
                        <img style={{ display: 'box', margin: 'auto', filter: disabled === true && 'grayscale(100%)' }} width='60px' src={img} alt={title} />
                        <Typography textAlign='center' mt={2} mb={0} sx={{ fontSize: 16, fontWeight: 700 }} color='text.primary' gutterBottom>
                          {title}
                        </Typography>
                      </CardContent>
                    </Button>
                  </Card>
                </Grid>
              ))
            }
          </Grid>
        </TabPanel>

        <TabPanel value={value} index={1}>
          <Grid container spacing={2}>
            {
              contable.map(({ title, img, href }) => (
                <Grid item xs={12} md={3} key={title}>
                  <Card variant="outlined">
                    <Button fullWidth href={href}>
                      <CardContent>
                        <img style={{ display: 'box', margin: 'auto' }} width='60px' src={img} alt={title} />
                        <Typography textAlign='center' mt={2} mb={0} sx={{ fontSize: 16, fontWeight: 700 }} color='text.primary' gutterBottom>
                          {title}
                        </Typography>
                      </CardContent>
                    </Button>
                  </Card>
                </Grid>
              ))
            }
          </Grid>
        </TabPanel>

        <TabPanel value={value} index={2}>
          <Grid container spacing={2}>
            {
              mantencion.map(({ title, img, href }) => (
                <Grid item xs={12} md={3} key={title}>
                  <Card variant="outlined">
                    <Button fullWidth href={href}>
                      <CardContent>
                        <img style={{ display: 'box', margin: 'auto' }} width='60px' src={img} alt={title} />
                        <Typography textAlign='center' mt={2} mb={0} sx={{ fontSize: 16, fontWeight: 700 }} color='text.primary' gutterBottom>
                          {title}
                        </Typography>
                      </CardContent>
                    </Button>
                  </Card>
                </Grid>
              ))
            }
          </Grid>
        </TabPanel>

      </Container>
    </Page>
  )
}



