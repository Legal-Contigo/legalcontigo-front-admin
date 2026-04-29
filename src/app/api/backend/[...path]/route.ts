import type { NextRequest } from "next/server";
import { proxyToBackend } from "../../_lib/backend-proxy";
import { SERVER_API_BASE_URL } from "@/shared/lib/api/server-config";

interface BackendRouteContext {
  params: Promise<{ path: string[] }>;
}

export const runtime = "nodejs";

async function handleRequest(
  request: NextRequest,
  context: BackendRouteContext,
): Promise<Response> {
  const { path } = await context.params;

  return proxyToBackend({
    request,
    pathSegments: path,
    baseUrl: SERVER_API_BASE_URL,
    requireAuth: true,
  });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;