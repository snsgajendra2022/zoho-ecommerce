import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";
import { getRestApiUrl } from "@/lib/server-config";

function getBackendUrl(): string {
  return getRestApiUrl();
}

function getExpressUrl(): string {
  return getRestApiUrl();
}

function nodeRequest(
  targetUrl: string,
  method = "GET",
  headers: Record<string, string> = {},
  data?: any
): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    try {
      const url = new URL(targetUrl);
      const isHttps = url.protocol === "https:";
      const client = isHttps ? https : http;

      const postData = data ? (typeof data === "string" ? data : JSON.stringify(data)) : undefined;

      const reqHeaders: Record<string, string> = {
        Accept: "application/json",
        ...headers,
      };

      if (postData) {
        reqHeaders["Content-Type"] = "application/json";
        reqHeaders["Content-Length"] = String(Buffer.byteLength(postData));
      }

      const req = client.request(
        url,
        {
          method,
          headers: reqHeaders,
          rejectUnauthorized: false,
          timeout: 10000,
        },
        (res) => {
          let chunks: Buffer[] = [];
          res.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
          res.on("end", () => {
            const raw = Buffer.concat(chunks).toString("utf8");
            let parsed: any;
            try {
              parsed = JSON.parse(raw);
            } catch {
              parsed = raw ? { message: raw } : {};
            }
            resolve({ status: res.statusCode || 200, body: parsed });
          });
        }
      );

      req.on("error", (err) => reject(err));
      req.on("timeout", () => {
        req.destroy();
        reject(new Error("Request timeout"));
      });

      if (postData) {
        req.write(postData);
      }
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const productI = searchParams.get("productI") || searchParams.get("productId") || id;
    const query = `?productI=${encodeURIComponent(productI)}&productId=${encodeURIComponent(productI)}`;
    const authHeader = request.headers.get("authorization") || "";
    const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};

    // 1. Try Express backend proxy
    try {
      const resExpress = await nodeRequest(
        `${getExpressUrl()}/zoho/items/${encodeURIComponent(id)}${query}`,
        "GET",
        headers
      );
      if (resExpress.status < 400 || resExpress.body?.productId || resExpress.body?.item) {
        return NextResponse.json(resExpress.body, { status: resExpress.status });
      }
    } catch {
      // Continue to OFBiz
    }

    // 2. Try Direct OFBiz
    const resOfbiz = await nodeRequest(
      `${getBackendUrl()}/zoho/items/${encodeURIComponent(id)}${query}`,
      "GET",
      headers
    );
    return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch item" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const authHeader = request.headers.get("authorization") || "";
    const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};

    // 1. Try Express backend proxy
    try {
      const resExpress = await nodeRequest(
        `${getExpressUrl()}/zoho/items/${encodeURIComponent(id)}`,
        "PUT",
        headers,
        body
      );
      if (resExpress.status < 400 || resExpress.body?.statusCode === 0) {
        return NextResponse.json(resExpress.body, { status: resExpress.status });
      }
    } catch {
      // Continue to OFBiz
    }

    // 2. Try Direct OFBiz
    const resOfbiz = await nodeRequest(
      `${getBackendUrl()}/zoho/items/${encodeURIComponent(id)}`,
      "PUT",
      headers,
      body
    );
    return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update item" },
      { status: 500 }
    );
  }
}
