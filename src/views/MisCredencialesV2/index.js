'use client';

import { useEffect, useState } from 'react';
import NextLink from 'next/link';

import {
  Breadcrumbs,
  Container,
  Grid,
  Link,
  Tab,
  Tabs,
  Typography
} from '@mui/material';

import Page from '@/components/Page';
import { ViewCredencialAlmacen } from '@/components/misCredenciales/ViewCredencialAlmacen';
import { ViewCredencialBanco } from '@/components/misCredenciales/ViewCredencialBanco';
import { ViewCrendencialDin } from '@/components/misCredenciales/ViewCrendencialDin';
import { shadowContainer } from '@/components/containerStyle';
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';

const TabPanel = ({ children, value, index, ...other }) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    id={`tab-${index}`}
    aria-labelledby={`tab-${index}`}
    {...other}
  >
    {value === index && children}
  </div>
);

const labelStyle = { padding: '10px 40px', fontSize: '14px' };

const MisCredenciales = () => {
  const user = getUsuarioLogeado() || {};
  const perfil = user?.perfil?.nombre || '';
  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    if (perfil === 'Jefe contable' || perfil === 'Contable Banco') setValue(2);
    if (perfil === 'Verifica') setValue(1);
  }, [perfil]);

  const puedeAlmacen = ['Gerencia', 'Operaciones', 'Sistemas'].includes(perfil);
  const puedeDin = ['Gerencia', 'Verifica', 'Sistemas'].includes(perfil);
  const puedeBanco = ['Gerencia', 'Jefe contable', 'Contable Banco'].includes(
    perfil
  );

  return (
    <Page title="Mis Credenciales | Workflow Moya">
      <Container maxWidth="xl">
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ fontSize: '14px', marginBottom: '24px' }}
        >
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Mis Credenciales
          </Typography>
        </Breadcrumbs>

        <Grid container sx={{ ...shadowContainer }}>
          <Grid item xs={12} mb="10px">
            <Tabs onChange={handleChange} value={value} scrollButtons="auto">
              {puedeAlmacen && (
                <Tab
                  style={{ marginRight: '10px' }}
                  value={0}
                  wrapped
                  label={<span style={labelStyle}>Credencial Almacenes</span>}
                />
              )}
              {puedeDin && (
                <Tab
                  style={{ marginRight: '10px' }}
                  value={1}
                  wrapped
                  label={<span style={labelStyle}>Credencial DIN</span>}
                />
              )}
              {puedeBanco && (
                <Tab
                  style={{ marginRight: '10px' }}
                  value={2}
                  wrapped
                  label={<span style={labelStyle}>Credencial Banco</span>}
                />
              )}
            </Tabs>
          </Grid>
          <Grid item xs={12}>
            {puedeAlmacen && (
              <TabPanel value={value} index={0}>
                <ViewCredencialAlmacen />
              </TabPanel>
            )}
            {puedeDin && (
              <TabPanel value={value} index={1}>
                <ViewCrendencialDin />
              </TabPanel>
            )}
            {puedeBanco && (
              <TabPanel value={value} index={2}>
                <ViewCredencialBanco />
              </TabPanel>
            )}
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
};

export default MisCredenciales;
