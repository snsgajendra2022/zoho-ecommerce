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

// GET /cart
// Headers: accept: application/json
export async function GET(request: NextRequest) {
  try {
    const headers = await getAuthHeaders(request);
    const targetUrl = `${getBackendUrl()}/cart`;
    const backendRes = await nodeRequest(targetUrl, "GET", headers);

    return NextResponse.json(backendRes.body, { status: backendRes.status });
  } catch (error: any) {
    console.error("GET /cart error:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        statusDescription: "Internal Server Error",
        errorMessage: error?.message || "Failed to fetch cart",
      },
      { status: 500 }
    );
  }
}

// POST /cart
// Headers: accept: application/json, Content-Type: application/json
// Body: { quantity: string, productId: string, price: string, name: string }
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const headers = await getAuthHeaders(request);

    const payload = {
      quantity: body?.quantity != null ? String(body.quantity) : "1",
      productId: String(body?.productId || body?.id || "").trim(),
      price: body?.price != null ? String(body.price) : "0.00",
      name: String(body?.name || body?.title || body?.productName || "").trim(),
    };

    if (!payload.productId) {
      return NextResponse.json(
        {
          statusCode: 422,
          statusDescription: "Unprocessable Entity",
          errorMessage: "productId is required",
        },
        { status: 422 }
      );
    }

    const targetUrl = `${getBackendUrl()}/cart`;
    const backendRes = await nodeRequest(targetUrl, "POST", headers, payload);

    return NextResponse.json(backendRes.body, { status: backendRes.status });
  } catch (error: any) {
    console.error("POST /cart error:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        statusDescription: "Internal Server Error",
        errorMessage: error?.message || "Failed to update cart",
      },
      { status: 500 }
    );
  }
}

// DELETE /cart
export async function DELETE(request: NextRequest) {
  try {
    const headers = await getAuthHeaders(request);
    const targetUrl = `${getBackendUrl()}/cart`;
    const backendRes = await nodeRequest(targetUrl, "DELETE", headers);

    return NextResponse.json(backendRes.body, { status: backendRes.status });
  } catch (error: any) {
    console.error("DELETE /cart error:", error);
    return NextResponse.json(
      {
        statusCode: 500,
        statusDescription: "Internal Server Error",
        errorMessage: error?.message || "Failed to clear cart",
      },
      { status: 500 }
    );
  }
}
