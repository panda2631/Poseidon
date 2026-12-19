'use client';

import { useState } from 'react';
import NextLink from 'next/link';

import {
  Breadcrumbs,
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

import Page from '@/components/Page';
import { shadowContainer } from '@/components/containerStyle';
import CrearPerfilModalV2 from '@/components/perfiles/CrearPerfilModalV2';
import { RowPerfiles } from '@/components/perfiles/RowPerfiles';
import { TableHeadPerfil } from '@/components/perfiles/TableHeadPerfil';
import useGetPerfilesData from '@/hooks/api/home/useGetPerfilesData';
import useGetUsuarios from '@/hooks/api/perfiles/useGetUsuarios';
import { perfiles_usuario } from '@/utils/headers';

const Perfiles = () => {
  const { data: perfiles } = useGetPerfilesData();
  const {
    data: usuarios,
    fetchData,
    loading: loadingUsuarios,
    error: errorUsuarios
  } = useGetUsuarios();
  const [nombre, setNombre] = useState('');
  const [copy, setCopy] = useState([]);

  const handleChangeNombre = ({ target: { value } }) => {
    if (value.length > 0) {
      const newUsers = (usuarios || []).filter((user) =>
        user.fullName.toLowerCase().includes(value.toLowerCase())
      );
      setCopy(newUsers);
    } else {
      setCopy([]);
    }
    setNombre(value);
  };

  return (
    <Page title="Perfiles | Workflow Moya">
      <Container maxWidth="xl">
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ fontSize: '14px', marginBottom: '24px' }}
        >
          <Link component={NextLink} underline="hover" color="inherit" href="/">
            Home
          </Link>
          <Typography sx={{ fontSize: '15px', fontWeight: 600 }} color="text.primary">
            Perfiles
          </Typography>
        </Breadcrumbs>

        <Grid container sx={{ ...shadowContainer, padding: '24px' }}>
          <Grid item xs={10} my="auto">
            <TextField
              label="Nombre"
              sx={{ my: 1 }}
              type="text"
              value={nombre}
              size="small"
              variant="outlined"
              onChange={handleChangeNombre}
            />
          </Grid>
          <Grid item xs={2} my="auto" sx={{ textAlign: 'right' }}>
            <CrearPerfilModalV2
              titulo="Crear Usuario"
              perfiles={perfiles}
              fetchData={fetchData}
            />
          </Grid>
        </Grid>

        <Grid container sx={{ ...shadowContainer }}>
          <TableContainer sx={loadingUsuarios ? { opacity: 0.5 } : undefined}>
            {loadingUsuarios && <LinearProgress />}
            <Table>
              <TableHeadPerfil headers={perfiles_usuario} />
              <TableBody>
                {loadingUsuarios && (
                  <TableRow>
                    <TableCell colSpan={12} align="center">
                      <Typography>Cargando...</Typography>
                    </TableCell>
                  </TableRow>
                )}

                {usuarios &&
                  !errorUsuarios &&
                  copy.length < 1 &&
                  usuarios.map((perfil) => (
                    <RowPerfiles
                      key={perfil._id}
                      perfil={perfil}
                      perfiles={perfiles}
                      fetchData={fetchData}
                    />
                  ))}

                {copy.length > 0 &&
                  copy.map((perfil) => (
                    <RowPerfiles
                      key={perfil._id}
                      perfil={perfil}
                      perfiles={perfiles}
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

export default Perfiles;
