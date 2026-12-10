import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";
import { getRestApiUrl } from "@/lib/server-config";

function getBackendUrl(): string {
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
          timeout: 45000,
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

// Forward only the caller's own token. Never sign anonymous requests with a server account.
async function getAuthHeaders(request: NextRequest): Promise<Record<string, string>> {
  const reqAuth = request.headers.get("authorization");
  return reqAuth ? { Authorization: reqAuth } : {};
}

// GET /api/categories
export async function GET(request: NextRequest) {
  try {
    const headers = await getAuthHeaders(request);
    const targetUrl = `${getBackendUrl()}/categories`;
    const resOfbiz = await nodeRequest(targetUrl, "GET", headers).catch(() => null);

    if (!resOfbiz) {
      return NextResponse.json(
        { data: { categories: [] } },
        { status: 200 }
      );
    }

    return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
  } catch (error: any) {
    return NextResponse.json(
      { data: { categories: [] } },
      { status: 200 }
    );
  }
}

// POST /api/categories
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const headers = await getAuthHeaders(request);
    const targetUrl = `${getBackendUrl()}/categories`;
    const resOfbiz = await nodeRequest(targetUrl, "POST", headers, body).catch(() => null);

    if (!resOfbiz) {
      return NextResponse.json({ error: "Failed to reach backend" }, { status: 503 });
    }

    return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to create category" }, { status: 500 });
  }
}
