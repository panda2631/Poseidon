'use client';

import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { usePathname, useRouter } from 'next/navigation';
import tenant from '@/tenants';
import LoadingScreen from '@/components/LoadingScreen';
import {
  clearSession,
  getValidSession,
  isCytProfile,
  isCytRouteAllowed
} from '@/utils/session';

// ----------------------------------------------------------------------

const PUBLIC_ROUTES = [
  tenant.routes.login,
  tenant.routes.recoverPassword,
  tenant.routes.unauthorized,
  tenant.routes.notFound
];

function isPublicRoute(pathname) {
  return PUBLIC_ROUTES.some(
    (route) =>
      route && (pathname === route || pathname.startsWith(`${route}/`))
  );
}

SessionGuard.propTypes = {
  children: PropTypes.node
};

export default function SessionGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const publicRoute = isPublicRoute(pathname);

  useEffect(() => {
    if (publicRoute) {
      setChecked(true);
      return;
    }

    const user = getValidSession();

    if (!user) {
      setChecked(false);
      router.replace(tenant.routes.login);
      return;
    }

    const cyt = isCytProfile(user);

    if (pathname === '/') {
      router.replace(cyt ? tenant.auth.cytHome : tenant.auth.defaultHome);
      return;
    }

    if (cyt && !isCytRouteAllowed(pathname)) {
      clearSession();
      setChecked(false);
      router.replace(tenant.routes.unauthorized);
      return;
    }

    setChecked(true);
  }, [pathname, publicRoute, router]);

  if (publicRoute) {
    return children;
  }

  if (!checked) {
    return <LoadingScreen />;
  }

  return children;
}
