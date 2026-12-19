// Configuración del tenant Agencia Moya.
// Todo el branding, textos, endpoints y assets propios de Moya deben vivir aquí.

const moya = {
  key: 'moya',
  name: 'Agencia Moya',
  legalName: 'Agencia de Aduanas Moya',
  shortName: 'Moya',
  version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
  locale: 'es-CL',

  palette: {
    primary: {
      lighter: '#C8FACD',
      light: '#5BE584',
      main: '#00AB55',
      dark: '#007B55',
      darker: '#005249',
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
    single: '/static/brand/moya.svg',
    full: '/static/brand/logo_full.svg',
    favicon: '/favicon/favicon.ico'
  },

  icons: {},

  assets: {
    brandPath: '/static/brand',
    faviconPath: '/favicon',
    loginBackground: '/static/brand/login-bg.png',
    loginIllustration: '/static/brand/login-illustration.svg',
    partnerLogo: '/static/brand/partner.svg',
    botImage: process.env.NEXT_PUBLIC_BOT_IMAGE_URL || 'https://systemsweb.net/wp-content/uploads/2021/01/bot.jpg',
    illustration404: '/static/illustrations/illustration_404.svg'
  },

  api: {
    baseURL:
      process.env.NEXT_PUBLIC_API_URL || 'https://workflow-back.rj.r.appspot.com',
    cloudURL:
      process.env.NEXT_PUBLIC_API_URL_CLOUD ||
      'https://southamerica-east1-workflow-back.cloudfunctions.net',
    operatorId: process.env.NEXT_PUBLIC_OPERATOR_ID || '60886bc4eacf06000a601be2'
  },

  storage: {
    documentsBaseUrl:
      process.env.NEXT_PUBLIC_STORAGE_URL ||
      'https://storage.googleapis.com/files-moya-312'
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
    cytProfileId: '676d8571f85e4837d7bcdf3e',
    cytAllowedRoutes: [
      '/gestion-cyt',
      '/gestion-staking',
      '/cyt-dia-staking',
      '/cyt-contenedor-aduana'
    ],
    defaultHome: '/home',
    cytHome: '/gestion-cyt'
  },

  endpoints: {
    login:
      process.env.NEXT_PUBLIC_LOGIN_URL ||
      'https://usuarios-19466962805.southamerica-west1.run.app/login',
    aduanaDocumentsBaseUrl:
      process.env.NEXT_PUBLIC_ADUANA_DOCUMENTS_URL || 'http://comext.aduana.cl:7001',
    dinsigadBaseUrl:
      process.env.NEXT_PUBLIC_DINSIGAD_URL ||
      'https://dinsigad-343617397342.southamerica-west1.run.app',
    soapBaseUrl:
      process.env.NEXT_PUBLIC_SOAP_URL ||
      'https://soap-343617397342.southamerica-west1.run.app',
    recover: {
      requestCode: '/usuarios/restablecerPassword/solicitar',
      validateCode: '/usuarios/restablecerPassword/validarCodigo',
      changePassword: '/usuarios/restablecerPassword/cambiarPassword'
    }
  },

  texts: {
    appName: 'Agencia Moya',
    home: 'Inicio',
    login: 'Iniciar sesión',
    logout: 'Cerrar sesión',
    welcome: 'Bienvenido',
    agendaBancariaContactName: 'Jorge Anibal Moya',
    agendaBancariaContactEmail: 'jamd@moya.cl',
    loginPage: {
      metaTitle: 'Iniciar sesión | Workflow Moya',
      welcome: 'Bienvenido',
      subtitle: 'Ingresa tu información más abajo',
      userLabel: 'Usuario',
      userPlaceholder: 'ejemplo@moya.cl',
      passwordLabel: 'Contraseña',
      passwordPlaceholder: '*******************',
      submit: 'Ingresar',
      forgotPassword: 'Recuperar contraseña',
      brandSector: 'Agencia de Aduanas',
      missingEndpoint:
        'El servicio de autenticación no está configurado para esta agencia.'
    },
    recoverPage: {
      metaTitle: 'Recuperar contraseña | Workflow Moya',
      userLabel: 'Usuario',
      userPlaceholder: 'ejemplo@moya.cl',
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

export default moya;
