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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let bodyData: any = {};
    try {
      if (request.headers.get("content-type")?.includes("application/json")) {
        bodyData = await request.json().catch(() => ({}));
      }
    } catch {
      // Ignore body errors on GET
    }

    const viewSize = String(searchParams.get("viewSize") ?? bodyData?.viewSize ?? "20");
    const viewIndex = String(searchParams.get("viewIndex") ?? bodyData?.viewIndex ?? "0");
    const keyword = String(searchParams.get("keyword") ?? bodyData?.keyword ?? "");
    const organizationId = searchParams.get("organizationId") ?? bodyData?.organizationId;

    const queryParams = new URLSearchParams();
    queryParams.set("viewSize", viewSize);
    queryParams.set("viewIndex", viewIndex);
    queryParams.set("keyword", keyword);
    if (organizationId) {
      queryParams.set("organizationId", String(organizationId));
    }

    const authHeader = request.headers.get("authorization") || "";
    const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};

    // 1. Try Express backend proxy
    try {
      const resExpress = await nodeRequest(
        `${getExpressUrl()}/zoho/items?${queryParams.toString()}`,
        "GET",
        headers
      );
      if (resExpress.status < 400 || resExpress.body?.items || resExpress.body?.data) {
        return NextResponse.json(resExpress.body, { status: resExpress.status });
      }
    } catch {
      // Continue to OFBiz direct
    }

    // 2. Try Direct OFBiz
    try {
      const resOfbiz = await nodeRequest(
        `${getBackendUrl()}/zoho/items?${queryParams.toString()}`,
        "GET",
        headers
      );
      return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
    } catch (err: any) {
      // If backend is offline, return fallback response rather than 500
      return NextResponse.json(
        {
          items: [],
          viewSize,
          viewIndex,
          keyword,
          message: err?.message || "Backend service currently unreachable",
        },
        { status: 200 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch items" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const authHeader = request.headers.get("authorization") || "";
    const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};

    // 1. Try Express backend proxy
    try {
      const resExpress = await nodeRequest(
        `${getExpressUrl()}/zoho/items`,
        "POST",
        headers,
        body
      );
      if (resExpress.status < 400 || resExpress.body?.productId || resExpress.body?.statusCode === 0) {
        return NextResponse.json(resExpress.body, { status: resExpress.status });
      }
    } catch {
      // Continue to OFBiz direct
    }

    // 2. Try Direct OFBiz
    try {
      const resOfbiz = await nodeRequest(
        `${getBackendUrl()}/zoho/items`,
        "POST",
        headers,
        body
      );
      return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
    } catch (err: any) {
      return NextResponse.json(
        { error: err?.message || "Backend offline" },
        { status: 503 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to create item" },
      { status: 500 }
    );
  }
}
