import { NextResponse } from "next/server";

function buildTargetUrl(baseUrl, pathSegments = []) {
  const base = String(baseUrl || "").replace(/\/+$/, "");
  const path = pathSegments
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  if (!base) return null;
  return path ? `${base}/${path}` : base;
}

export async function proxyRequest(request, baseUrl, pathSegments = []) {
  const targetUrl = buildTargetUrl(baseUrl, pathSegments);
  if (!targetUrl) {
    return NextResponse.json(
      { message: "El servicio de backend no está configurado." },
      { status: 500 }
    );
  }

  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { message: "El servicio de backend no está configurado." },
      { status: 500 }
    );
  }

  const url = new URL(targetUrl);
  url.search = request.nextUrl.search;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  const acceptLanguage = request.headers.get("accept-language");

  if (contentType) headers.set("content-type", contentType);
  if (accept) headers.set("accept", accept);
  if (acceptLanguage) headers.set("accept-language", acceptLanguage);
  headers.set("api_key", apiKey);

  const method = request.method.toUpperCase();
  const hasBody = !["GET", "HEAD"].includes(method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(url, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "follow"
    });

    const responseHeaders = new Headers();
    const upstreamContentType = upstream.headers.get("content-type");
    const contentDisposition = upstream.headers.get("content-disposition");

    if (upstreamContentType) {
      responseHeaders.set("content-type", upstreamContentType);
    }
    if (contentDisposition) {
      responseHeaders.set("content-disposition", contentDisposition);
    }

    if ([204, 304].includes(upstream.status)) {
      return new NextResponse(null, {
        status: upstream.status,
        headers: responseHeaders
      });
    }

    const responseBody = await upstream.arrayBuffer();
    return new NextResponse(responseBody, {
      status: upstream.status,
      headers: responseHeaders
    });
  } catch {
    return NextResponse.json(
      { message: "No se pudo conectar con el servicio de backend." },
      { status: 502 }
    );
  }
}
