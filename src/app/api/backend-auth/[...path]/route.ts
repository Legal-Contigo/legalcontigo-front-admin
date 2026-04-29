import type { NextRequest } from "next/server";
import { proxyToBackend } from "../../_lib/backend-proxy";
import { SERVER_AUTH_API_BASE_URL } from "@/shared/lib/api/server-config";

interface BackendAuthRouteContext {
  params: Promise<{ path: string[] }>;
}

const PUBLIC_AUTH_ENDPOINTS = new Set(["login", "leads"]);

export const runtime = "nodejs";

async function handleRequest(
  request: NextRequest,
  context: BackendAuthRouteContext,
): Promise<Response> {
  const { path } = await context.params;
  const firstSegment = path[0]?.toLowerCase() ?? "";

  return proxyToBackend({
    request,
    pathSegments: path,
    baseUrl: SERVER_AUTH_API_BASE_URL,
    requireAuth: !PUBLIC_AUTH_ENDPOINTS.has(firstSegment),
  });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;