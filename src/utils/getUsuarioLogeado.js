export function getUsuarioLogeado() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('UserLogged');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export default getUsuarioLogeado;
