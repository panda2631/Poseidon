import tenant from "@/tenants";

import { proxyRequest } from "../../_lib/proxy";

export const dynamic = "force-dynamic";

export async function POST(request) {
  return proxyRequest(request, tenant.endpoints.login);
}
