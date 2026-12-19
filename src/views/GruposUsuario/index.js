'use client';

import { useState } from 'react';
import NextLink from 'next/link';

import {
  Breadcrumbs,
  Button,
  Container,
  Grid,
  LinearProgress,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TextField,
  Typography
} from '@mui/material';

import CrearEditarGrupoModal from '@/components/GruposUsuario/CrearEditarGrupoModal';
import { RowGrupos } from '@/components/GruposUsuario/RowGrupos';
import Page from '@/components/Page';
import { shadowContainer } from '@/components/containerStyle';
import { TableHeadPerfil } from '@/components/perfiles/TableHeadPerfil';
import useGetGrupos from '@/hooks/api/grupos/useGetGrupos';
import { grupos_usuario } from '@/utils/headers';

const GruposUsuario = () => {
  const [params, setParams] = useState({ nombre: '' });
  const {
    data: grupos,
    fetchData,
    loading: loadingGrupos,
    error: errorGrupos
  } = useGetGrupos(params);

  const handleChangeNombre = ({ target: { value } }) => {
    setParams({ ...params, nombre: value });
  };

  return (
    <Page title="Grupos Usuario | Workflow Moya">
      <Container maxWidth="xl">
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ fontSize: '14px', marginBottom: '24px' }}
        >
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Grupos
          </Typography>
        </Breadcrumbs>

        <Grid container sx={{ ...shadowContainer, padding: '24px' }}>
          <Grid item xs={10} my="auto">
            <TextField
              label="Nombre"
              sx={{ my: 1 }}
              type="text"
              value={params.nombre}
              size="small"
              variant="outlined"
              onChange={handleChangeNombre}
            />
            <Button
              sx={{ ml: 2, my: 1 }}
              variant="contained"
              onClick={() => fetchData()}
            >
              Buscar
            </Button>
          </Grid>
          <Grid item xs={2} my="auto" sx={{ textAlign: 'right' }}>
            <CrearEditarGrupoModal
              titulo="Crear Grupo"
              fetchData={fetchData}
            />
          </Grid>
        </Grid>

        <Grid container sx={{ ...shadowContainer }}>
          <TableContainer sx={loadingGrupos ? { opacity: 0.5 } : undefined}>
            {loadingGrupos && <LinearProgress />}
            <Table>
              <TableHeadPerfil headers={grupos_usuario} />
              <TableBody>
                {loadingGrupos && (
                  <TableRow>
                    <TableCell colSpan={12} align="center">
                      <Typography>Cargando...</Typography>
                    </TableCell>
                  </TableRow>
                )}

                {grupos &&
                  !errorGrupos &&
                  grupos.map((grupo) => (
                    <RowGrupos
                      key={grupo._id}
                      grupo={grupo}
                      fetchData={fetchData}
                    />
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Container>
    </Page>
  );
};

export default GruposUsuario;
