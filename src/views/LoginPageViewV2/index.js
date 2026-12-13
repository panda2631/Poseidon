'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { styled } from '@mui/material/styles';

import Page from '@/components/Page';
import { MotionContainer, varFadeInDown } from '@/components/Animate';
import clienteAxiosCloud from '@/config/axiosCloud';
import tenant from '@/tenants';
import { versionMoya } from '@/components/versionMoya';
import {
  clearSession,
  getStoredUser,
  isCytProfile,
  saveSession
} from '@/utils/session';

// ----------------------------------------------------------------------

const loginTexts = tenant.texts?.loginPage || {};
const assets = tenant.assets || {};
const routes = tenant.routes || {};
const endpoints = tenant.endpoints || {};

const logo = tenant.logos?.single;
const background = assets.loginBackground;
const illustration = assets.loginIllustration;
const partnerLogo = assets.partnerLogo;

//------ style -------- //

const RootStyle = styled(Page)(({ theme }) => ({
  [theme.breakpoints.up('md')]: {
    display: 'flex'
  }
}));

const GridLogo = styled(Grid)(({ theme }) => ({
  [theme.breakpoints.up('md')]: {
    display: 'none'
  },
  display: 'flex',
  justifyContent: 'center'
}));

const SectionStyle = styled(Card)(({ theme }) => ({
  [theme.breakpoints.down('md')]: {
    display: 'none'
  },
  width: '100%',
  maxWidth: '40%',
  display: 'flex',
  minHeight: '100vh',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 4,
  order: 1,
  borderRadius: 0,
  backgroundColor: theme.palette.primary.main
}));

const ContentStyle = styled('div')(({ theme }) => ({
  margin: 0,
  display: 'flex',
  borderRadius: 8,
  flexDirection: 'column',
  justifyContent: 'center',
  boxShadow: '0px 4px 18px #B2B2B2',
  backgroundColor: '#FFFF',
  padding: theme.spacing(4, 4)
}));

//------ style -------- //

export default function LoginPageView() {
  const router = useRouter();

  const [successMessage, setSuccessMessage] = useState(undefined);
  const [errorMessage, setErrorMessage] = useState(undefined);
  const [showMessage, setShow] = useState(false);
  const [buttonLoginEnabled, setButtonLoginEnabled] = useState(true);
  const [user, setUser] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [userError, setUserError] = useState(false);
  const [userLabel, setUserLabel] = useState('');

  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [passwordLabel, setPasswordLabel] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleClose = () => {
    setShow(false);
    setErrorMessage(undefined);
    setSuccessMessage(undefined);
  };

  const handleShowPassword = () => {
    setShowPassword((show) => !show);
  };

  const handleLogin = () => {
    const trimmedUser = user.trim();
    let hasError = false;

    if (trimmedUser.length > 0) {
      setUserError(false);
      setUserLabel('');
    } else {
      setUserError(true);
      setUserLabel('Debes ingresar un usuario para iniciar sesión');
      hasError = true;
    }

    if (password.length > 0) {
      setPasswordError(false);
      setPasswordLabel('');
    } else {
      setPasswordError(true);
      setPasswordLabel('Debes ingresar una contraseña para iniciar sesión');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    if (!endpoints.login) {
      setErrorMessage(loginTexts.missingEndpoint);
      setShow(true);
      return;
    }

    setCargando(true);
    setButtonLoginEnabled(false);

    clienteAxiosCloud
      .post(
        endpoints.login,
        { email: trimmedUser, password },
        { headers: { api_key: tenant.api?.apiKey } }
      )
      .then((result) => {
        const dataResponse = result.data;
        saveSession(dataResponse?.data);

        setSuccessMessage('Inicio de sesión exitoso.');
        setShow(true);

        const sessionUser = getStoredUser();
        const target = isCytProfile(sessionUser)
          ? tenant.auth.cytHome
          : tenant.auth.defaultHome;

        setTimeout(() => {
          router.replace(target);
          setCargando(false);
        }, 1000);
      })
      .catch((error) => {
        setCargando(false);

        let errorResponse = {
          message:
            'No se logró realizar la conexión con los servicios. Favor contactar al área de sistemas.'
        };

        if (error.response && error.response.data) {
          errorResponse = error.response.data;
        }

        setErrorMessage(
          errorResponse?.message ?? 'Ocurrió un error al iniciar sesión.'
        );
        setShow(true);
        setButtonLoginEnabled(true);
      });
  };

  useEffect(() => {
    clearSession();
  }, []);

  const handleEnter = (event) => {
    if (event.key.toLowerCase() === 'enter') {
      handleLogin();
    }
  };

  return (
    <RootStyle title={loginTexts.metaTitle || tenant.name}>
      <SectionStyle>
        {logo && (
          <Box
            component="img"
            src={logo}
            width="50%"
            alt={`logo-${tenant.key}`}
          />
        )}
        {loginTexts.brandSector && (
          <Typography color="#FFFF" variant="h5" gutterBottom mt={2}>
            {loginTexts.brandSector}
          </Typography>
        )}
        {illustration && (
          <Box
            component="img"
            src={illustration}
            width="80%"
            alt="login-illustration"
          />
        )}
      </SectionStyle>

      <Container
        maxWidth={false}
        disableGutters
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...(background
            ? {
                backgroundImage: `url(${background})`,
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: 'cover'
              }
            : { backgroundColor: 'background.default' }),
          height: '100vh',
          width: '100vw'
        }}
      >
        <MotionContainer initial="initial" open>
          <motion.div variants={varFadeInDown}>
            <ContentStyle>
              <GridLogo>
                {logo && (
                  <Box
                    component="img"
                    src={logo}
                    width="40%"
                    alt={`logo-${tenant.key}`}
                  />
                )}
              </GridLogo>

              <Stack direction="row" alignItems="center" sx={{ mb: 4 }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="h3"
                    sx={{ px: 5, mb: 1, textAlign: 'center' }}
                  >
                    {loginTexts.welcome}
                  </Typography>
                  <Typography
                    sx={{ color: 'text.secondary', textAlign: 'center' }}
                  >
                    {loginTexts.subtitle}
                  </Typography>
                </Box>
              </Stack>

              <FormControl fullWidth autoComplete="off">
                <Stack spacing={3}>
                  <TextField
                    error={userError}
                    id="txtUsuario"
                    label={loginTexts.userLabel}
                    type="email"
                    placeholder={loginTexts.userPlaceholder}
                    variant="outlined"
                    helperText={userLabel}
                    onChange={(e) => {
                      setUser(e.target.value);
                      setUserError(false);
                      setUserLabel('');
                    }}
                    onKeyDown={(e) => handleEnter(e)}
                    size="small"
                    sx={{ width: '100%' }}
                  />

                  <TextField
                    error={passwordError}
                    id="txtContraseña"
                    type={showPassword ? 'text' : 'password'}
                    label={loginTexts.passwordLabel}
                    placeholder={loginTexts.passwordPlaceholder}
                    variant="outlined"
                    helperText={passwordLabel}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={handleShowPassword} edge="end">
                            {showPassword ? (
                              <VisibilityOffIcon />
                            ) : (
                              <RemoveRedEyeIcon />
                            )}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError(false);
                      setPasswordLabel('');
                    }}
                    onKeyDown={(e) => handleEnter(e)}
                    size="small"
                    sx={{ width: '100%' }}
                  />

                  <Stack direction="row" alignItems="flex-end" sx={{ mb: 4 }}>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography
                        sx={{
                          color: 'text.secondary',
                          textAlign: 'center',
                          cursor: 'pointer'
                        }}
                        onClick={() => router.push(routes.recoverPassword)}
                      >
                        {loginTexts.forgotPassword}
                      </Typography>
                    </Box>
                  </Stack>

                  <Button
                    fullWidth
                    id="btnIngresar"
                    size="large"
                    variant="contained"
                    disabled={cargando || !buttonLoginEnabled}
                    style={{ padding: '10px 60px' }}
                    onClick={handleLogin}
                  >
                    {cargando ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      loginTexts.submit
                    )}
                  </Button>

                  {errorMessage && (
                    <Snackbar
                      open={showMessage}
                      autoHideDuration={6000}
                      onClose={handleClose}
                    >
                      <Alert onClose={handleClose} severity="error">
                        {errorMessage}
                      </Alert>
                    </Snackbar>
                  )}

                  {successMessage && (
                    <Snackbar
                      open={showMessage}
                      autoHideDuration={6000}
                      onClose={handleClose}
                    >
                      <Alert onClose={handleClose} severity="success">
                        {successMessage}
                      </Alert>
                    </Snackbar>
                  )}
                </Stack>
              </FormControl>
            </ContentStyle>
          </motion.div>
        </MotionContainer>

        <Grid
          sx={{
            position: 'absolute',
            right: '24px',
            bottom: '24px'
          }}
        >
          <Grid sx={{ display: 'flex', alignItems: 'center' }} gap={2}>
            {partnerLogo && (
              <Box
                component="img"
                src={partnerLogo}
                width="32px"
                alt="partner-logo"
              />
            )}
            <Typography fontWeight="bold">{versionMoya}</Typography>
          </Grid>
        </Grid>
      </Container>
    </RootStyle>
  );
}
