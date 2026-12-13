import moya from './moya';
import vio from './vio';

export const TENANTS = {
  moya,
  vio
};

export const DEFAULT_TENANT = 'moya';

export function resolveTenant(key) {
  return TENANTS[key] || TENANTS[DEFAULT_TENANT];
}

const requestedTenant = process.env.NEXT_PUBLIC_TENANT || DEFAULT_TENANT;

export const tenantKey = TENANTS[requestedTenant]
  ? requestedTenant
  : DEFAULT_TENANT;

const tenant = resolveTenant(tenantKey);

export default tenant;
