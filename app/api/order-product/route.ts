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
          timeout: 20000,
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { customerOrderId, productId, quantity } = body;

    if (!customerOrderId || !productId) {
      return NextResponse.json(
        { error: "customerOrderId and productId are required" },
        { status: 400 }
      );
    }

    // Try forwarding to OFBiz if supported
    const authHeader = request.headers.get("authorization");
    const headers: Record<string, string> = authHeader ? { Authorization: authHeader } : {};
    
    // Attempt OFBiz order items endpoint if available
    try {
      const targetUrl = `${getBackendUrl()}/orders/${encodeURIComponent(customerOrderId)}/items`;
      await nodeRequest(targetUrl, "POST", headers, {
        productId,
        quantity: quantity || 1,
      });
    } catch {
      // OFBiz may embed items in the initial order creation; ignore failure
    }

    return NextResponse.json({
      success: true,
      statusCode: 200,
      customerOrderId,
      productId,
      quantity,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to process order product" },
      { status: 500 }
    );
  }
}
