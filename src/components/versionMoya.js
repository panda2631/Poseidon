import tenant from '@/tenants';

// Versión de sesión activa. Se mantiene el nombre `versionMoya` por
// compatibilidad con las sesiones existentes, pero su valor proviene del tenant.
export const versionMoya = tenant.version;
