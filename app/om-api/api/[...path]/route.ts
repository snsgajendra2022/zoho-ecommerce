import { type NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveOmUpstream() {
  const configured = (process.env.OM_PROXY_TARGET ?? "").trim().replace(/\/$/, "");
  if (/^https?:\/\//i.test(configured)) return configured;
  return "https://whatsappai-neis.onrender.com";
}

const OM_PROXY_TARGET = resolveOmUpstream();

const DROP_REQUEST_HEADERS = new Set([
  "accept-encoding",
  "connection",
  "content-length",
  "cookie",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
]);

const DROP_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "set-cookie",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
]);

async function proxyToOm(request: NextRequest, path: string[]) {
  const upstreamPath = path.join("/");
  const url = `${OM_PROXY_TARGET}/api/${upstreamPath}${request.nextUrl.search}`;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (DROP_REQUEST_HEADERS.has(key.toLowerCase())) return;
    headers.set(key, value);
  });

  // Forward the logged-in user's Bearer token from the browser (set after login).
  // Do not inject a static OM_AUTH_TOKEN — each user must authenticate with their own session.
  const incomingAuth = request.headers.get("authorization")?.trim();
  if (incomingAuth) {
    headers.set(
      "authorization",
      incomingAuth.startsWith("Bearer ") ? incomingAuth : `Bearer ${incomingAuth}`
    );
  } else {
    headers.delete("authorization");
  }

  headers.set("accept", request.headers.get("accept") || "application/json");
  // Ask upstream for plain bytes — Node fetch decompresses; re-sending content-encoding breaks the browser.
  headers.set("accept-encoding", "identity");

  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD" || method === "OPTIONS"
      ? undefined
      : await request.arrayBuffer();

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store",
    });
  } catch (cause) {
    return NextResponse.json(
      {
        ok: false,
        error: cause instanceof Error ? cause.message : "OM upstream unreachable",
        code: "OM_UPSTREAM_UNREACHABLE",
      },
      { status: 502 }
    );
  }

  const payload = await upstream.arrayBuffer();
  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (DROP_RESPONSE_HEADERS.has(key.toLowerCase())) return;
    responseHeaders.set(key, value);
  });
  responseHeaders.set("cache-control", "no-store");

  return new NextResponse(payload, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyToOm(request, path);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyToOm(request, path);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyToOm(request, path);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyToOm(request, path);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyToOm(request, path);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
      "Access-Control-Allow-Headers":
        "authorization,content-type,x-user-id,x-project-id,x-account-id,x-user-role,x-linked-phone",
    },
  });
}
