// Configuración del tenant Agencia VIO.
// Los valores marcados como PLACEHOLDER deben ser reemplazados por el branding
// y los endpoints reales cuando se habilite esta agencia.

const vio = {
  key: 'vio',
  name: 'Agencia VIO',
  legalName: 'Agencia de Aduanas VIO',
  shortName: 'VIO',
  version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
  locale: 'es-CL',

  palette: {
    primary: {
      lighter: '#E7DBFF',
      light: '#A98BFF',
      main: '#6C4AB6',
      dark: '#4B2E86',
      darker: '#2E1A55',
      contrastText: '#fff'
    },
    secondary: {
      lighter: '#D6E4FF',
      light: '#84A9FF',
      main: '#3366FF',
      dark: '#1939B7',
      darker: '#091A7A',
      contrastText: '#fff'
    }
  },

  typography: {
    fontFamily: 'Be Vietnam, sans-serif'
  },

  logos: {
    single: '/static/brand/vio.svg',
    full: '/static/brand/vio.svg',
    favicon: '/favicon/favicon.ico'
  },

  icons: {},

  assets: {
    brandPath: '/static/brand',
    faviconPath: '/favicon',
    loginBackground: null,
    loginIllustration: null,
    partnerLogo: null,
    botImage: process.env.NEXT_PUBLIC_BOT_IMAGE_URL || '',
    illustration404: '/static/illustrations/illustration_404.svg'
  },

  api: {
    baseURL: process.env.NEXT_PUBLIC_API_URL || '',
    cloudURL: process.env.NEXT_PUBLIC_API_URL_CLOUD || '',
    operatorId: process.env.NEXT_PUBLIC_OPERATOR_ID || ''
  },

  storage: {
    documentsBaseUrl: process.env.NEXT_PUBLIC_STORAGE_URL || ''
  },

  routes: {
    login: '/login',
    recoverPassword: '/recuperar-contrasenia',
    unauthorized: '/unauthorized',
    notFound: '/404',
    home: '/home',
    cytHome: '/gestion-cyt'
  },

  auth: {
    sessionDurationMinutes: 60,
    realmAppId: process.env.NEXT_PUBLIC_REALM_APP_ID || '',
    cytProfileId: '',
    cytAllowedRoutes: [],
    defaultHome: '/home',
    cytHome: '/gestion-cyt'
  },

  endpoints: {
    // PLACEHOLDER: definir la URL de autenticación de VIO.
    login: process.env.NEXT_PUBLIC_LOGIN_URL || '',
    aduanaDocumentsBaseUrl: process.env.NEXT_PUBLIC_ADUANA_DOCUMENTS_URL || '',
    dinsigadBaseUrl: process.env.NEXT_PUBLIC_DINSIGAD_URL || '',
    soapBaseUrl: process.env.NEXT_PUBLIC_SOAP_URL || '',
    recover: {
      requestCode: '/usuarios/restablecerPassword/solicitar',
      validateCode: '/usuarios/restablecerPassword/validarCodigo',
      changePassword: '/usuarios/restablecerPassword/cambiarPassword'
    }
  },

  texts: {
    appName: 'Agencia VIO',
    home: 'Inicio',
    login: 'Iniciar sesión',
    logout: 'Cerrar sesión',
    welcome: 'Bienvenido',
    agendaBancariaContactName: '',
    agendaBancariaContactEmail: '',
    loginPage: {
      metaTitle: 'Iniciar sesión | Workflow VIO',
      welcome: 'Bienvenido',
      subtitle: 'Ingresa tu información más abajo',
      userLabel: 'Usuario',
      userPlaceholder: 'usuario@vio.cl',
      passwordLabel: 'Contraseña',
      passwordPlaceholder: '*******************',
      submit: 'Ingresar',
      forgotPassword: 'Recuperar contraseña',
      brandSector: 'Agencia de Aduanas',
      missingEndpoint:
        'El servicio de autenticación no está configurado para esta agencia.'
    },
    recoverPage: {
      metaTitle: 'Recuperar contraseña | Workflow VIO',
      userLabel: 'Usuario',
      userPlaceholder: 'usuario@vio.cl',
      requestTitle: '¿Olvidaste tu contraseña?',
      requestDescription:
        'Por favor, ingresa tu correo electrónico ingresado en la plataforma y nosotros te enviaremos un correo con un',
      requestDescription2:
        'código de validación para que puedas cambiar tu contraseña.',
      spamAlert: 'Recuerda revisar tu casilla de spam o correos no deseados.',
      requestCode: 'Solicitar Código',
      backToLogin: 'Volver al Login',
      codeTitle: 'Ingresa el código de 4 dígitos que te enviamos por correo',
      passwordRules:
        'Tu contraseña debe considerar los siguientes factores: 8 digitos, uso de mayúscula,',
      passwordRules2:
        'uso de minúscula, uso de numéricos y un carácter especial.',
      passwordLabel: 'Contraseña',
      passwordPlaceholder: '*******************',
      repeatPasswordLabel: 'Repetir contraseña',
      changePassword: 'Cambiar contraseña',
      cancel: 'Cancelar',
      successTitle: 'Contraseña cambiada',
      successSubtitle: 'Se cambio tu contraseña correctamente',
      redirectingPrefix: 'seras redirigido en:'
    }
  }
};

export default vio;
