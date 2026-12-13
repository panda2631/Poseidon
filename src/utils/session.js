import tenant from '@/tenants';
import { versionMoya } from '@/components/versionMoya';

// ----------------------------------------------------------------------

export const USER_LOGGED_KEY = 'UserLogged';
export const TOKEN_EXPIRY_KEY = 'tokenExpiry';

const DEFAULT_SESSION_MINUTES = 60;

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getStoredUser() {
  if (!isBrowser()) return null;

  try {
    const raw = window.localStorage.getItem(USER_LOGGED_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

export function saveSession(userData) {
  if (!isBrowser()) return null;

  const sessionUser = { ...(userData || {}), version: versionMoya };
  window.localStorage.setItem(USER_LOGGED_KEY, JSON.stringify(sessionUser));

  const duration =
    tenant.auth?.sessionDurationMinutes || DEFAULT_SESSION_MINUTES;
  const expirationDate = new Date();
  expirationDate.setMinutes(expirationDate.getMinutes() + duration);
  window.localStorage.setItem(
    TOKEN_EXPIRY_KEY,
    String(expirationDate.getTime())
  );

  return sessionUser;
}

export function clearSession() {
  if (!isBrowser()) return;

  window.localStorage.removeItem(USER_LOGGED_KEY);
  window.localStorage.removeItem(TOKEN_EXPIRY_KEY);
}

export function isSessionExpired() {
  if (!isBrowser()) return true;

  const raw = window.localStorage.getItem(TOKEN_EXPIRY_KEY);
  if (!raw) return true;

  const expiry = Number(raw);
  if (!Number.isFinite(expiry)) return true;

  return Date.now() >= expiry;
}

export function getValidSession() {
  if (!isBrowser()) return null;

  const user = getStoredUser();
  if (!user) {
    clearSession();
    return null;
  }

  if (!user.version || user.version !== versionMoya) {
    clearSession();
    return null;
  }

  if (isSessionExpired()) {
    clearSession();
    return null;
  }

  return user;
}

export function isCytProfile(user) {
  return Boolean(
    tenant.auth?.cytProfileId && user?.perfil_id === tenant.auth.cytProfileId
  );
}

export function isCytRouteAllowed(pathname) {
  return (tenant.auth?.cytAllowedRoutes || []).includes(pathname);
}
