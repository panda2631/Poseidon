'use client';

import NextLink from 'next/link';
import { Breadcrumbs, Button, Card, CardContent, Container, Grid, Link, Typography } from '@mui/material';

import Page from '@/components/Page';
import Operaciones from '@/icons/ModulosIcons/worker.svg';
import Pedidores from '@/icons/ModulosIcons/project.svg';

const gestion = [
  { title: 'Staking', img: Pedidores, href: '/cyt-dia-staking', disabled: false },
  { title: 'Contenedor', img: Operaciones, href: '/cyt-contenedor-aduana', disabled: false }
];

const MiGestionCyT = () => (
  <Page title="Gestión Concha y Toro | POSEIDON">
    <Container maxWidth="xl">
      <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: '14px', marginBottom: '24px' }}>
        <Link component={NextLink} underline="hover" color="inherit" href="/">
          Home
        </Link>
        <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
          Gestión Concha y Toro
        </Typography>
      </Breadcrumbs>

      <Grid container spacing={2}>
        {gestion.map(({ title, img, href, disabled }, index) => (
          <Grid item xs={12} md={3} key={title || index}>
            <Card variant="outlined" sx={{ backgroundColor: disabled ? '#d4d4d4' : undefined }}>
              <Button fullWidth component={NextLink} href={href} disabled={disabled}>
                <CardContent>
                  <img
                    style={{
                      display: 'block',
                      margin: 'auto',
                      filter: disabled ? 'grayscale(100%)' : undefined
                    }}
                    width="60px"
                    src={img}
                    alt={title}
                  />
                  <Typography
                    textAlign="center"
                    mt={2}
                    mb={0}
                    sx={{ fontSize: 16, fontWeight: 700 }}
                    color="text.primary"
                    gutterBottom
                  >
                    {title}
                  </Typography>
                </CardContent>
              </Button>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Page>
);

export default MiGestionCyT;
