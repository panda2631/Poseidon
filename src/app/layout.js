import './globals.css';
import AppProviders from '@/components/providers/AppProviders';
import SessionGuard from '@/components/SessionGuard';
import tenant from '@/tenants';

export const metadata = {
  title: tenant.name,
  description: tenant.legalName,
  icons: {
    icon: tenant.logos.favicon
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AppProviders>
          <SessionGuard>{children}</SessionGuard>
        </AppProviders>
      </body>
    </html>
  );
}
