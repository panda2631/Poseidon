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

// ----------------------------------------------------------------------

const recoverTexts = tenant.texts?.recoverPage || {};
const assets = tenant.assets || {};
const routes = tenant.routes || {};
const recoverEndpoints = tenant.endpoints?.recover || {};

const logo = tenant.logos?.single;
const background = assets.loginBackground;

const EMAIL_REGEX =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

function getErrorMessage(error, fallback) {
  if (error?.response?.data) {
    const data = error.response.data;
    return typeof data === 'string' ? data : data?.message || fallback;
  }
  return fallback;
}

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

export default function RecuperarContraseniaView() {
  const router = useRouter();

  const [successMessage, setSuccessMessage] = useState(undefined);
  const [errorMessage, setErrorMessage] = useState(undefined);
  const [showMessage, setShow] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [buttonLoginEnabled, setButtonLoginEnabled] = useState(true);
  const [formularioActual, setFormularioActual] = useState(1);

  const [user, setUser] = useState('');
  const [userError, setUserError] = useState(false);
  const [userLabel, setUserLabel] = useState('');

  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [passwordLabel, setPasswordLabel] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [passwordRepetir, setPasswordRepetir] = useState('');
  const [passwordErrorRepetir, setPasswordErrorRepetir] = useState(false);
  const [passwordLabelRepetir, setPasswordLabelRepetir] = useState('');
  const [showPasswordRepetir, setShowPasswordRepetir] = useState(false);

  const [codigoSeguridad, setCodigoSeguridad] = useState(['', '', '', '']);
  const [seguridadPassword, setSeguridadPassword] = useState(0);
  const [textoSeguridadPassword, setTextoSeguridadPassword] =
    useState('Contraseña muy débil');
  const [segundosRedirigir, setSegundosRedirigir] = useState(10);

  const handleClose = () => {
    setShow(false);
    setErrorMessage(undefined);
    setSuccessMessage(undefined);
  };

  const handleShowPassword = () => {
    setShowPassword((show) => !show);
  };

  const handleShowPasswordRepetir = () => {
    setShowPasswordRepetir((show) => !show);
  };

  const validarSeguridad = (pwString) => {
    let strength = 0;

    strength += /[A-Z]+/.test(pwString) ? 1 : 0;
    strength += /[a-z]+/.test(pwString) ? 1 : 0;
    strength += /[0-9]+/.test(pwString) ? 1 : 0;
    strength += /[\W]+/.test(pwString) ? 1 : 0;
    strength += pwString.length >= 8 ? 1 : 0;

    switch (strength) {
      case 4:
        setSeguridadPassword(1);
        setTextoSeguridadPassword('Contraseña débil');
        return 1;
      case 5:
        setSeguridadPassword(3);
        setTextoSeguridadPassword('Contraseña fuerte');
        return 2;
      default:
        setSeguridadPassword(0);
        setTextoSeguridadPassword('Contraseña muy débil');
        return 0;
    }
  };

  const handleSolicitarCodigo = () => {
    const trimmedUser = user.trim();

    if (trimmedUser.length === 0) {
      setUserError(true);
      setUserLabel(
        'Debes ingresar un usuario para solicitar código de recuperar contraseña'
      );
      return;
    }

    if (!EMAIL_REGEX.test(trimmedUser.toLowerCase())) {
      setUserError(true);
      setUserLabel('El valor ingresado debe tener formato de correo electrónico');
      return;
    }

    setUserError(false);
    setUserLabel('');
    setCargando(true);
    setButtonLoginEnabled(false);

    clienteAxiosCloud
      .post(
        recoverEndpoints.requestCode,
        { email: trimmedUser },
        { headers: { api_key: tenant.api?.apiKey } }
      )
      .then((result) => {
        setCargando(false);
        setButtonLoginEnabled(true);

        if (result.status === 200) {
          setFormularioActual(2);
          setTimeout(() => {
            const element = document.getElementById('txtCodigo1');
            if (element) {
              element.focus();
            }
          }, 500);
        } else if (result.status === 204) {
          setErrorMessage('Usuario no encontrado. Favor intente con otro correo');
          setShow(true);
        } else {
          setErrorMessage(
            'Ocurrió un error al obtener código de recuperar contraseña. Status no controlado'
          );
          setShow(true);
        }
      })
      .catch((error) => {
        setCargando(false);
        setErrorMessage(
          getErrorMessage(
            error,
            'No se logró realizar la conexión con los servicios. Favor contactar al área de sistemas.'
          )
        );
        setShow(true);
        setButtonLoginEnabled(true);
      });
  };

  const handleSolicitudCambiarContrasenia = () => {
    clienteAxiosCloud
      .post(
        recoverEndpoints.changePassword,
        { email: user.trim(), newPassword: password },
        { headers: { api_key: tenant.api?.apiKey } }
      )
      .then((result) => {
        setCargando(false);
        setButtonLoginEnabled(true);

        if (result.status === 200) {
          setSegundosRedirigir(10);
          setFormularioActual(3);
        } else {
          setErrorMessage(
            'Ocurrió un error al obtener código de recuperar contraseña. Status no controlado'
          );
          setShow(true);
        }
      })
      .catch((error) => {
        setCargando(false);
        setErrorMessage(
          getErrorMessage(
            error,
            'No se logró realizar la conexión con los servicios. Favor contactar al área de sistemas.'
          )
        );
        setShow(true);
        setButtonLoginEnabled(true);
      });
  };

  const handleCambiarContrasenia = () => {
    if (codigoSeguridad.filter((cod) => cod !== '').length !== 4) {
      setErrorMessage('Se deben rellenar los todos los códigos');
      setShow(true);
      return;
    }

    if (password.length === 0) {
      setPasswordError(true);
      setPasswordLabel('Se debe ingresar la contraseña');
      return;
    }

    if (passwordRepetir.length === 0) {
      setPasswordErrorRepetir(true);
      setPasswordLabelRepetir('Se debe ingresar nuevamente la contraseña');
      return;
    }

    if (password !== passwordRepetir) {
      setPasswordErrorRepetir(true);
      setPasswordLabelRepetir('Las contraseñas deben ser iguales');
      return;
    }

    if (validarSeguridad(password) !== 2) {
      setPasswordError(true);
      setPasswordLabel('');
      return;
    }

    setPasswordError(false);
    setPasswordLabel('');
    setCargando(true);
    setButtonLoginEnabled(false);

    clienteAxiosCloud
      .post(
        recoverEndpoints.validateCode,
        {
          email: user.trim(),
          codigoRestablecer: `${codigoSeguridad[0]}${codigoSeguridad[1]}${codigoSeguridad[2]}${codigoSeguridad[3]}`
        },
        { headers: { api_key: tenant.api?.apiKey } }
      )
      .then((result) => {
        setCargando(false);
        setButtonLoginEnabled(true);

        if (result.status === 200) {
          handleSolicitudCambiarContrasenia();
        } else {
          setErrorMessage(
            'Ocurrió un error al obtener código de recuperar contraseña. Status no controlado'
          );
          setShow(true);
        }
      })
      .catch((error) => {
        setCargando(false);
        setErrorMessage(
          getErrorMessage(
            error,
            'No se logró realizar la conexión con los servicios. Favor contactar al área de sistemas.'
          )
        );
        setShow(true);
        setButtonLoginEnabled(true);
      });
  };

  const insertarCodigo = (valor, valorAntiguo, posicion) => {
    const codigosActuales = [...codigoSeguridad];
    codigosActuales[posicion] = valor;
    setCodigoSeguridad(codigosActuales);

    if (valor !== '') {
      if (posicion !== 3) {
        const element = document.getElementById(`txtCodigo${posicion + 2}`);
        if (element) {
          element.focus();
        }
      } else if (codigosActuales.filter((cod) => cod !== '').length === 4) {
        const element = document.getElementById('txtContraseña');
        if (element) {
          element.focus();
        }
      }
    } else if (posicion !== 0 && valorAntiguo === '') {
      const element = document.getElementById(`txtCodigo${posicion}`);
      if (element) {
        element.focus();
      }
    }
  };

  const handleEnter = (event) => {
    if (event.key.toLowerCase() === 'enter') {
      handleSolicitarCodigo();
    }
  };

  useEffect(() => {
    if (formularioActual !== 3) return undefined;

    const interval = setInterval(() => {
      setSegundosRedirigir((segundos) => (segundos > 0 ? segundos - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [formularioActual]);

  useEffect(() => {
    if (formularioActual === 3 && segundosRedirigir === 0) {
      router.replace(routes.login);
    }
  }, [formularioActual, segundosRedirigir, router]);

  const renderFormulario = () => {
    switch (formularioActual) {
      case 1:
        return (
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
                      {recoverTexts.requestTitle}
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', textAlign: 'center' }}
                    >
                      {recoverTexts.requestDescription}
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', textAlign: 'center' }}
                    >
                      {recoverTexts.requestDescription2}
                    </Typography>
                  </Box>
                </Stack>

                <Alert severity="info" sx={{ mb: 3 }}>
                  {recoverTexts.spamAlert}
                </Alert>

                <FormControl fullWidth autoComplete="off">
                  <Stack spacing={3}>
                    <TextField
                      error={userError}
                      id="txtUsuario"
                      label={recoverTexts.userLabel}
                      type="email"
                      placeholder={recoverTexts.userPlaceholder}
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

                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      disabled={cargando || !buttonLoginEnabled}
                      style={{ padding: '10px 60px' }}
                      onClick={handleSolicitarCodigo}
                    >
                      {cargando ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        recoverTexts.requestCode
                      )}
                    </Button>

                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      style={{ padding: '10px 60px' }}
                      onClick={() => router.push(routes.login)}
                    >
                      {recoverTexts.backToLogin}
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
        );

      case 2:
        return (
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
                      {recoverTexts.codeTitle}
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', textAlign: 'center' }}
                    >
                      {recoverTexts.passwordRules}
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', textAlign: 'center' }}
                    >
                      {recoverTexts.passwordRules2}
                    </Typography>
                  </Box>
                </Stack>

                <FormControl fullWidth autoComplete="off">
                  <Stack spacing={3}>
                    <Stack
                      spacing={3}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        width: '100%',
                        justifyContent: 'center'
                      }}
                    >
                      {[0, 1, 2, 3].map((posicion) => (
                        <TextField
                          key={posicion}
                          error={userError}
                          id={`txtCodigo${posicion + 1}`}
                          type="number"
                          placeholder="-"
                          variant="outlined"
                          onKeyPress={(e) =>
                            e.target.value &&
                            e.target.value.length > 0 &&
                            e.preventDefault()
                          }
                          onChange={(e) =>
                            insertarCodigo(
                              e.target.value,
                              codigoSeguridad[posicion],
                              posicion
                            )
                          }
                          onKeyDown={(event) => {
                            const key = event.keyCode || event.charCode;
                            if (
                              (key === 8 || key === 46) &&
                              codigoSeguridad[posicion] === ''
                            ) {
                              insertarCodigo('', '', posicion);
                            }
                          }}
                          size="small"
                          sx={{
                            width: '20%',
                            maxWidth: 56,
                            '& input': { textAlign: 'center' }
                          }}
                          style={{ marginTop: '0%' }}
                        />
                      ))}
                    </Stack>

                    <TextField
                      autoComplete="off"
                      error={passwordError}
                      id="txtContraseña"
                      type={showPassword ? 'text' : 'password'}
                      label={recoverTexts.passwordLabel}
                      placeholder={recoverTexts.passwordPlaceholder}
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
                        ),
                        autoComplete: 'new-password'
                      }}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setPasswordError(false);
                        setPasswordLabel('');
                        validarSeguridad(e.target.value);
                      }}
                      size="small"
                      sx={{ width: '100%' }}
                    />

                    <Stack spacing={3}>
                      <Box
                        sx={{
                          width: '100%',
                          height: 20,
                          borderRadius: 20,
                          backgroundColor: 'white',
                          overflow: 'hidden'
                        }}
                      >
                        <Box
                          sx={{
                            width:
                              seguridadPassword === 0
                                ? '10%'
                                : seguridadPassword === 1
                                  ? '50%'
                                  : '100%',
                            height: '100%',
                            backgroundColor:
                              seguridadPassword === 0
                                ? '#fd6363'
                                : seguridadPassword === 1
                                  ? 'rgb(207 140 61)'
                                  : 'rgb(97, 219, 153)'
                          }}
                        />
                      </Box>
                      <Typography
                        sx={{
                          fontSize: 12,
                          mt: 1,
                          color:
                            seguridadPassword === 0
                              ? '#fd6363'
                              : seguridadPassword === 1
                                ? 'rgb(207 140 61)'
                                : 'rgb(97, 219, 153)'
                        }}
                      >
                        {textoSeguridadPassword}
                      </Typography>
                    </Stack>

                    <TextField
                      autoComplete="off"
                      error={passwordErrorRepetir}
                      id="txtContraseñaRepetir"
                      type={showPasswordRepetir ? 'text' : 'password'}
                      label={recoverTexts.repeatPasswordLabel}
                      placeholder={recoverTexts.passwordPlaceholder}
                      variant="outlined"
                      helperText={passwordLabelRepetir}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleShowPasswordRepetir}
                              edge="end"
                            >
                              {showPasswordRepetir ? (
                                <VisibilityOffIcon />
                              ) : (
                                <RemoveRedEyeIcon />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                        autoComplete: 'new-password'
                      }}
                      onChange={(e) => {
                        setPasswordRepetir(e.target.value);
                        setPasswordErrorRepetir(false);
                        setPasswordLabelRepetir('');
                      }}
                      size="small"
                      sx={{ width: '100%' }}
                    />

                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      disabled={cargando || !buttonLoginEnabled}
                      style={{ padding: '10px 60px' }}
                      onClick={handleCambiarContrasenia}
                    >
                      {cargando ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        recoverTexts.changePassword
                      )}
                    </Button>

                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      style={{ padding: '10px 60px' }}
                      onClick={() => {
                        setFormularioActual(1);
                        setCodigoSeguridad(['', '', '', '']);
                        setPassword('');
                        setPasswordRepetir('');
                        setUser('');
                      }}
                    >
                      {recoverTexts.cancel}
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
        );

      case 3:
        return (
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
                      {recoverTexts.successTitle}
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', textAlign: 'center' }}
                    >
                      {recoverTexts.successSubtitle}
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', textAlign: 'center' }}
                    >
                      {recoverTexts.redirectingPrefix} {segundosRedirigir}
                    </Typography>
                  </Box>
                </Stack>

                <FormControl fullWidth autoComplete="off">
                  <Stack spacing={3}>
                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      style={{ padding: '10px 60px' }}
                      onClick={() => router.push(routes.login)}
                    >
                      {recoverTexts.backToLogin}
                    </Button>
                  </Stack>
                </FormControl>
              </ContentStyle>
            </motion.div>
          </MotionContainer>
        );

      default:
        return null;
    }
  };

  return (
    <RootStyle title={recoverTexts.metaTitle || tenant.name}>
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
        {renderFormulario()}
      </Container>
    </RootStyle>
  );
}
