import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const AUTH_SECRET = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

const EXCLUDED_REQUEST_HEADERS = new Set([
  "accept-encoding",
  "authorization",
  "connection",
  "content-length",
  "cookie",
  "host",
  "transfer-encoding",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-port",
  "x-forwarded-proto",
]);

const EXCLUDED_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "transfer-encoding",
]);

interface ProxyToBackendOptions {
  request: NextRequest;
  pathSegments: string[];
  baseUrl: string;
  requireAuth: boolean;
}

function buildForwardHeaders(request: NextRequest): Headers {
  const headers = new Headers();

  for (const [key, value] of request.headers.entries()) {
    if (EXCLUDED_REQUEST_HEADERS.has(key.toLowerCase())) {
      continue;
    }

    headers.set(key, value);
  }

  return headers;
}

function buildUpstreamUrl(baseUrl: string, pathSegments: string[], search: string): string {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const normalizedPath = pathSegments.join("/");

  return normalizedPath
    ? `${normalizedBaseUrl}/${normalizedPath}${search}`
    : `${normalizedBaseUrl}${search}`;
}

function isSecureRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");

  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }

  return request.nextUrl.protocol === "https:";
}

async function getBackendSessionToken(request: NextRequest): Promise<string | null> {
  const token = await getToken({
    req: request,
    secret: AUTH_SECRET,
    secureCookie: isSecureRequest(request),
  });
  return typeof token?.apiToken === "string" ? token.apiToken : null;
}

async function buildRequestInit(
  request: NextRequest,
  backendToken: string | null,
): Promise<RequestInit> {
  const headers = buildForwardHeaders(request);
  headers.set("Accept", headers.get("Accept") ?? "application/json");
  headers.set("Accept-Encoding", "identity");

  if (backendToken) {
    headers.set("Authorization", `Bearer ${backendToken}`);
  }

  const init: RequestInit = {
    method: request.method,
    headers,
    cache: "no-store",
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const body = await request.arrayBuffer();
    init.body = body.byteLength > 0 ? body : undefined;
  }

  return init;
}

function buildProxyResponse(response: Response): Response {
  const headers = new Headers();

  for (const [key, value] of response.headers.entries()) {
    if (EXCLUDED_RESPONSE_HEADERS.has(key.toLowerCase())) {
      continue;
    }

    headers.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function proxyToBackend({
  request,
  pathSegments,
  baseUrl,
  requireAuth,
}: ProxyToBackendOptions): Promise<Response> {
  const backendToken = requireAuth
    ? await getBackendSessionToken(request)
    : null;

  if (requireAuth && !backendToken) {
    return Response.json(
      { message: "No autorizado. Inicia sesión nuevamente." },
      { status: 401 },
    );
  }

  const upstreamUrl = buildUpstreamUrl(baseUrl, pathSegments, request.nextUrl.search);

  try {
    const response = await fetch(
      upstreamUrl,
      await buildRequestInit(request, backendToken),
    );

    return buildProxyResponse(response);
  } catch {
    return Response.json(
      { message: "No se pudo conectar con el backend." },
      { status: 502 },
    );
  }
}