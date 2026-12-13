import { redirect } from 'next/navigation';
import tenant from '@/tenants';

export default function IndexPage() {
  redirect(tenant.routes.home || '/home');
}
