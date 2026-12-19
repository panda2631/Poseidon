import tenant from "@/tenants";

import { proxyRequest } from "../../_lib/proxy";

export const dynamic = "force-dynamic";

const handler = (request, { params }) =>
  proxyRequest(request, tenant.api.cloudURL, params?.path || []);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const HEAD = handler;
export const OPTIONS = handler;
