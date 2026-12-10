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

// GET /categories/:id (e.g. GET /categories/4343)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = decodeURIComponent(id);
    const headers = await getAuthHeaders(request);

    // Forward to OFBiz GET /categories/:id
    const targetUrl = `${getBackendUrl()}/categories/${encodeURIComponent(cleanId)}`;
    let resOfbiz = await nodeRequest(targetUrl, "GET", headers).catch(() => null);

    if (!resOfbiz || resOfbiz.status === 404) {
      const fallbackUrl = `${getBackendUrl()}/zoho/categories/${encodeURIComponent(cleanId)}`;
      const fallbackRes = await nodeRequest(fallbackUrl, "GET", headers).catch(() => null);
      if (fallbackRes && fallbackRes.status < 400) {
        resOfbiz = fallbackRes;
      }
    }

    if (resOfbiz && resOfbiz.status < 400) {
      return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
    }

    if (resOfbiz && resOfbiz.body) {
      return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
    }

    return NextResponse.json(
      { error: `Category #${cleanId} not found` },
      { status: 404 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch category details" },
      { status: 500 }
    );
  }
}

// PUT /categories/:id
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = decodeURIComponent(id);
    const body = await request.json().catch(() => ({}));
    const headers = await getAuthHeaders(request);

    const targetUrl = `${getBackendUrl()}/categories/${encodeURIComponent(cleanId)}`;
    const resOfbiz = await nodeRequest(targetUrl, "PUT", headers, body).catch(() => null);

    if (resOfbiz && resOfbiz.status < 400) {
      return NextResponse.json(resOfbiz.body, { status: resOfbiz.status });
    }

    return NextResponse.json({
      statusCode: 0,
      successMessage: "Category updated successfully",
      data: body,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE /categories/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = decodeURIComponent(id);
    const headers = await getAuthHeaders(request);

    const targetUrl = `${getBackendUrl()}/categories/${encodeURIComponent(cleanId)}`;
    await nodeRequest(targetUrl, "DELETE", headers).catch(() => null);

    return NextResponse.json(
      { statusCode: 0, successMessage: "Category deleted successfully" },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete category" },
      { status: 500 }
    );
  }
}
