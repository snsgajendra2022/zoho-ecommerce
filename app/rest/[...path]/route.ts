import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";
import { getRestApiUrl } from "@/lib/server-config";

function getBackendUrl(): string {
  return getRestApiUrl();
}

/** Fail fast so the UI does not hang ~45s when OFBiz is down/slow. */
const PROXY_TIMEOUT_MS = 12_000;
const PROXY_UPLOAD_TIMEOUT_MS = 30_000;

const httpsAgent = new https.Agent({
  keepAlive: true,
  rejectUnauthorized: false,
  maxSockets: 100,
  maxFreeSockets: 20,
  timeout: PROXY_TIMEOUT_MS,
});

const httpAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 100,
  maxFreeSockets: 20,
  timeout: PROXY_TIMEOUT_MS,
});

import zlib from "zlib";

function proxyRequest(
  targetUrl: string,
  method: string,
  headers: Record<string, string>,
  body?: Buffer,
  timeoutMs: number = PROXY_TIMEOUT_MS
): Promise<{ status: number; headers: Record<string, string>; body: string }> {
  return new Promise((resolve, reject) => {
    try {
      const url = new URL(targetUrl);
      const isHttps = url.protocol === "https:";
      const client = isHttps ? https : http;

      const reqHeaders: Record<string, string> = {
        ...headers,
      };

      // Strip host and connection headers to allow target server to process correctly
      delete reqHeaders["host"];
      delete reqHeaders["connection"];
      delete reqHeaders["content-length"];

      if (body && body.length > 0) {
        reqHeaders["Content-Length"] = String(body.length);
      }

      const req = client.request(
        url,
        {
          method,
          headers: reqHeaders,
          rejectUnauthorized: false, // Bypass self-signed certs
          timeout: timeoutMs,
          agent: isHttps ? httpsAgent : httpAgent,
        },
        (res) => {
          let chunks: Buffer[] = [];
          res.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
          res.on("end", () => {
            const buffer = Buffer.concat(chunks);
            const encoding = (res.headers["content-encoding"] || "").toLowerCase();
            let raw: string;
            try {
              if (encoding === "gzip") {
                raw = zlib.gunzipSync(buffer).toString("utf8");
              } else if (encoding === "deflate") {
                raw = zlib.inflateSync(buffer).toString("utf8");
              } else if (encoding === "br") {
                raw = zlib.brotliDecompressSync(buffer).toString("utf8");
              } else {
                raw = buffer.toString("utf8");
              }
            } catch (decompErr) {
              raw = buffer.toString("utf8");
            }

            const resHeaders: Record<string, string> = {};
            if (res.headers["content-type"]) {
              resHeaders["content-type"] = res.headers["content-type"] as string;
            }
            resolve({
              status: res.statusCode || 200,
              headers: resHeaders,
              body: raw,
            });
          });
        }
      );

      req.on("error", (err) => reject(err));
      req.on("timeout", () => {
        req.destroy();
        reject(new Error("Request timeout"));
      });

      if (body && body.length > 0) {
        req.write(body);
      }
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

// Forward only the caller's own token. Never sign anonymous requests with a server account.
async function getAuthHeaderForProxy(request: NextRequest): Promise<Record<string, string>> {
  const reqAuth = request.headers.get("authorization");
  return reqAuth ? { Authorization: reqAuth } : {};
}

async function handleProxy(
  request: NextRequest,
  paramsPromise: Promise<{ path: string[] }>
) {
  try {
    const { path } = await paramsPromise;
    let pathStr = Array.isArray(path) ? path.join("/") : "";
    if (pathStr === "profile") {
      pathStr = "sellers/profile";
    }
    const { search } = new URL(request.url);

    const targetUrl = pathStr ? `${getBackendUrl()}/${pathStr}${search}` : `${getBackendUrl()}${search}`;

    // Forward only headers the backend needs — dumping every browser header slows TLS + OFBiz.
    const headers: Record<string, string> = {
      Accept: request.headers.get("accept") || "application/json",
    };
    const contentType = request.headers.get("content-type");
    if (contentType) headers["content-type"] = contentType;

    const autoAuth = await getAuthHeaderForProxy(request);
    if (autoAuth.Authorization) {
      headers["authorization"] = autoAuth.Authorization;
    }

    let bodyBuf: Buffer | undefined;
    if (request.method !== "GET" && request.method !== "HEAD" && request.method !== "OPTIONS") {
      const rawBody = await request.arrayBuffer().catch(() => undefined);
      if (rawBody && rawBody.byteLength > 0) {
        bodyBuf = Buffer.from(rawBody);
      }
    }

    const isMultipart = Boolean(contentType && contentType.toLowerCase().includes("multipart/form-data"));
    const result = await proxyRequest(
      targetUrl,
      request.method,
      headers,
      bodyBuf,
      isMultipart ? PROXY_UPLOAD_TIMEOUT_MS : PROXY_TIMEOUT_MS
    );

    let parsedBody: any;
    try {
      parsedBody = JSON.parse(result.body);
      return NextResponse.json(parsedBody, {
        status: result.status,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      });
    } catch {
      return new NextResponse(result.body, {
        status: result.status,
        headers: {
          "Content-Type": result.headers["content-type"] || "text/plain",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      {
        error: error?.message || "Failed to communicate with REST API",
      },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, params);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, params);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, params);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, params);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, params);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "*",
    },
  });
}
