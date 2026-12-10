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
  headers: Record<string, string> = {}
): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    try {
      const url = new URL(targetUrl);
      const isHttps = url.protocol === "https:";
      const client = isHttps ? https : http;

      const reqHeaders: Record<string, string> = {
        Accept: "application/json",
        ...headers,
      };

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

// GET /getShippingAddress
export async function GET(request: NextRequest) {
  try {
    const headers = await getAuthHeaders(request);
    const targetUrl = `${getBackendUrl()}/getShippingAddress`;
    const backendRes = await nodeRequest(targetUrl, "GET", headers);

    return NextResponse.json(backendRes.body, { status: backendRes.status });
  } catch (error: any) {
    console.error("GET /getShippingAddress error:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        statusDescription: "Internal Server Error",
        errorMessage: error?.message || "Failed to fetch shipping addresses",
      },
      { status: 500 }
    );
  }
}
