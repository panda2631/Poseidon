'use client';

import { useRouter } from 'next/navigation';
import { Button, Container, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import Page from '@/components/Page';
import tenant from '@/tenants';
import { getStoredUser, isCytProfile } from '@/utils/session';

// ----------------------------------------------------------------------

export default function Unauthorized() {
  const router = useRouter();

  const goToHome = () => {
    const user = getStoredUser();

    if (!user) {
      router.replace(tenant.routes.login);
      return;
    }

    router.replace(
      isCytProfile(user) ? tenant.auth.cytHome : tenant.auth.defaultHome
    );
  };

  return (
    <Page title={`Acceso no autorizado | ${tenant.name}`}>
      <Container
        maxWidth="sm"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          textAlign: 'center'
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 100, color: 'error.main', mb: 3 }} />
        <Typography variant="h4" color="textPrimary" gutterBottom>
          Acceso no autorizado
        </Typography>
        <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
          No tienes permisos para ver esta página. Por favor, contacta al
          administrador si crees que esto es un error.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={goToHome}
          sx={{
            mt: 2,
            px: 4,
            py: 1,
            textTransform: 'none'
          }}
        >
          Ir al inicio
        </Button>
      </Container>
    </Page>
  );
}
