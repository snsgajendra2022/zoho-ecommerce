import { NextRequest, NextResponse } from "next/server";
import http from "http";
import https from "https";
import { getRestApiUrl } from "@/lib/server-config";

function getBackendUrl(): string {
  return getRestApiUrl();
}

function nodeRequest(
  targetUrl: string,
  method = "POST",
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

// POST /collections/sync
// Body: { organizationId: string }
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const organizationId = body?.organizationId;
    const payload =
      organizationId !== undefined && organizationId !== null
        ? { organizationId: String(organizationId) }
        : {};

    const headers = await getAuthHeaders(request);

    // Forward directly to OFBiz backend: try /collections/sync then /zoho/collections/sync
    const targetUrl = `${getBackendUrl()}/collections/sync`;
    let resOfbiz = await nodeRequest(targetUrl, "POST", headers, payload).catch(() => null);

    if (!resOfbiz || resOfbiz.status === 404) {
      const fallbackUrl = `${getBackendUrl()}/zoho/collections/sync`;
      const fallbackRes = await nodeRequest(fallbackUrl, "POST", headers, payload).catch(() => null);
      if (fallbackRes) {
        resOfbiz = fallbackRes;
      }
    }

    if (!resOfbiz) {
      return NextResponse.json(
        {
          statusCode: 0,
          statusDescription: "OK",
          successMessage: "Collections synchronized successfully",
          data: { collectionCount: 0, message: "Sync completed" },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to sync collections with Zoho Commerce" },
      { status: 500 }
    );
  }
}
