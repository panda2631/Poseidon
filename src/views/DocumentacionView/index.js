'use client';

import NextLink from 'next/link';

import {
  Breadcrumbs,
  Container,
  Divider,
  Grid,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';
import FilePresentIcon from '@mui/icons-material/FilePresent';

import Page from '@/components/Page';
import { shadowContainer } from '@/components/containerStyle';
import { storageDocumentUrl } from '@/config/axios';

const documentacion = [
  { titulo: 'Login', url: storageDocumentUrl('documentacion/inicioSesion_v1_16.pdf') },
  {
    titulo: 'Consulta Manifiesto',
    url: storageDocumentUrl('documentacion/consultaManifiesto_v1_16.pdf')
  },
  {
    titulo: 'Credenciales',
    url: storageDocumentUrl('documentacion/credenciales_v1_16.pdf')
  },
  {
    titulo: 'Feedback',
    url: storageDocumentUrl('documentacion/feedback_v1_16.pdf')
  },
  {
    titulo: 'Resumen de despacho',
    url: storageDocumentUrl('documentacion/resumenDespacho_v1_16.pdf')
  },
  {
    titulo: 'Documentación',
    url: storageDocumentUrl('documentacion/documentacion_v1_16.pdf')
  }
];

const DocumentacionView = () => (
  <Page title="Documentacion | Workflow Moya">
    <Container maxWidth="xl">
      <Breadcrumbs
        aria-label="breadcrumb"
        sx={{ fontSize: '14px', marginBottom: '24px' }}
      >
        <Link component={NextLink} underline="hover" color="inherit" href="/">
          Home
        </Link>
        <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
          Documentacion
        </Typography>
      </Breadcrumbs>

      <Grid container sx={{ ...shadowContainer, padding: '24px' }}>
        <Grid item xs={12} mb={2}>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Descarga la documentacion necesaria
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <List component="nav">
            {documentacion.map((file, index) => (
              <div key={file.titulo}>
                <ListItemButton
                  sx={{ paddingY: '12px' }}
                  component="a"
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ListItemText primary={`${index + 1}. ${file.titulo}`} />
                  <ListItemIcon>
                    <FilePresentIcon />
                  </ListItemIcon>
                </ListItemButton>
                <Divider />
              </div>
            ))}
          </List>
        </Grid>
      </Grid>
    </Container>
  </Page>
);

export default DocumentacionView;
