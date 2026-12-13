'use client';

import { MIcon } from '@/theme';
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat';

const path = (name) => `/static/icons/navbar/${name}.svg`;

export const ICONS = {
  authenticator: <MIcon src={path('ic_authenticator')} />,
  blog: <MIcon src={path('ic_blog')} />,
  calendar: <MIcon src={path('ic_calendar')} />,
  cart: <MIcon src={path('ic_cart')} />,
  charts: <MIcon src={path('ic_charts')} />,
  chat: <MIcon src={path('ic_chat')} />,
  components: <MIcon src={path('ic_components')} />,
  editor: <MIcon src={path('ic_editor')} />,
  elements: <MIcon src={path('ic_elements')} />,
  error: <MIcon src={path('ic_error')} />,
  mail: <MIcon src={path('ic_mail')} />,
  map: <MIcon src={path('ic_map')} />,
  page: <MIcon src={path('ic_page')} />,
  user: <MIcon src={path('ic_user')} />,
  upload: <MIcon src={path('ic_upload')} />,
  copy: <MIcon src={path('ic_copy')} />,
  carousel: <MIcon src={path('ic_carousel')} />,
  language: <MIcon src={path('ic_language')} />,
  despachos: <MIcon src={path('ic_despachos')} />,
  importaciones: <MIcon src={path('importaciones')} />,
  exportaciones: <MIcon src={path('exportaciones')} />,
  dashboard: <MIcon src={path('dashboard')} />,
  perfiles: <MIcon src={path('ic_perfiles')} />,
  configuraciones: <MIcon src={path('ic_configuraciones')} />,
  clientes: <MIcon src={path('ic_clientes')} />,
  cerrarsesion: <MIcon src={path('ic_cerrarsesion')} />,
  notificaciones: <MIcon src={path('ic_notificaciones')} />,
  gestion: <MIcon src={path('ic_migestion')} />,
  gerencia: <MIcon src={path('ic_migestion')} />,
  credenciales: <MIcon src={path('credenciales')} />,
  tesoreria: <MIcon src={path('tesorer��a')} />,
  estadoRobots: <MIcon src="/static/icons/Tesoreria/icon_bot.svg" />,
  manifestacion: <DirectionsBoatIcon />,
  grupos: <MIcon src={path('ic_group')} />,
  conchaytoro: <MIcon src={path('conchaytoro')} />,
  carpetadigital: <MIcon src={path('carpetadigital')} />,
  subidadocumento: <MIcon src={path('subidadocumento')} />,
  email: <MIcon src={path('email')} />
};

export function buildMenuLinks() {
  let roles = [];
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('UserLogged');
      const user = raw ? JSON.parse(raw) : null;
      roles = Array.isArray(user?.roles) ? [...user.roles] : [];
    } catch (e) {
      roles = [];
    }
  }

  const mapped = roles.map((rol) => ({
    ...rol,
    title: rol.nombre,
    href: rol.menu,
    icon: <MIcon src={path(String(rol.descripcion || 'ic_page').toLowerCase())} />
  }));

  const manifestacionNaviera = {
    title: 'consulta-manifestacion',
    href: '/consulta-manifestacion',
    icon: <DirectionsBoatIcon />
  };

  const cerrarSesion = {
    title: 'Cerrar Sesión',
    href: '/login',
    icon: ICONS.cerrarsesion
  };

  mapped.push(manifestacionNaviera);
  mapped.push(cerrarSesion);

  return [{ subheader: '', items: mapped }];
}
